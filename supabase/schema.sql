-- =====================================================================
--  Trung tâm — lược đồ Supabase (giai đoạn 1-B)
--  Chạy toàn bộ file này trong Supabase Dashboard → SQL Editor → Run.
--  File viết idempotent: chạy lại nhiều lần không lỗi, không mất dữ liệu.
--
--  Gồm:
--   1. Bảng profiles  (hồ sơ người dùng, id = auth.users.id)
--   2. Bảng docs      (mọi "collection" còn lại: progress, lessons, subjects,
--                      resources, classes, assignments, settings, askLog)
--   3. Hàm trợ giúp cho RLS: my_role(), my_class_ids(), my_child_ids(), …
--   4. Trigger tự tạo profile khi có auth user mới (từ raw_user_meta_data)
--   5. Chính sách RLS (Row Level Security) theo bảng quyền trong docs/KIEN-TRUC.md
--   6. Bật Realtime cho bảng docs (và profiles)
--   (v6: hiệu trưởng + quản lý lớp · v7c: tuyển sinh, lên lớp, thời khoá biểu, học phí, phiếu báo · v8: bài giáo viên soạn,
--    đề kiểm tra/ôn tập quizzes + quizKeys, RPC quiz_submit/quiz_remove, trigger chốt bài gốc/đề đã có bài nộp — xem các mục cuối phần 5)
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. BẢNG profiles — một dòng cho mỗi tài khoản đăng nhập
--    code      : mã đăng nhập do trung tâm cấp (hs001, gv01…), không dấu, chữ thường
--    role      : admin | teacher | student | parent
--    class_ids : mã lớp (L6A, L8A…) — HS: lớp đang học; GV: lớp phụ trách
--    child_ids : (phụ huynh) id của các con (auth.users.id)
--    mode      : kid | adult (cách xưng hô trong bài học)
--    locked    : true = bị khóa, không đăng nhập được
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  code        text not null unique,
  name        text not null,
  role        text not null check (role in ('admin','principal','teacher','student','parent')),
  class_ids   text[]  not null default '{}',
  child_ids   uuid[]  not null default '{}',
  birth_year  int,
  mode        text    not null default 'kid' check (mode in ('kid','adult')),
  math_grade  int,
  program     text,
  locked      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists profiles_role_idx  on public.profiles(role);
create index if not exists profiles_class_idx on public.profiles using gin(class_ids);
create index if not exists profiles_child_idx on public.profiles using gin(child_ids);

-- ---------------------------------------------------------------------
-- 2. BẢNG docs — kho "tài liệu" kiểu Firestore: (collection, id) → data jsonb
--    Ví dụ: ('progress', '<uuid học sinh>', {...}), ('lessons', 'x-toan6-tap-hop', {...})
--    owner: người ghi lần cuối (để tham khảo, không dùng cho quyền)
-- ---------------------------------------------------------------------
create table if not exists public.docs (
  collection  text not null,
  id          text not null,
  data        jsonb not null default '{}'::jsonb,
  owner       uuid references auth.users(id) on delete set null,
  updated_at  timestamptz not null default now(),
  primary key (collection, id)
);
create index if not exists docs_collection_idx on public.docs(collection);
-- Cần cho realtime: khi xóa, bản ghi cũ gửi kèm đủ cột (để lọc theo collection)
alter table public.docs replica identity full;
alter table public.profiles replica identity full;

-- Tự cập nhật updated_at
create or replace function public.tg_set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists docs_set_updated_at on public.docs;
create trigger docs_set_updated_at before update on public.docs
  for each row execute function public.tg_set_updated_at();
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.tg_set_updated_at();

-- ---------------------------------------------------------------------
-- 3. HÀM TRỢ GIÚP cho RLS
--    Tất cả là "security definer": chạy với quyền chủ bảng, nên đọc được
--    profiles mà không bị chính RLS của profiles chặn (tránh đệ quy).
--    "stable": trong một câu lệnh, kết quả không đổi → Postgres gọi 1 lần.
-- ---------------------------------------------------------------------

-- Ép kiểu text → uuid an toàn (trả null nếu không phải uuid)
create or replace function public.try_uuid(t text) returns uuid
language plpgsql immutable as $$
begin
  return t::uuid;
exception when others then
  return null;
end $$;

-- Vai trò của một người bất kỳ
create or replace function public.role_of(u uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = u
$$;

-- Danh sách lớp của một người: profiles.class_ids ∪ các lớp (docs/classes)
-- có teacherIds/studentIds chứa người đó (giống classIdsOf trong LocalStore)
create or replace function public.class_ids_of(u uuid) returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct c), '{}'::text[]) from (
    select unnest(class_ids) as c from public.profiles where id = u
    union
    select d.id from public.docs d
      where d.collection = 'classes'
        and (d.data->'teacherIds' ? u::text or d.data->'studentIds' ? u::text)
  ) s
$$;

-- Vai trò của người đang đăng nhập (null nếu chưa đăng nhập / chưa có profile)
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and not locked
$$;

-- Lớp của người đang đăng nhập
create or replace function public.my_class_ids() returns text[]
language sql stable security definer set search_path = public as $$
  select public.class_ids_of(auth.uid())
$$;

-- Các con của phụ huynh đang đăng nhập
create or replace function public.my_child_ids() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(child_ids, '{}'::uuid[]) from public.profiles
   where id = auth.uid() and role = 'parent'
$$;

-- Lớp của các con (phụ huynh)
create or replace function public.my_child_class_ids() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct c), '{}'::text[])
    from unnest(public.my_child_ids()) k, unnest(public.class_ids_of(k)) c
$$;

-- Người u có phải học sinh cùng lớp với tôi không? (cho GV và HS xem tiến độ)
create or replace function public.is_student_in_my_classes(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select u is not null
     and public.role_of(u) = 'student'
     and public.class_ids_of(u) && public.my_class_ids()
$$;

-- u có phải HS trong lớp tôi, HOẶC phụ huynh của HS trong lớp tôi? (GV xem users)
create or replace function public.is_in_my_classes_or_parent(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_student_in_my_classes(u)
      or exists (select 1 from public.profiles p, unnest(p.child_ids) k
                  where p.id = u and p.role = 'parent'
                    and public.is_student_in_my_classes(k))
$$;

grant execute on function public.try_uuid(text), public.role_of(uuid), public.class_ids_of(uuid),
  public.my_role(), public.my_class_ids(), public.my_child_ids(), public.my_child_class_ids(),
  public.is_student_in_my_classes(uuid), public.is_in_my_classes_or_parent(uuid)
  to authenticated, anon, service_role;

-- ---------------------------------------------------------------------
-- 4. TRIGGER: tạo profile khi có auth user mới.
--    Script seed / Edge Function tạo user với user_metadata:
--      {code, name, role, class_ids|classIds, child_ids|childIds, birth_year|birthYear,
--       mode, math_grade|mathGrade, program}
--    Nếu thiếu code: lấy phần trước @ của email.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_code text := lower(coalesce(nullif(m->>'code',''), split_part(coalesce(new.email,''), '@', 1), new.id::text));
  v_role text := coalesce(nullif(m->>'role',''), 'student');
  v_class text[] := coalesce(
      (select array_agg(x) from jsonb_array_elements_text(coalesce(m->'class_ids', m->'classIds', '[]'::jsonb)) x), '{}');
  v_child uuid[] := coalesce(
      (select array_agg(public.try_uuid(x)) from jsonb_array_elements_text(coalesce(m->'child_ids', m->'childIds', '[]'::jsonb)) x
        where public.try_uuid(x) is not null), '{}');
begin
  if v_role not in ('admin','principal','teacher','student','parent') then v_role := 'student'; end if;
  insert into public.profiles (id, code, name, role, class_ids, child_ids, birth_year, mode, math_grade, program)
  values (
    new.id, v_code,
    coalesce(nullif(m->>'name',''), v_code),
    v_role, v_class, v_child,
    nullif(coalesce(m->>'birth_year', m->>'birthYear'), '')::int,
    case when coalesce(m->>'mode','') in ('adult','kid') then m->>'mode'
         when v_role = 'student' then 'kid' else 'adult' end,   -- người lớn (GV/PH/admin) mặc định adult
    nullif(coalesce(m->>'math_grade', m->>'mathGrade'), '')::int,
    nullif(m->>'program','')
  )
  on conflict (id) do update set
    code = excluded.code, name = excluded.name, role = excluded.role,
    class_ids = excluded.class_ids, child_ids = excluded.child_ids,
    birth_year = excluded.birth_year, mode = excluded.mode,
    math_grade = excluded.math_grade, program = excluded.program;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 5. RLS — bật và viết chính sách.
--    Nguyên tắc: không có policy phù hợp = bị chặn.
--    Realtime (postgres_changes) cũng tôn trọng các policy SELECT này.
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.docs     enable row level security;

-- ===== profiles (collection "users" ở phía giao diện) =====
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using (
     id = auth.uid()                                               -- chính mình
  or public.my_role() = 'admin'                                    -- admin: tất cả
  or (public.my_role() = 'parent'  and id = any(public.my_child_ids()))        -- PH: các con
  or (public.my_role() = 'teacher' and public.is_in_my_classes_or_parent(id))  -- GV: HS trong lớp + PH của HS đó
  or (public.my_role() = 'student' and public.is_student_in_my_classes(id))    -- HS: bạn cùng lớp (xếp hạng)
);
drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles for insert to authenticated
  with check (public.my_role() = 'admin');
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (public.my_role() = 'admin') with check (public.my_role() = 'admin');
drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete on public.profiles for delete to authenticated
  using (public.my_role() = 'admin' and role <> 'admin');

-- ===== docs: lessons / subjects / resources / settings =====
-- Đọc: mọi người đã đăng nhập. Ghi: admin.
drop policy if exists docs_public_select on public.docs;
create policy docs_public_select on public.docs for select to authenticated using (
  collection in ('lessons','subjects','resources','settings')
);
drop policy if exists docs_public_write on public.docs;
create policy docs_public_write on public.docs for all to authenticated
  using (collection in ('lessons','subjects','resources','settings') and public.my_role() = 'admin')
  with check (collection in ('lessons','subjects','resources','settings') and public.my_role() = 'admin');

-- ===== docs: progress / askLog  (id doc = auth.users.id dạng text) =====
-- Đọc: mình; admin; PH đọc con; GV đọc HS trong lớp; HS đọc bạn cùng lớp (bảng xếp hạng).
drop policy if exists docs_progress_select on public.docs;
create policy docs_progress_select on public.docs for select to authenticated using (
  collection in ('progress','askLog') and (
       id = auth.uid()::text
    or public.my_role() = 'admin'
    or (public.my_role() = 'parent' and public.try_uuid(id) = any(public.my_child_ids()))
    or (public.my_role() = 'teacher' and public.is_student_in_my_classes(public.try_uuid(id)))
    or (collection = 'progress' and public.my_role() = 'student' and public.is_student_in_my_classes(public.try_uuid(id)))  -- HS chỉ thấy tiến độ bạn, không thấy askLog (nhật ký hỏi AI) của bạn
  )
);
-- Ghi: mình; admin; PH ghi cho con.
drop policy if exists docs_progress_write on public.docs;
create policy docs_progress_write on public.docs for all to authenticated
  using (
    collection in ('progress','askLog') and (
         id = auth.uid()::text
      or public.my_role() = 'admin'
      or (public.my_role() = 'parent' and public.try_uuid(id) = any(public.my_child_ids()))
    ))
  with check (
    collection in ('progress','askLog') and (
         id = auth.uid()::text
      or public.my_role() = 'admin'
      or (public.my_role() = 'parent' and public.try_uuid(id) = any(public.my_child_ids()))
    ));

-- ===== docs: classes  (id = mã lớp) =====
-- Đọc: admin; thành viên lớp (GV/HS); PH của HS trong lớp. Ghi: admin; GV lớp đó.
drop policy if exists docs_classes_select on public.docs;
create policy docs_classes_select on public.docs for select to authenticated using (
  collection = 'classes' and (
       public.my_role() = 'admin'
    or id = any(public.my_class_ids())
    or (public.my_role() = 'parent' and id = any(public.my_child_class_ids()))
  )
);
drop policy if exists docs_classes_write on public.docs;
create policy docs_classes_write on public.docs for all to authenticated
  using (collection = 'classes' and (public.my_role() = 'admin'
         or (public.my_role() = 'teacher' and id = any(public.my_class_ids()))))
  with check (collection = 'classes' and (public.my_role() = 'admin'
         or (public.my_role() = 'teacher' and id = any(public.my_class_ids()))));

-- ===== docs: assignments  (data.classId = mã lớp) =====
drop policy if exists docs_assignments_select on public.docs;
create policy docs_assignments_select on public.docs for select to authenticated using (
  collection = 'assignments' and (
       public.my_role() = 'admin'
    or (data->>'classId') = any(public.my_class_ids())
    or (public.my_role() = 'parent' and (data->>'classId') = any(public.my_child_class_ids()))
  )
);
drop policy if exists docs_assignments_write on public.docs;
create policy docs_assignments_write on public.docs for all to authenticated
  using (collection = 'assignments' and (public.my_role() = 'admin'
         or (public.my_role() = 'teacher' and (data->>'classId') = any(public.my_class_ids()))))
  with check (collection = 'assignments' and (public.my_role() = 'admin'
         or (public.my_role() = 'teacher' and (data->>'classId') = any(public.my_class_ids()))));

-- ===== v3: docs: submissions (bài nộp đề kỳ / dự án) + grades (điểm giáo viên chấm) =====
-- Mỗi doc có data.uid = id học sinh (uuid dạng chữ). Id doc: exam__<uid>__<prog-grade-exam>__<lần> | proj__<uid>__<khóa>__L<level>.
-- Đọc (cả hai): chính học sinh; admin; PH của học sinh; GV có học sinh trong lớp mình.
drop policy if exists docs_subs_select on public.docs;
create policy docs_subs_select on public.docs for select to authenticated using (
  collection in ('submissions','grades') and (
       (data->>'uid') = auth.uid()::text
    or public.my_role() = 'admin'
    or (public.my_role() = 'parent' and public.try_uuid(data->>'uid') = any(public.my_child_ids()))
    or (public.my_role() = 'teacher' and public.is_student_in_my_classes(public.try_uuid(data->>'uid')))
  )
);
-- Ghi submissions: học sinh ghi bài của mình (data.uid = mình, id chứa uid); admin.
drop policy if exists docs_subs_write on public.docs;
create policy docs_subs_write on public.docs for all to authenticated
  using (collection = 'submissions' and (public.my_role() = 'admin'
         or (public.my_role() = 'student' and (data->>'uid') = auth.uid()::text)))
  with check (collection = 'submissions' and (public.my_role() = 'admin'
         or (public.my_role() = 'student' and (data->>'uid') = auth.uid()::text and position(auth.uid()::text in id) > 0)));
-- Ghi grades: giáo viên chấm học sinh lớp mình; admin. Học sinh/PH không ghi.
drop policy if exists docs_grades_write on public.docs;
create policy docs_grades_write on public.docs for all to authenticated
  using (collection = 'grades' and (public.my_role() = 'admin'
         or (public.my_role() = 'teacher' and public.is_student_in_my_classes(public.try_uuid(data->>'uid')))))
  with check (collection = 'grades' and (public.my_role() = 'admin'
         or (public.my_role() = 'teacher' and public.is_student_in_my_classes(public.try_uuid(data->>'uid')))));
-- settings/exams (phạm vi đề kỳ): giáo viên cũng được sửa (đọc: mọi người như settings khác).
drop policy if exists docs_settings_exams_teacher on public.docs;
create policy docs_settings_exams_teacher on public.docs for all to authenticated
  using (collection = 'settings' and id = 'exams' and public.my_role() = 'teacher')
  with check (collection = 'settings' and id = 'exams' and public.my_role() = 'teacher');

-- ===== v6: hiệu trưởng (principal) + sổ điểm, điểm danh, buổi học, nhận xét, thông báo, kế hoạch =====
-- Kho cũ: cho phép vai trò principal trong ràng buộc của profiles (tên ràng buộc mặc định profiles_role_check).
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('admin','principal','teacher','student','parent'));
-- Hiệu trưởng ĐỌC toàn bộ hồ sơ và mọi doc (chỉ đọc dữ liệu học tập).
drop policy if exists profiles_principal_select on public.profiles;
create policy profiles_principal_select on public.profiles for select to authenticated using (public.my_role() = 'principal');
drop policy if exists docs_principal_select on public.docs;
create policy docs_principal_select on public.docs for select to authenticated using (public.my_role() = 'principal');
-- Hiệu trưởng GHI: thông báo, kế hoạch, nhận xét giáo viên (comments kind=teacher), phạm vi đề (settings/exams).
drop policy if exists docs_principal_write on public.docs;
create policy docs_principal_write on public.docs for all to authenticated
  using (public.my_role() = 'principal' and (collection in ('notices','plan') or (collection = 'settings' and id = 'exams')
         or (collection = 'comments' and data->>'kind' = 'teacher')))
  with check (public.my_role() = 'principal' and (collection in ('notices','plan') or (collection = 'settings' and id = 'exams')
         or (collection = 'comments' and data->>'kind' = 'teacher')));

-- Lớp cid có phải lớp tôi dạy (giáo viên) không
create or replace function public.i_teach_class(cid text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() = 'teacher' and cid = any(public.my_class_ids())
$$;
-- Học sinh u có đang học lớp cid và lớp đó do tôi dạy không
create or replace function public.i_teach_student_in(u uuid, cid text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.i_teach_class(cid) and public.role_of(u) = 'student' and cid = any(public.class_ids_of(u))
$$;
-- Sổ điểm <lớp>__<chương trình> đã khóa chưa (khóa rồi thì chỉ admin ghi)
create or replace function public.gb_locked(cid text, prog text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (data->>'locked')::boolean from public.docs where collection = 'gradebook' and id = cid || '__' || prog), false)
$$;
-- Thông báo n có gửi tới tôi không (giống noticeFor ở js/store/local.js)
create or replace function public.notice_for_me(n jsonb) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when public.my_role() is null then false
    when public.my_role() in ('admin','principal') then true
    when (n->>'by') = auth.uid()::text then true
    when n->'scope'->>'type' = 'users' then
      coalesce(n->'scope'->'uids', '[]'::jsonb) ? auth.uid()::text
      or exists (select 1 from unnest(public.my_child_ids()) k where coalesce(n->'scope'->'uids','[]'::jsonb) ? k::text)
    when jsonb_array_length(coalesce(n->'roles','[]'::jsonb)) > 0 and not (n->'roles') ? public.my_role() then false
    when n->'scope'->>'type' = 'all' then true
    when n->'scope'->>'type' = 'class' then
      (n->'scope'->>'classId') = any(public.my_class_ids()) or (n->'scope'->>'classId') = any(public.my_child_class_ids())
    when n->'scope'->>'type' = 'grade' then exists (select 1 from public.docs d where d.collection = 'classes'
      and d.data->>'grade' = n->'scope'->>'grade' and (d.id = any(public.my_class_ids()) or d.id = any(public.my_child_class_ids())))
    else false end
$$;
grant execute on function public.i_teach_class(text), public.i_teach_student_in(uuid,text), public.gb_locked(text,text), public.notice_for_me(jsonb)
  to authenticated, service_role;

-- plan/current: mọi người đã đăng nhập đọc; ghi: admin + principal (policy trên)
drop policy if exists docs_plan_select on public.docs;
create policy docs_plan_select on public.docs for select to authenticated using (collection = 'plan');
-- noticeReads/<uid>: mỗi người đọc/ghi doc của mình
drop policy if exists docs_reads_own on public.docs;
create policy docs_reads_own on public.docs for all to authenticated
  using (collection = 'noticeReads' and id = auth.uid()::text) with check (collection = 'noticeReads' and id = auth.uid()::text);
-- notices: người nhận đọc; giáo viên gửi cho lớp mình hoặc học sinh lớp mình (nhắc bài)
drop policy if exists docs_notices_select on public.docs;
create policy docs_notices_select on public.docs for select to authenticated using (collection = 'notices' and public.notice_for_me(data));
drop policy if exists docs_notices_teacher on public.docs;
create policy docs_notices_teacher on public.docs for all to authenticated
  using (collection = 'notices' and public.my_role() = 'teacher' and (data->>'by') = auth.uid()::text)
  with check (collection = 'notices' and public.my_role() = 'teacher' and (data->>'by') = auth.uid()::text and (
       (data->'scope'->>'type' = 'class' and public.i_teach_class(data->'scope'->>'classId'))
    or (data->'scope'->>'type' = 'users' and jsonb_array_length(coalesce(data->'scope'->'uids','[]'::jsonb)) > 0
        and not exists (select 1 from jsonb_array_elements_text(data->'scope'->'uids') x where not public.is_student_in_my_classes(public.try_uuid(x))))));
-- admin ghi mọi collection v6
drop policy if exists docs_v6_admin on public.docs;
create policy docs_v6_admin on public.docs for all to authenticated
  using (collection in ('gradebook','attendance','sessions','comments','notices','noticeReads','plan') and public.my_role() = 'admin')
  with check (collection in ('gradebook','attendance','sessions','comments','notices','noticeReads','plan') and public.my_role() = 'admin');
-- sessions (buổi học, data.classId): thành viên lớp + phụ huynh đọc; giáo viên của lớp ghi
drop policy if exists docs_sessions_select on public.docs;
create policy docs_sessions_select on public.docs for select to authenticated using (collection = 'sessions' and (
  (data->>'classId') = any(public.my_class_ids()) or (public.my_role() = 'parent' and (data->>'classId') = any(public.my_child_class_ids()))));
drop policy if exists docs_sessions_write on public.docs;
create policy docs_sessions_write on public.docs for all to authenticated
  using (collection = 'sessions' and public.i_teach_class(data->>'classId'))
  with check (collection = 'sessions' and public.i_teach_class(data->>'classId'));
-- gradebook: meta (không có uid) — thành viên lớp/PH đọc; điểm (có uid) — HS đó, PH, GV lớp. Ghi: GV lớp, sổ chưa khóa.
--   attendance (luôn có uid): như điểm.
drop policy if exists docs_gbatt_select on public.docs;
create policy docs_gbatt_select on public.docs for select to authenticated using (collection in ('gradebook','attendance') and (
     (collection = 'gradebook' and not (data ? 'uid') and ((data->>'classId') = any(public.my_class_ids())
        or (public.my_role() = 'parent' and (data->>'classId') = any(public.my_child_class_ids()))))
  or (data ? 'uid' and ((data->>'uid') = auth.uid()::text
        or (public.my_role() = 'parent' and public.try_uuid(data->>'uid') = any(public.my_child_ids()))
        or public.i_teach_student_in(public.try_uuid(data->>'uid'), data->>'classId')))));
drop policy if exists docs_gbatt_write on public.docs;
create policy docs_gbatt_write on public.docs for all to authenticated
  using (collection in ('gradebook','attendance') and public.i_teach_class(data->>'classId')
         and (collection <> 'gradebook' or not public.gb_locked(data->>'classId', data->>'prog')))
  with check (collection in ('gradebook','attendance') and public.i_teach_class(data->>'classId')
         and (not (data ? 'uid') or public.i_teach_student_in(public.try_uuid(data->>'uid'), data->>'classId'))
         and (collection <> 'gradebook' or not public.gb_locked(data->>'classId', data->>'prog')));
-- comments: kind=student (data.uid) — HS, PH, GV lớp đọc; GV lớp ghi (data.by = mình). kind=teacher (data.tid) — GV đó đọc.
drop policy if exists docs_comments_select on public.docs;
create policy docs_comments_select on public.docs for select to authenticated using (collection = 'comments' and (
     (data->>'kind' = 'teacher' and (data->>'tid') = auth.uid()::text)
  or (coalesce(data->>'kind','student') <> 'teacher' and ((data->>'uid') = auth.uid()::text
        or (public.my_role() = 'parent' and public.try_uuid(data->>'uid') = any(public.my_child_ids()))
        or (public.my_role() = 'teacher' and public.is_student_in_my_classes(public.try_uuid(data->>'uid')))))));
drop policy if exists docs_comments_teacher on public.docs;
create policy docs_comments_teacher on public.docs for all to authenticated
  using (collection = 'comments' and public.my_role() = 'teacher' and coalesce(data->>'kind','student') <> 'teacher'
         and public.is_student_in_my_classes(public.try_uuid(data->>'uid')))
  with check (collection = 'comments' and public.my_role() = 'teacher' and coalesce(data->>'kind','student') <> 'teacher'
         and (data->>'by') = auth.uid()::text and public.is_student_in_my_classes(public.try_uuid(data->>'uid')));

-- ===== v7c: vận hành — tuyển sinh, lên lớp, thời khoá biểu, sổ học phí, phiếu báo kết quả =====
-- (Chưa chạy được trên Supabase thật trong môi trường soạn — kiểm tra bằng tests/sql/10-rls-check.sql trên dự án thật.)
-- profiles: lịch sử lớp qua các năm học + trạng thái "đã ra trường" (lên lớp cuối năm; ghi qua Edge Function admin-users)
alter table public.profiles add column if not exists history jsonb not null default '[]'::jsonb;
alter table public.profiles add column if not exists status text;
alter table public.profiles add column if not exists graduated_year text;
-- admissions (hồ sơ đăng ký, có SĐT phụ huynh do trung tâm nhập), opslog (số phiếu thu, ảnh chụp để hoàn tác lên lớp):
--   chỉ admin + hiệu trưởng đọc/ghi. fees, timetable, reports: admin + hiệu trưởng ghi (đọc toàn bộ đã có docs_principal_select).
drop policy if exists docs_v7c_staff on public.docs;
create policy docs_v7c_staff on public.docs for all to authenticated
  using (collection in ('admissions','opslog','fees','timetable','reports') and public.my_role() in ('admin','principal'))
  with check (collection in ('admissions','opslog','fees','timetable','reports') and public.my_role() in ('admin','principal'));
-- fees (data.uid = học sinh): phụ huynh đọc khoản của con; học sinh người lớn (mode adult) đọc khoản của mình. Giáo viên không đọc.
drop policy if exists docs_fees_select on public.docs;
create policy docs_fees_select on public.docs for select to authenticated using (collection = 'fees' and (
     (public.my_role() = 'parent' and public.try_uuid(data->>'uid') = any(public.my_child_ids()))
  or ((data->>'uid') = auth.uid()::text and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student' and p.mode = 'adult' and not p.locked))));
-- timetable (data.classId, data.teacherId): thành viên lớp (HS, GV), giáo viên dạy buổi đó, phụ huynh của HS trong lớp
drop policy if exists docs_timetable_select on public.docs;
create policy docs_timetable_select on public.docs for select to authenticated using (collection = 'timetable' and (
     (data->>'classId') = any(public.my_class_ids())
  or (public.my_role() = 'teacher' and (data->>'teacherId') = auth.uid()::text)
  or (public.my_role() = 'parent' and (data->>'classId') = any(public.my_child_class_ids()))));
-- reports (id <lớp>__<kỳ>__<hs>; data.uid, data.classId, data.status draft|submitted|approved):
--   GV của lớp đọc và ghi phiếu học sinh lớp mình khi CHƯA duyệt (không tự đặt approved); PH/HS chỉ đọc phiếu đã duyệt.
drop policy if exists docs_reports_select on public.docs;
create policy docs_reports_select on public.docs for select to authenticated using (collection = 'reports' and (
     public.i_teach_student_in(public.try_uuid(data->>'uid'), data->>'classId')
  or (data->>'status' = 'approved' and ((data->>'uid') = auth.uid()::text
        or (public.my_role() = 'parent' and public.try_uuid(data->>'uid') = any(public.my_child_ids()))))));
drop policy if exists docs_reports_teacher on public.docs;
create policy docs_reports_teacher on public.docs for all to authenticated
  using (collection = 'reports' and coalesce(data->>'status','draft') <> 'approved'
         and public.i_teach_student_in(public.try_uuid(data->>'uid'), data->>'classId'))
  with check (collection = 'reports' and coalesce(data->>'status','draft') <> 'approved'
         and public.i_teach_student_in(public.try_uuid(data->>'uid'), data->>'classId')
         and id = (data->>'classId') || '__' || (data->>'term') || '__' || (data->>'uid'));

-- ===== v8: bài học giáo viên soạn (lessons có data.owner) + đề kiểm tra / ôn tập (quizzes, quizKeys) + bài nộp đề =====
-- CHƯA chạy thử trên Supabase thật (không có môi trường) — cùng nguyên tắc với LocalStore (js/store/local.js: lessonVisible,
-- quizVisible, keyVisible, v8Write, STORE.quiz.submit/remove). Xem docs/KIEN-TRUC.md mục v8.
-- Lớp trong d.classIds đều là lớp tôi dạy (và không rỗng)
create or replace function public.v8_classes_mine(d jsonb) returns boolean
language sql stable security definer set search_path = public as $$
  select jsonb_array_length(coalesce(d->'classIds','[]'::jsonb)) > 0
     and not exists (select 1 from jsonb_array_elements_text(d->'classIds') c where not (c = any(public.my_class_ids())))
$$;
-- Bài tự soạn: admin/HT đọc hết; GV đọc bài mình + bài đã phát hành cho lớp mình/toàn trung tâm; HS/PH chỉ bài đã phát hành cho lớp mình (con)
create or replace function public.v8_lesson_visible(d jsonb) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when public.my_role() in ('admin','principal') then true
    when public.my_role() = 'teacher' and d->>'owner' = auth.uid()::text then true
    when coalesce(d->>'status','') <> 'published' then false
    when jsonb_array_length(coalesce(d->'classIds','[]'::jsonb)) = 0 then true
    when public.my_role() = 'parent' then exists (select 1 from jsonb_array_elements_text(d->'classIds') c where c = any(public.my_child_class_ids()))
    else exists (select 1 from jsonb_array_elements_text(d->'classIds') c where c = any(public.my_class_ids())) end
$$;
-- Đề: admin/HT mọi đề; GV đề của mình; HS/PH đề đã phát hành giao cho lớp mình (lớp của con)
create or replace function public.v8_quiz_visible(d jsonb) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when public.my_role() in ('admin','principal') then true
    when public.my_role() = 'teacher' then d->>'owner' = auth.uid()::text
    when coalesce(d->>'status','') <> 'published' then false
    when public.my_role() = 'parent' then exists (select 1 from jsonb_array_elements_text(d->'classIds') c where c = any(public.my_child_class_ids()))
    else exists (select 1 from jsonb_array_elements_text(d->'classIds') c where c = any(public.my_class_ids())) end
$$;
-- Đáp án: HS chỉ đọc khi bài ôn tập đã mở; bài kiểm tra "ngay" + đã dùng hết lượt (hoặc đề đã đóng); "sau" + đề đã đóng; "khong": không bao giờ
create or replace function public.v8_key_visible(qid text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare q jsonb; t bigint := (extract(epoch from now())*1000)::bigint; n int;
begin
  select data into q from public.docs where collection = 'quizzes' and id = qid;
  if q is null then return false; end if;
  if public.my_role() in ('admin','principal') then return true; end if;
  if public.my_role() = 'teacher' then return q->>'owner' = auth.uid()::text; end if;
  if public.my_role() <> 'student' or not public.v8_quiz_visible(q) then return false; end if;
  if q->>'kind' = 'review' then return (q->>'openAt') is null or t >= (q->>'openAt')::bigint; end if;
  select count(*) into n from public.docs where collection = 'submissions' and data->>'kind' = 'quiz' and data->>'quizId' = qid and data->>'uid' = auth.uid()::text;
  if q->>'showAnswers' = 'ngay' then return n >= greatest(1, coalesce((q->>'maxAttempts')::int, 1)) or ((q->>'closeAt') is not null and t > (q->>'closeAt')::bigint); end if;
  if q->>'showAnswers' = 'sau' then return (q->>'closeAt') is not null and t > (q->>'closeAt')::bigint; end if;
  return false;
end $$;
grant execute on function public.v8_classes_mine(jsonb), public.v8_lesson_visible(jsonb), public.v8_quiz_visible(jsonb), public.v8_key_visible(text) to authenticated;

-- lessons: bài trung tâm (không có owner) vẫn đọc công khai như cũ; bài tự soạn theo v8_lesson_visible
drop policy if exists docs_public_select on public.docs;
create policy docs_public_select on public.docs for select to authenticated using (
  collection in ('subjects','resources','settings') or (collection = 'lessons' and not (data ? 'owner'))
);
drop policy if exists docs_authored_select on public.docs;
create policy docs_authored_select on public.docs for select to authenticated using (
  collection = 'lessons' and data ? 'owner' and public.v8_lesson_visible(data)
);
-- Ghi bài tự soạn: admin/HT mọi bài; GV chỉ bài mình (owner = mình) và chỉ phát hành cho lớp mình dạy
drop policy if exists docs_authored_write on public.docs;
create policy docs_authored_write on public.docs for all to authenticated
  using (collection = 'lessons' and data ? 'owner' and coalesce(data->>'seed','') <> 'true' and (public.my_role() in ('admin','principal')
         or (public.my_role() = 'teacher' and data->>'owner' = auth.uid()::text)))
  with check (collection = 'lessons' and data ? 'owner' and coalesce(data->>'seed','') <> 'true' and (public.my_role() in ('admin','principal')
         or (public.my_role() = 'teacher' and data->>'owner' = auth.uid()::text and public.v8_classes_mine(data))));
-- Đề + đáp án
drop policy if exists docs_quizzes_select on public.docs;
create policy docs_quizzes_select on public.docs for select to authenticated using (collection = 'quizzes' and public.v8_quiz_visible(data));
drop policy if exists docs_quizkeys_select on public.docs;
create policy docs_quizkeys_select on public.docs for select to authenticated using (collection = 'quizKeys' and public.v8_key_visible(id));
drop policy if exists docs_quizzes_write on public.docs;
create policy docs_quizzes_write on public.docs for all to authenticated
  using (collection in ('quizzes','quizKeys') and (public.my_role() in ('admin','principal') or (public.my_role() = 'teacher' and data->>'owner' = auth.uid()::text)))
  with check (collection in ('quizzes','quizKeys') and data ? 'owner' and (public.my_role() in ('admin','principal')
         or (public.my_role() = 'teacher' and data->>'owner' = auth.uid()::text and public.v8_classes_mine(data))));
-- Bài nộp đề (id quiz__…, kind quiz): học sinh KHÔNG ghi trực tiếp — chỉ qua RPC quiz_submit (chấm phía máy chủ)
drop policy if exists docs_subs_write on public.docs;
create policy docs_subs_write on public.docs for all to authenticated
  using (collection = 'submissions' and (public.my_role() = 'admin'
         or (public.my_role() = 'student' and (data->>'uid') = auth.uid()::text and coalesce(data->>'kind','') <> 'quiz')))
  with check (collection = 'submissions' and (public.my_role() = 'admin'
         or (public.my_role() = 'student' and (data->>'uid') = auth.uid()::text and position(auth.uid()::text in id) > 0
             and coalesce(data->>'kind','') <> 'quiz' and id not like 'quiz\_\_%')));

-- Chốt chặn (trigger): bài gốc (data.seed = true) chỉ đọc — chỉ được đổi enabled/updatedAt, không xoá;
-- đề đã có bài nộp: không đổi câu hỏi/kind/owner, không sửa đáp án, không xoá trực tiếp (dùng quiz_remove). service_role (tools/seed-supabase.mjs) bỏ qua.
create or replace function public.tg_v8_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare subs boolean;
begin
  if coalesce(auth.jwt()->>'role','') = 'service_role' or current_setting('tt.v8_bypass', true) = '1' then return coalesce(new, old); end if;
  if old.collection = 'lessons' and coalesce(old.data->>'seed','') = 'true' then
    if tg_op = 'DELETE' or (new.data - 'enabled' - 'updatedAt') is distinct from (old.data - 'enabled' - 'updatedAt') then
      raise exception 'Bài gốc của trung tâm chỉ đọc — hãy nhân bản để sửa.' using errcode = '42501'; end if;
  end if;
  if old.collection in ('quizzes','quizKeys') then
    select exists (select 1 from public.docs s where s.collection = 'submissions' and s.data->>'kind' = 'quiz' and s.data->>'quizId' = old.id) into subs;
    if subs and (tg_op = 'DELETE' or old.collection = 'quizKeys' or new.data->'questions' is distinct from old.data->'questions'
                 or new.data->>'kind' is distinct from old.data->>'kind' or new.data->>'owner' is distinct from old.data->>'owner') then
      raise exception 'Đề đã có bài nộp: chỉ sửa được hạn, thời gian, trạng thái.' using errcode = '42501'; end if;
  end if;
  return coalesce(new, old);
end $$;
drop trigger if exists docs_v8_guard on public.docs;
create trigger docs_v8_guard before update or delete on public.docs for each row execute function public.tg_v8_guard();

-- Số trong câu trả lời ngắn: "12", "0,75", "0.75", "3/4" (bỏ khoảng trắng)
create or replace function public.qz_num(t text) returns numeric
language plpgsql immutable as $$
declare s text := replace(replace(regexp_replace(coalesce(t,''), '\s', '', 'g'), '−', '-'), ',', '.'); b numeric;
begin
  if s ~ '^-?\d+(\.\d+)?/-?\d+(\.\d+)?$' then b := split_part(s,'/',2)::numeric; if b = 0 then return null; end if; return split_part(s,'/',1)::numeric / b; end if;
  if s ~ '^-?\d+(\.\d+)?$' then return s::numeric; end if;
  return null;
end $$;
-- Nộp bài: kiểm hạn, số lần, chấm phần khách quan bằng đáp án (học sinh không đọc được quizKeys), ghi submissions/quiz__<hs>__<đề>__<lần>.
-- Trả {id, doc, key|null}. Lỗi: not-found | not-open | closed | max-attempts (khớp STORE.quiz.submit của LocalStore).
create or replace function public.quiz_submit(p_quiz text, p_answers jsonb, p_started bigint default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid(); q jsonb; k jsonb; t bigint := (extract(epoch from now())*1000)::bigint; st bigint; grace bigint := 120000;
  prev int; n int; x jsonb; i int; kk jsonb; p numeric; a jsonb; pts numeric; cnt int;
  auto numeric := 0; amax numeric := 0; emax numeric := 0; perq jsonb := '[]'::jsonb; essay jsonb := '[]'::jsonb; doc jsonb; sid text;
begin
  if me is null or public.my_role() <> 'student' then raise exception 'permission-denied' using errcode = '42501'; end if;
  select data into q from public.docs where collection = 'quizzes' and id = p_quiz;
  select data into k from public.docs where collection = 'quizKeys' and id = p_quiz;
  if q is null or k is null or not public.v8_quiz_visible(q) then raise exception 'not-found'; end if;
  st := least(t, coalesce(p_started, t));
  if (q->>'openAt') is not null and st < (q->>'openAt')::bigint - grace then raise exception 'not-open'; end if;
  if (q->>'closeAt') is not null and (st > (q->>'closeAt')::bigint or t > (q->>'closeAt')::bigint + grace
      + case when q->>'kind' = 'test' then coalesce((q->>'minutes')::bigint, 0) * 60000 else 0 end) then raise exception 'closed'; end if;
  select count(*), coalesce(max((data->>'attempt')::int), 0) into prev, n from public.docs
   where collection = 'submissions' and data->>'kind' = 'quiz' and data->>'quizId' = p_quiz and data->>'uid' = me::text;
  if q->>'kind' = 'test' and prev >= greatest(1, coalesce((q->>'maxAttempts')::int, 1)) then raise exception 'max-attempts'; end if;
  for x, i in select value, (ordinality - 1)::int from jsonb_array_elements(q->'questions') with ordinality loop
    kk := coalesce(k->'answers'->i, '{}'::jsonb); p := greatest(0, coalesce((x->>'points')::numeric, 0)); a := coalesce(p_answers, '{}'::jsonb)->(i::text); pts := 0;
    if x->>'type' = 'essay' then
      emax := emax + p;
      essay := essay || jsonb_build_array(jsonb_build_object('idx', i, 'qid', x->>'id', 'max', p, 'text', left(coalesce(a #>> '{}', ''), 4000), 'problem', left(coalesce(x->>'text', ''), 800)));
      perq := perq || jsonb_build_array(jsonb_build_object('max', p, 'essay', true));
      continue;
    end if;
    if x->>'type' = 'mcq' then
      if a is not null and jsonb_typeof(a) = 'number' and (a #>> '{}')::numeric = (kk->>'a')::numeric then pts := p; end if;
    elsif x->>'type' = 'tf' then
      select count(*) into cnt from jsonb_array_elements(coalesce(kk->'items', '[]'::jsonb)) with ordinality e(v, o) where a is not null and a->((o - 1)::text) = v->'a';
      pts := (array[0, 0.1, 0.25, 0.5, 1]::numeric[])[least(cnt, 4) + 1] * p;
    elsif x->>'type' = 'short' then
      if public.qz_num(a #>> '{}') is not null and exists (select 1 from jsonb_array_elements_text(coalesce(kk->'answers', '[]'::jsonb)) ans
          where public.qz_num(ans) is not null and abs(public.qz_num(ans) - public.qz_num(a #>> '{}')) <= greatest(coalesce((kk->>'tol')::numeric, 0), 1e-9)) then pts := p; end if;
    end if;
    amax := amax + p; auto := auto + pts;
    perq := perq || jsonb_build_array(jsonb_build_object('pts', round(pts, 2), 'max', p, 'ok', p > 0 and pts >= p - 1e-9));
  end loop;
  sid := 'quiz__' || me::text || '__' || p_quiz || '__' || (n + 1);
  doc := jsonb_build_object('kind', 'quiz', 'uid', me::text, 'classIds', to_jsonb(public.my_class_ids()), 'quizId', p_quiz, 'quizTitle', q->>'title',
    'quizKind', q->>'kind', 'subj', coalesce(q->>'subj', 'toan'), 'grade', q->'grade', 'owner', q->>'owner', 'attempt', n + 1, 'startedAt', st, 'at', t,
    'answers', coalesce(p_answers, '{}'::jsonb), 'status', case when emax > 0 then 'pending' else 'done' end,
    'auto', round(auto, 2), 'autoMax', round(amax, 2), 'essayMax', round(emax, 2), 'max', round(amax + emax, 2), 'perQ', perq, 'essay', essay,
    'score10', case when emax > 0 then null when amax + emax = 0 then 0 else round(auto / (amax + emax) * 10, 2) end);
  insert into public.docs(collection, id, data, owner) values ('submissions', sid, doc, me);
  return jsonb_build_object('id', sid, 'doc', doc, 'key', case when public.v8_key_visible(p_quiz) then k else null end);
end $$;
-- Xoá đề: chủ đề (GV) / admin / HT; có bài nộp thì phải p_with_subs = true (xoá cả bài nộp + điểm chấm). Trả số bài nộp đã xoá.
create or replace function public.quiz_remove(p_quiz text, p_with_subs boolean default false) returns int
language plpgsql volatile security definer set search_path = public as $$
declare q jsonb; n int;
begin
  select data into q from public.docs where collection = 'quizzes' and id = p_quiz;
  if q is null then return 0; end if;
  if not (public.my_role() in ('admin','principal') or (public.my_role() = 'teacher' and q->>'owner' = auth.uid()::text)) then
    raise exception 'permission-denied' using errcode = '42501'; end if;
  select count(*) into n from public.docs where collection = 'submissions' and data->>'kind' = 'quiz' and data->>'quizId' = p_quiz;
  if n > 0 and not coalesce(p_with_subs, false) then raise exception 'has-submissions'; end if;
  perform set_config('tt.v8_bypass', '1', true);
  delete from public.docs where collection = 'grades' and id in (select id from public.docs where collection = 'submissions' and data->>'kind' = 'quiz' and data->>'quizId' = p_quiz);
  delete from public.docs where collection = 'submissions' and data->>'kind' = 'quiz' and data->>'quizId' = p_quiz;
  delete from public.docs where collection in ('quizzes','quizKeys') and id = p_quiz;
  perform set_config('tt.v8_bypass', '0', true);
  return n;
end $$;
revoke all on function public.quiz_submit(text, jsonb, bigint), public.quiz_remove(text, boolean) from public;
grant execute on function public.quiz_submit(text, jsonb, bigint), public.quiz_remove(text, boolean), public.qz_num(text) to authenticated;

-- (collection "users" KHÔNG nằm trong docs — giao diện đọc/ghi bảng profiles.)

-- ---------------------------------------------------------------------
-- 6. REALTIME: thêm bảng vào publication supabase_realtime (idempotent)
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables
                  where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'docs') then
    alter publication supabase_realtime add table public.docs;
  end if;
  if not exists (select 1 from pg_publication_tables
                  where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'profiles') then
    alter publication supabase_realtime add table public.profiles;
  end if;
end $$;

-- Quyền bảng cho các vai trò API (mặc định Supabase đã cấp; nhắc lại cho chắc)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.profiles, public.docs to authenticated, service_role;

-- Xong. Kiểm tra nhanh:  select * from public.profiles limit 5;
