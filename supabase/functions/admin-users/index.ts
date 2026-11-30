// Edge Function `admin-users` — các thao tác quản trị người dùng cần service role.
// Chỉ admin (profiles.role = 'admin', không bị khóa) mới gọi được.
// v7c: hiệu trưởng gọi được create (học sinh/phụ huynh) và update class_ids/child_ids của học sinh/phụ huynh (xếp lớp).
// Triển khai:  supabase functions deploy admin-users   (giữ mặc định: bật xác thực JWT)
// Biến môi trường (Supabase tự cấp trong Edge Function): SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
// AUTH_DOMAIN (không bắt buộc nếu dùng trungtam.local): đặt bằng `supabase secrets set AUTH_DOMAIN=trungtam.local` (phải TRÙNG với CFG.AUTH_DOMAIN ở js/00-config.js).
//
// Gọi: POST { action, ...} với header Authorization: Bearer <access_token của admin>
//   action = "create"        { user:{code,name,role,password,classIds,childIds,birthYear,mode,mathGrade,program} } → {profile}
//   action = "import"        { users:[...như trên] }                → {created:[profile], errors:[{index,code,message}]}
//   action = "update"        { userId, patch:{name,role,class_ids,child_ids,birth_year,mode,math_grade,program,locked} } → {profile}
//   action = "resetPassword" { userId, password }                   → {ok:true}
//   action = "setLocked"     { userId, locked }                     → {ok:true}
//   action = "delete"        { userId }                             → {ok:true}
// Mọi thông báo lỗi bằng tiếng Việt.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const AUTH_DOMAIN = Deno.env.get("AUTH_DOMAIN") ?? "trungtam.local";
const ROLES = ["admin", "principal", "teacher", "student", "parent"]; // v6: principal = hiệu trưởng / giám đốc
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const fail = (message: string, status = 400, code = "invalid-argument") => json({ error: { code, message } }, status);

const normCode = (t: unknown) =>
  String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/\s+/g, "");
const emailOf = (code: string) => normCode(code) + "@" + AUTH_DOMAIN;

type UserIn = {
  code: string; name: string; role: string; password: string;
  classIds?: string[]; childIds?: string[]; birthYear?: number | string | null;
  mode?: string; mathGrade?: number | string | null; program?: string | null;
};

function validate(u: UserIn): string[] {
  const e: string[] = [];
  const code = normCode(u.code);
  if (!/^[a-z0-9_.-]{2,30}$/.test(code)) e.push("Mã đăng nhập chỉ gồm chữ không dấu, số, dấu chấm/gạch (2–30 ký tự).");
  if (!u.name || String(u.name).trim().length < 1) e.push("Thiếu tên.");
  if (!ROLES.includes(u.role)) e.push("Vai trò phải là admin, principal, teacher, student hoặc parent.");
  if (!u.password || String(u.password).length < 6) e.push("Mật khẩu cần ít nhất 6 ký tự.");
  if (u.birthYear != null && u.birthYear !== "" && !(Number.isInteger(+u.birthYear) && +u.birthYear > 1900 && +u.birthYear < 2100)) e.push("Năm sinh không hợp lệ.");
  return e;
}

// deno-lint-ignore no-explicit-any
type Admin = any;

/** childIds có thể là uuid hoặc mã (code) → đổi hết về uuid */
async function resolveChildIds(admin: Admin, ids: string[]): Promise<{ ok: string[]; missing: string[] }> {
  const ok: string[] = [], codes: string[] = [];
  for (const x of ids || []) (UUID_RE.test(x) ? ok : codes).push(UUID_RE.test(x) ? x : normCode(x));
  if (codes.length) {
    const { data } = await admin.from("profiles").select("id,code").in("code", codes);
    const found = new Map((data || []).map((r: { id: string; code: string }) => [r.code, r.id]));
    const missing = codes.filter((c) => !found.has(c));
    codes.forEach((c) => { if (found.has(c)) ok.push(found.get(c)!); });
    return { ok, missing };
  }
  return { ok, missing: [] };
}

async function createOne(admin: Admin, u: UserIn) {
  const errs = validate(u);
  if (errs.length) throw new Error(errs.join(" "));
  const code = normCode(u.code);
  const { data: dup } = await admin.from("profiles").select("id").eq("code", code).maybeSingle();
  if (dup) throw new Error(`Mã đăng nhập “${code}” đã có.`);
  const child = u.role === "parent" ? await resolveChildIds(admin, u.childIds || []) : { ok: [], missing: [] };
  if (child.missing.length) throw new Error("Không tìm thấy học sinh: " + child.missing.join(", ") + ".");
  const meta = {
    code, name: String(u.name).trim(), role: u.role,
    class_ids: (u.classIds || []).map(String), child_ids: child.ok,
    birth_year: u.birthYear == null || u.birthYear === "" ? null : +u.birthYear,
    mode: u.mode === "adult" || u.mode === "kid" ? u.mode : (u.role === "student" ? "kid" : "adult"),
    math_grade: u.mathGrade == null || u.mathGrade === "" ? null : +u.mathGrade,
    program: u.program || null,
  };
  const { data, error } = await admin.auth.admin.createUser({
    email: emailOf(code), password: String(u.password), email_confirm: true, user_metadata: meta,
  });
  if (error) throw new Error(/already|registered|exists/i.test(error.message) ? `Mã đăng nhập “${code}” đã có.` : "Không tạo được tài khoản: " + error.message);
  const id = data.user.id;
  // Trigger on_auth_user_created đã tạo profile; upsert lại cho chắc (nếu ai đó quên chạy schema trigger).
  const { data: profile, error: pe } = await admin.from("profiles")
    .upsert({ id, ...meta }, { onConflict: "id" }).select("*").single();
  if (pe) throw new Error("Tạo tài khoản xong nhưng không ghi được hồ sơ: " + pe.message);
  return profile;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return fail("Chỉ nhận POST.", 405, "method");
  if (!SERVICE_KEY || !SUPABASE_URL) return fail("Thiếu SUPABASE_SERVICE_ROLE_KEY trong môi trường Edge Function.", 500, "config");

  // 1. Xác thực người gọi bằng token của họ
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return fail("Thiếu token đăng nhập.", 401, "permission-denied");
  const asUser = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: me, error: meErr } = await asUser.auth.getUser(token);
  if (meErr || !me?.user) return fail("Phiên đăng nhập không hợp lệ, hãy đăng nhập lại.", 401, "permission-denied");

  // 2. Kiểm tra vai trò admin bằng service role
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: myProfile } = await admin.from("profiles").select("role,locked").eq("id", me.user.id).maybeSingle();
  // v7c: hiệu trưởng (principal) được "xếp lớp" từ hồ sơ tuyển sinh: create (chỉ role student/parent) và
  //      update chỉ class_ids/child_ids của học sinh/phụ huynh. Mọi thao tác khác vẫn chỉ admin.
  if (!myProfile || myProfile.locked || !["admin", "principal"].includes(myProfile.role)) return fail("Tài khoản này không có quyền thực hiện thao tác.", 403, "permission-denied");
  const isPrincipal = myProfile.role === "principal";

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail("Nội dung yêu cầu không phải JSON."); }
  const action = String(body.action || "");
  const deny = () => fail("Tài khoản này không có quyền thực hiện thao tác.", 403, "permission-denied");
  if (isPrincipal) {
    if (action === "create") { if (!["student", "parent"].includes(String((body.user as UserIn)?.role))) return deny(); }
    else if (action === "update") { if (!Object.keys((body.patch as Record<string, unknown>) || {}).every(k => k === "class_ids" || k === "child_ids")) return deny(); }
    else return deny();
  }

  try {
    if (action === "create") {
      const profile = await createOne(admin, body.user as UserIn);
      return json({ profile });
    }
    if (action === "import") {
      const users = (body.users as UserIn[]) || [];
      if (users.length > 500) return fail("Mỗi lần nhập tối đa 500 dòng.");
      const created: unknown[] = [], errors: { index: number; code: string; message: string }[] = [];
      for (let i = 0; i < users.length; i++) {
        try { created.push(await createOne(admin, users[i])); }
        catch (e) { errors.push({ index: i, code: normCode(users[i]?.code), message: (e as Error).message }); }
      }
      return json({ created, errors });
    }
    const userId = String(body.userId || "");
    if (!UUID_RE.test(userId)) return fail("userId không hợp lệ.");
    const { data: target } = await admin.from("profiles").select("*").eq("id", userId).maybeSingle();
    if (!target) return fail("Không có người dùng.", 404, "not-found");
    if (isPrincipal && !["student", "parent"].includes(target.role)) return deny();

    if (action === "update") {
      const patch = (body.patch as Record<string, unknown>) || {};
      const allowed = ["name", "role", "class_ids", "child_ids", "birth_year", "mode", "math_grade", "program", "locked",
        "history", "status", "graduated_year"]; // v7c: lên lớp cuối năm (lịch sử lớp, đã ra trường)
      const row: Record<string, unknown> = {};
      for (const k of allowed) if (k in patch) row[k] = patch[k];
      if ("role" in row && !ROLES.includes(String(row.role))) return fail("Vai trò không hợp lệ.");
      if ("child_ids" in row) {
        const r = await resolveChildIds(admin, (row.child_ids as string[]) || []);
        if (r.missing.length) return fail("Không tìm thấy học sinh: " + r.missing.join(", ") + ".");
        row.child_ids = r.ok;
      }
      if (target.role === "admin" && row.locked === true) return fail("Không khóa tài khoản quản trị.");
      const { data: profile, error } = await admin.from("profiles").update(row).eq("id", userId).select("*").single();
      if (error) return fail("Không cập nhật được: " + error.message, 500, "server");
      return json({ profile });
    }
    if (action === "resetPassword") {
      const pw = String(body.password || "");
      if (pw.length < 6) return fail("Mật khẩu cần ít nhất 6 ký tự.");
      const { error } = await admin.auth.admin.updateUserById(userId, { password: pw });
      if (error) return fail("Không đặt lại được mật khẩu: " + error.message, 500, "server");
      return json({ ok: true });
    }
    if (action === "setLocked") {
      const locked = !!body.locked;
      if (target.role === "admin" && locked) return fail("Không khóa tài khoản quản trị.");
      const { error } = await admin.from("profiles").update({ locked }).eq("id", userId);
      if (error) return fail("Không cập nhật được: " + error.message, 500, "server");
      // Khóa cả ở tầng Auth để token hiện có cũng hết tác dụng (ban ~100 năm / bỏ ban)
      await admin.auth.admin.updateUserById(userId, { ban_duration: locked ? "876000h" : "none" }).catch(() => {});
      return json({ ok: true });
    }
    if (action === "delete") {
      if (target.role === "admin") return fail("Không xóa tài khoản quản trị.");
      const { error } = await admin.auth.admin.deleteUser(userId); // profiles xóa theo (on delete cascade)
      if (error) return fail("Không xóa được: " + error.message, 500, "server");
      await admin.from("docs").delete().in("collection", ["progress", "askLog"]).eq("id", userId);
      return json({ ok: true });
    }
    return fail("Hành động không hợp lệ: " + action);
  } catch (e) {
    return fail((e as Error).message || "Lỗi không rõ.", 400);
  }
});
