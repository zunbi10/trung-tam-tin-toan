-- Kiểm tra RLS + RPC mục v8 trên PostgreSQL có giả lập auth (tests/sql/00-auth-stub.sql). Mỗi kiểm tra in "OK …" hoặc dừng với "FAIL …".
-- Người dùng mẫu: gv01 (L6A), gv02 (L8A), hs001 (L6A), hs006 (L8A), ht01 (hiệu trưởng), ph001 (con hs001).
\set ON_ERROR_STOP on
insert into auth.users(id,email,raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000a1','gv01@t','{"code":"gv01","name":"GV1","role":"teacher","class_ids":["L6A"]}'),
 ('00000000-0000-0000-0000-0000000000a2','gv02@t','{"code":"gv02","name":"GV2","role":"teacher","class_ids":["L8A"]}'),
 ('00000000-0000-0000-0000-0000000000b1','hs001@t','{"code":"hs001","name":"HS1","role":"student","class_ids":["L6A"]}'),
 ('00000000-0000-0000-0000-0000000000b6','hs006@t','{"code":"hs006","name":"HS6","role":"student","class_ids":["L8A"]}'),
 ('00000000-0000-0000-0000-0000000000c1','ht01@t','{"code":"ht01","name":"HT","role":"principal"}'),
 ('00000000-0000-0000-0000-0000000000d1','ph001@t','{"code":"ph001","name":"PH","role":"parent","child_ids":["00000000-0000-0000-0000-0000000000b1"]}'),
 ('00000000-0000-0000-0000-0000000000e1','admin@t','{"code":"admin","name":"QT","role":"admin"}')
on conflict do nothing;
-- dữ liệu nền (quyền siêu người dùng): bài gốc + đề có đáp án
insert into public.docs(collection,id,data) values
 ('lessons','x-toan6-goc','{"title":"Bài gốc","seed":true,"enabled":true}'),
 ('quizzes','qz1','{"kind":"test","title":"KT","owner":"00000000-0000-0000-0000-0000000000a1","classIds":["L6A"],"status":"published","minutes":15,"maxAttempts":2,"showAnswers":"ngay","openAt":0,"closeAt":99999999999999,
   "questions":[{"id":"a","type":"mcq","text":"1+1","opts":["2","3","4","5"],"points":1},{"id":"b","type":"tf","text":"x","items":[{"s":"a"},{"s":"b"},{"s":"c"},{"s":"d"}],"points":2},{"id":"c","type":"short","text":"3/4","points":2},{"id":"d","type":"essay","text":"e","points":3}]}'),
 ('quizKeys','qz1','{"quizId":"qz1","owner":"00000000-0000-0000-0000-0000000000a1","classIds":["L6A"],"answers":[{"a":0},{"items":[{"a":true},{"a":false},{"a":true},{"a":false}]},{"answers":["0,75"],"tol":0},{"solution":"s"}]}')
on conflict do nothing;

create or replace function pg_temp.as_user(code text) returns void language plpgsql as $$
declare u uuid := (case code when 'gv01' then '00000000-0000-0000-0000-0000000000a1' when 'gv02' then '00000000-0000-0000-0000-0000000000a2'
  when 'hs001' then '00000000-0000-0000-0000-0000000000b1' when 'hs006' then '00000000-0000-0000-0000-0000000000b6' when 'ht01' then '00000000-0000-0000-0000-0000000000c1'
  when 'ph001' then '00000000-0000-0000-0000-0000000000d1' when 'admin' then '00000000-0000-0000-0000-0000000000e1' end)::uuid; begin
  perform set_config('request.jwt.claim.sub', u::text, false); perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, false); end $$;
create or replace function pg_temp.ok(cond boolean, label text) returns void language plpgsql as $$
begin if cond then raise notice 'OK %', label; else raise exception 'FAIL %', label; end if; end $$;

set role authenticated;
-- 1. bài tự soạn
select pg_temp.as_user('gv01');
insert into public.docs(collection,id,data) values ('lessons','x-gv-a','{"title":"Bài GV","owner":"00000000-0000-0000-0000-0000000000a1","classIds":["L6A"],"status":"published"}');
insert into public.docs(collection,id,data) values ('lessons','x-gv-nhap','{"title":"Nháp","owner":"00000000-0000-0000-0000-0000000000a1","classIds":["L6A"],"status":"draft"}');
do $$ begin
  begin insert into public.docs(collection,id,data) values ('lessons','x-gv-b','{"title":"Sai lớp","owner":"00000000-0000-0000-0000-0000000000a1","classIds":["L8A"],"status":"published"}');
    perform pg_temp.ok(false,'GV phát hành cho lớp không dạy bị chặn'); exception when insufficient_privilege then perform pg_temp.ok(true,'GV phát hành cho lớp không dạy bị chặn'); end;
  begin insert into public.docs(collection,id,data) values ('lessons','x-gv-c','{"title":"Toàn TT","owner":"00000000-0000-0000-0000-0000000000a1","classIds":[],"status":"published"}');
    perform pg_temp.ok(false,'GV không để trống lớp'); exception when insufficient_privilege then perform pg_temp.ok(true,'GV không để trống lớp'); end;
  begin update public.docs set data = data || '{"title":"sửa"}' where collection='lessons' and id='x-toan6-goc';
    perform pg_temp.ok(not found,'GV không sửa bài gốc (0 dòng)'); exception when insufficient_privilege then perform pg_temp.ok(true,'GV không sửa bài gốc'); end;
end $$;
select pg_temp.as_user('gv02');
do $$ declare n int; begin
  update public.docs set data = data || '{"title":"gv02 sửa"}' where collection='lessons' and id='x-gv-a'; get diagnostics n = row_count; perform pg_temp.ok(n=0,'gv02 không sửa bài gv01');
  delete from public.docs where collection='lessons' and id='x-gv-a'; get diagnostics n = row_count; perform pg_temp.ok(n=0,'gv02 không xoá bài gv01');
end $$;
select pg_temp.as_user('hs001');
select pg_temp.ok((select count(*) from public.docs where collection='lessons' and id='x-gv-a')=1,'HS L6A đọc bài đã phát hành');
select pg_temp.ok((select count(*) from public.docs where collection='lessons' and id='x-gv-nhap')=0,'HS không đọc bài nháp');
select pg_temp.ok((select count(*) from public.docs where collection='lessons' and id='x-toan6-goc')=1,'HS đọc bài gốc');
select pg_temp.as_user('hs006');
select pg_temp.ok((select count(*) from public.docs where collection='lessons' and id='x-gv-a')=0,'HS lớp khác không đọc bài L6A');
select pg_temp.as_user('ph001');
select pg_temp.ok((select count(*) from public.docs where collection='lessons' and id='x-gv-a')=1,'PH đọc bài lớp của con');
select pg_temp.as_user('ht01');
do $$ declare n int; begin update public.docs set data = data || '{"title":"HT sửa"}' where collection='lessons' and id='x-gv-a'; get diagnostics n = row_count; perform pg_temp.ok(n=1,'HT sửa bài của GV'); end $$;

select pg_temp.as_user('admin');
do $$ declare n int; begin
  begin update public.docs set data = data || '{"title":"admin sửa"}' where collection='lessons' and id='x-toan6-goc'; perform pg_temp.ok(false,'admin không sửa nội dung bài gốc');
    exception when insufficient_privilege then perform pg_temp.ok(true,'admin không sửa nội dung bài gốc (trigger)'); end;
  update public.docs set data = data || '{"enabled":false}' where collection='lessons' and id='x-toan6-goc'; get diagnostics n = row_count; perform pg_temp.ok(n=1,'admin vẫn bật/tắt bài gốc');
  begin delete from public.docs where collection='lessons' and id='x-toan6-goc'; perform pg_temp.ok(false,'không xoá bài gốc');
    exception when insufficient_privilege then perform pg_temp.ok(true,'không xoá bài gốc (trigger)'); end;
end $$;
-- 2. đề + đáp án
select pg_temp.as_user('hs001');
select pg_temp.ok((select count(*) from public.docs where collection='quizzes' and id='qz1')=1,'HS đọc đề đã giao');
select pg_temp.ok((select count(*) from public.docs where collection='quizKeys' and id='qz1')=0,'HS KHÔNG đọc đáp án khi còn lượt');
do $$ begin
  begin insert into public.docs(collection,id,data) values ('submissions','quiz__00000000-0000-0000-0000-0000000000b1__qz1__9','{"kind":"quiz","uid":"00000000-0000-0000-0000-0000000000b1","quizId":"qz1","auto":99}');
    perform pg_temp.ok(false,'HS không tự ghi bài nộp đề'); exception when insufficient_privilege then perform pg_temp.ok(true,'HS không tự ghi bài nộp đề'); end;
end $$;
do $$ declare r jsonb; begin
  r := public.quiz_submit('qz1','{"0":0,"1":{"0":true,"1":false,"2":true,"3":true},"2":"3/4","3":"bài làm"}'::jsonb, null);
  perform pg_temp.ok((r->'doc'->>'auto')::numeric = 1 + 0.5*2 + 2 and (r->'doc'->>'essayMax')::numeric = 3 and r->'doc'->>'status'='pending','quiz_submit chấm: mcq 1 + đúng/sai 3 ý 1,0 + trả lời ngắn 2 = 4; tự luận chờ chấm');
  perform pg_temp.ok(r->'key' = 'null'::jsonb,'còn lượt → không trả đáp án');
  r := public.quiz_submit('qz1','{"0":1}'::jsonb, null);
  perform pg_temp.ok((r->'doc'->>'attempt')::int = 2 and r->'key' <> 'null'::jsonb,'lần 2 (hết lượt) → trả đáp án');
  begin r := public.quiz_submit('qz1','{}'::jsonb, null); perform pg_temp.ok(false,'lần 3 bị chặn'); exception when others then perform pg_temp.ok(sqlerrm like '%max-attempts%','lần 3 bị chặn (max-attempts)'); end;
end $$;
select pg_temp.ok((select count(*) from public.docs where collection='quizKeys' and id='qz1')=1,'HS hết lượt đọc được đáp án');
select pg_temp.as_user('hs006');
select pg_temp.ok((select count(*) from public.docs where collection='quizzes' and id='qz1')=0,'HS lớp khác không thấy đề');
do $$ begin begin perform public.quiz_submit('qz1','{}'::jsonb, null); perform pg_temp.ok(false,'HS lớp khác không nộp được'); exception when others then perform pg_temp.ok(sqlerrm like '%not-found%','HS lớp khác không nộp được'); end; end $$;
select pg_temp.as_user('gv02');
select pg_temp.ok((select count(*) from public.docs where collection='quizKeys' and id='qz1')=0,'gv02 không đọc đáp án đề gv01');
do $$ begin begin perform public.quiz_remove('qz1', true); perform pg_temp.ok(false,'gv02 không xoá đề gv01'); exception when insufficient_privilege then perform pg_temp.ok(true,'gv02 không xoá đề gv01'); end; end $$;
select pg_temp.as_user('gv01');
select pg_temp.ok((select count(*) from public.docs where collection='submissions' and data->>'quizId'='qz1')=2,'GV đọc bài nộp của lớp');
do $$ declare n int; begin
  begin update public.docs set data = jsonb_set(data,'{questions,0,text}','"đổi"') where collection='quizzes' and id='qz1'; perform pg_temp.ok(false,'đề đã có bài nộp: không đổi câu hỏi');
    exception when insufficient_privilege then perform pg_temp.ok(true,'đề đã có bài nộp: không đổi câu hỏi'); end;
  update public.docs set data = data || '{"minutes":20}' where collection='quizzes' and id='qz1'; get diagnostics n = row_count; perform pg_temp.ok(n=1,'đề đã có bài nộp: vẫn sửa được thời gian');
  begin delete from public.docs where collection='quizzes' and id='qz1'; perform pg_temp.ok(false,'không xoá thẳng đề có bài nộp'); exception when insufficient_privilege then perform pg_temp.ok(true,'không xoá thẳng đề có bài nộp'); end;
  begin perform public.quiz_remove('qz1', false); perform pg_temp.ok(false,'quiz_remove không kèm bài nộp bị từ chối'); exception when others then perform pg_temp.ok(sqlerrm like '%has-submissions%','quiz_remove không kèm bài nộp bị từ chối'); end;
end $$;
-- chấm tự luận (luồng grades sẵn có)
insert into public.docs(collection,id,data) values ('grades','quiz__00000000-0000-0000-0000-0000000000b1__qz1__1','{"uid":"00000000-0000-0000-0000-0000000000b1","essayScores":[3],"essayTotal":3}');
select pg_temp.ok(true,'GV ghi điểm tự luận vào grades');
select pg_temp.as_user('ph001');
select pg_temp.ok((select count(*) from public.docs where collection='submissions' and data->>'quizId'='qz1')=2,'PH đọc bài nộp (điểm) của con');
select pg_temp.as_user('ht01');
select pg_temp.ok(public.quiz_remove('qz1', true) = 2,'HT xoá đề kèm 2 bài nộp');
select pg_temp.ok((select count(*) from public.docs where collection in ('quizzes','quizKeys','submissions','grades') and (id='qz1' or data->>'quizId'='qz1' or id like 'quiz\_\_%qz1%'))=0,'đã xoá hết đề, đáp án, bài nộp, điểm');
reset role;
select 'XONG v8';
