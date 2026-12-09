/* Máy chủ dữ liệu dùng chung — Cloudflare Pages Functions + D1 (binding env.DB).
   Một file, không phụ thuộc npm. Chạy được:
     - trên Cloudflare Pages (thư mục functions/ được đóng gói tự động; import tương đối ra ngoài functions/ được hỗ trợ);
     - cục bộ bằng tools/dev-server.mjs (Node 22, env.DB = shim D1 trên node:sqlite) → kiểm thử đúng mã này.
   Lớp truy cập DB chỉ dùng: env.DB.prepare(sql).bind(...).all()/first()/run() và env.DB.batch([...]).
   Luật quyền: js/store/rules.js (StoreRules) — CÙNG file với LocalStore trong trình duyệt.
   API (đều trả JSON; lỗi = {error:{code,message}} tiếng Việt):
     GET  /api/config                     → {backend:"cloud", version} (?seeded=1 → thêm seeded: DB đã có người dùng chưa)
     POST /api/login {code,password}      → {token, user}
     POST /api/logout
     POST /api/password {password}        → tự đổi mật khẩu
     GET  /api/sync?since=&epoch=&refresh= → {now, epoch, full, me, docs:[[col,id,data|null,updated_at]]}
     GET  /api/doc/<col>/<id>             → {doc|null}
     GET  /api/list/<col>?owner=&class_id=&since= → {docs}
     POST /api/write {ops:[{op:"set"|"merge"|"delete", col, id, data}]} → {now, results:[{ok}|{error}]}   (≤ 200 thao tác, 1 lượt D1 batch)
     POST /api/quiz/submit {qid, answers, startedAt}  → {id, doc, key|null}   (chấm phía máy chủ)
     POST /api/quiz/remove {qid, withSubs}
     POST /api/admin/users {action:create|update|resetPassword|setLocked|delete|importCSV, ...}
     POST /api/admin/seed {adminPassword, users?, classes?, docs?}   — chỉ chạy khi DB chưa có người dùng
     POST /api/admin/archive {action:"export"|"purge"|"restore", before, year, file?, confirm?}
*/
import "../../js/store/rules.js";
const SR = globalThis.StoreRules;

const VERSION = 9;
const MAX_BODY = 1024 * 1024;          /* 1 MB cho request thường */
const MAX_BODY_ADMIN = 8 * 1024 * 1024; /* 8 MB cho khởi tạo / khôi phục năm học */
const MAX_DOC = 512 * 1024;            /* 1 doc ≤ 512 KB (D1: hàng ≤ 2 MB) */
const MAX_OPS = 200;
const SESSION_DAYS = 30;
const PUBLIC_COLS = ["settings", "plan", "subjects", "resources", "lessons", "quizzes", "quizKeys", "notices"];
const STAFF = r => r === "admin" || r === "principal";

class HttpErr extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }
const E = (s, c, m) => new HttpErr(s, c, m);
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
const errJson = (status, code, message) => json({ error: { code, message } }, status);

let LAST_T = 0;
const tick = () => { let t = Date.now(); if (t <= LAST_T) t = LAST_T + 1; LAST_T = t; return t; };
const enc = new TextEncoder();
async function sha256hex(s) { const b = await crypto.subtle.digest("SHA-256", enc.encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
function randHex(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => x.toString(16).padStart(2, "0")).join(""); }
async function hashPw(p) { const s = randHex(16); return { s, h: await sha256hex(s + ":" + p) }; }
async function checkPw(u, p) { if (!u || !p) return false; if (u.pw && u.pw.s) return (await sha256hex(u.pw.s + ":" + p)) === u.pw.h; return false; }
const parse = t => { if (t == null) return null; try { return JSON.parse(t); } catch (e) { return null; } };
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

/* ---------- đọc body có giới hạn ---------- */
async function readBody(req, max) {
  const cl = +req.headers.get("content-length") || 0;
  if (cl > max) throw E(413, "too-large", "Dữ liệu gửi lên quá lớn (tối đa " + Math.round(max / 1024) + " KB).");
  const t = await req.text();
  if (enc.encode(t).length > max) throw E(413, "too-large", "Dữ liệu gửi lên quá lớn (tối đa " + Math.round(max / 1024) + " KB).");
  if (!t) return {};
  const o = parse(t);
  if (!o || typeof o !== "object" || Array.isArray(o)) throw E(400, "bad-json", "Dữ liệu gửi lên không phải JSON hợp lệ.");
  return o;
}

/* ---------- danh bạ người dùng + lớp (bộ đệm trong isolate, kiểm phiên bản bằng meta.rev) ---------- */
let DIR = null;
async function loadDir(env, rev) {
  if (DIR && DIR.db === env.DB && DIR.rev === rev) return DIR;
  const r = await env.DB.prepare("SELECT collection, id, data FROM docs WHERE collection IN ('users','classes') AND data IS NOT NULL").all();
  const users = {}, classes = {};
  for (const x of r.results || []) { const d = parse(x.data); if (!d) continue; (x.collection === "users" ? users : classes)[x.id] = d; }
  DIR = { db: env.DB, rev, users, classes };
  return DIR;
}
function rulesFor(D, extra) {
  extra = extra || { map: new Map(), subs: [] };
  const R = SR.makeRules({
    users: () => D.users, classes: () => D.classes, now: () => Date.now(),
    get: (c, i) => c === "users" ? D.users[i] : c === "classes" ? D.classes[i] : extra.map.get(c + "/" + i),
    quizSubs: (qid, uid) => extra.subs.filter(s => s && s.quizId === qid && (!uid || s.uid === uid))
  });
  R.extra = extra;
  return R;
}
function remember(extra, col, id, d) { if (!d) return; extra.map.set(col + "/" + id, d); if (col === "submissions" && d.kind === "quiz" && !extra.subs.includes(d)) extra.subs.push(d); }

/* ---------- phiên ---------- */
async function auth(req, env, need = true) {
  const h = req.headers.get("authorization") || "";
  const tok = h.startsWith("Bearer ") ? h.slice(7).trim() : "";
  if (!tok || tok.length > 200) { if (need) throw E(401, "unauthenticated", "Chưa đăng nhập hoặc phiên đã hết hạn."); return null; }
  const th = await sha256hex(tok);
  const [s, m] = await env.DB.batch([
    env.DB.prepare("SELECT uid, expires_at FROM sessions WHERE token = ?").bind(th),
    env.DB.prepare("SELECT k, v FROM meta WHERE k IN ('rev','epoch')")
  ]);
  const sess = (s.results || [])[0];
  const meta = {}; for (const x of m.results || []) meta[x.k] = x.v;
  if (!sess || sess.expires_at < Date.now()) { if (need) throw E(401, "unauthenticated", "Phiên đăng nhập đã hết hạn, hãy đăng nhập lại."); return null; }
  const D = await loadDir(env, meta.rev || "0");
  const me = D.users[sess.uid];
  if (!me) throw E(401, "unauthenticated", "Tài khoản không còn tồn tại.");
  if (me.locked) throw E(403, "user-locked", "Tài khoản đã bị khóa.");
  return { me, D, th, epoch: meta.epoch || "0", rev: meta.rev || "0" };
}

/* ---------- cột phụ owner / class_id (để truy vấn theo người / lớp) ---------- */
function derive(R, D, col, id, d) {
  if (!d) return [null, null];
  let owner = d.uid || (["progress", "askLog", "noticeReads", "users"].includes(col) ? id : null) || d.owner || (col === "comments" ? d.tid : null) || d.by || null;
  let cls = d.classId || (Array.isArray(d.classIds) && d.classIds[0]) || (col === "classes" ? id : null) || (col === "notices" && d.scope && d.scope.classId) || null;
  if (!cls && owner && D.users[owner] && ["progress", "askLog", "users", "submissions", "fees", "grades"].includes(col)) cls = R.classIdsOf(D.users[owner])[0] || null;
  return [owner ? String(owner).slice(0, 100) : null, cls ? String(cls).slice(0, 100) : null];
}
const UPSERT = "INSERT INTO docs(collection,id,owner,class_id,data,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(collection,id) DO UPDATE SET owner=excluded.owner, class_id=excluded.class_id, data=excluded.data, updated_at=excluded.updated_at";
const upsert = (env, col, id, owner, cls, data, t) => env.DB.prepare(UPSERT).bind(col, id, owner, cls, data == null ? null : JSON.stringify(data), t);
const bumpMeta = (env, k, v) => env.DB.prepare("INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k, v);
const MEMBERSHIP = ["role", "classIds", "childIds", "locked", "studentIds", "teacherIds"];
const membershipChanged = (a, b) => MEMBERSHIP.some(k => JSON.stringify((a || {})[k] ?? null) !== JSON.stringify((b || {})[k] ?? null));

function checkColId(col, id) {
  if (!SR.COLS.includes(col)) throw E(400, "invalid-argument", "Không có collection “" + String(col).slice(0, 40) + "”.");
  if (typeof id !== "string" || !id || id.length > 200 || id.includes("/")) throw E(400, "invalid-argument", "Mã tài liệu không hợp lệ.");
}
function rowsOut(R, me, rows) {
  const out = [];
  for (const x of rows) {
    if (x.data == null) { out.push([x.collection, x.id, null, x.updated_at]); continue; }
    const d = typeof x.data === "string" ? parse(x.data) : x.data;
    if (!d || !R.canRead(me, x.collection, x.id, d)) continue;
    out.push([x.collection, x.id, R.stripDoc(me, x.collection, SR.clone(d)), x.updated_at]);
  }
  return out;
}

/* ---------- GHI: set / merge / delete (1 lượt D1 batch) ---------- */
async function doWrite(env, A, ops) {
  if (!Array.isArray(ops) || !ops.length) throw E(400, "invalid-argument", "Thiếu danh sách thao tác (ops).");
  if (ops.length > MAX_OPS) throw E(400, "invalid-argument", "Tối đa " + MAX_OPS + " thao tác mỗi lần gửi.");
  const { me, D } = A;
  ops.forEach(o => { if (!o || typeof o !== "object") throw E(400, "invalid-argument", "Thao tác không hợp lệ."); checkColId(o.col, o.id);
    if (!["set", "merge", "delete"].includes(o.op)) throw E(400, "invalid-argument", "op phải là set, merge hoặc delete.");
    if (o.op !== "delete") { if (!o.data || typeof o.data !== "object" || Array.isArray(o.data)) throw E(400, "invalid-argument", "Dữ liệu phải là một đối tượng.");
      if (JSON.stringify(o.data).length > MAX_DOC) throw E(413, "too-large", "Một tài liệu vượt quá " + (MAX_DOC / 1024) + " KB."); } });
  /* đọc bản cũ + dữ liệu phụ cho luật (sổ điểm, đề, bài nộp đề) */
  const keys = [...new Set(ops.map(o => o.col + "/" + o.id))].filter(k => !k.startsWith("users/") && !k.startsWith("classes/"));
  const extra = { map: new Map(), subs: [] };
  const R = rulesFor(D, extra);
  const reads = [];
  for (const part of chunk(keys, 40)) {
    const where = part.map(() => "(collection=? AND id=?)").join(" OR ");
    reads.push(env.DB.prepare("SELECT collection,id,data FROM docs WHERE " + where).bind(...part.flatMap(k => { const i = k.indexOf("/"); return [k.slice(0, i), k.slice(i + 1)]; })));
  }
  const gbMeta = [...new Set(ops.filter(o => o.col === "gradebook" && o.data && o.data.classId).map(o => o.data.classId + "__" + o.data.prog))];
  if (gbMeta.length) for (const part of chunk(gbMeta, 90)) reads.push(env.DB.prepare("SELECT collection,id,data FROM docs WHERE collection='gradebook' AND id IN (" + part.map(() => "?").join(",") + ")").bind(...part));
  const qids = [...new Set(ops.filter(o => o.col === "quizzes" || o.col === "quizKeys").map(o => o.id))];
  if (qids.length) for (const part of chunk(qids, 90)) reads.push(env.DB.prepare("SELECT collection,id,data FROM docs WHERE collection='quizzes' AND id IN (" + part.map(() => "?").join(",") + ")").bind(...part));
  const res = reads.length ? await env.DB.batch(reads) : [];
  for (const r of res) for (const x of r.results || []) remember(extra, x.collection, x.id, parse(x.data));
  if (qids.length) await loadQuizSubs(env, extra, qids);
  const cur = new Map();
  const getOld = (c, i) => { const k = c + "/" + i; if (cur.has(k)) return cur.get(k); if (c === "users") return D.users[i] || null; if (c === "classes") return D.classes[i] || null; return extra.map.get(k) || null; };
  const t = tick(), stmts = [], results = [];
  let dirty = false, epochBump = false;
  for (const o of ops) {
    const old = getOld(o.col, o.id);
    let nd = o.op === "delete" ? null : o.op === "merge" ? Object.assign({}, old || {}, SR.clone(o.data)) : SR.clone(o.data);
    const okW = o.op === "delete" ? (old ? R.canWrite(me, o.col, o.id, old, old, true) : true) : R.canWrite(me, o.col, o.id, nd, old || undefined);
    if (!okW) { results.push({ error: { code: "permission-denied", message: "Tài khoản này không có quyền ghi " + o.col + "/" + o.id + "." } }); continue; }
    if (o.op === "delete" && !old) { results.push({ ok: true }); continue; }
    if (o.col === "users" && nd) { /* mật khẩu: không bao giờ lưu chữ thường */
      if (nd.password != null && String(nd.password).length >= 4) nd.pw = await hashPw(String(nd.password)); else if (old && old.pw) nd.pw = old.pw;
      delete nd.password; }
    const [ow, cl] = derive(R, D, o.col, o.id, nd || old);
    stmts.push(upsert(env, o.col, o.id, ow, cl, nd, t));
    cur.set(o.col + "/" + o.id, nd);
    if (o.col === "users" || o.col === "classes") { dirty = true; if (membershipChanged(old, nd) || !old || !nd) epochBump = true;
      if (o.col === "users") { if (nd) D.users[o.id] = nd; else delete D.users[o.id]; } else { if (nd) D.classes[o.id] = nd; else delete D.classes[o.id]; } }
    results.push({ ok: true });
  }
  if (dirty) { const v = t + "-" + randHex(3); stmts.push(bumpMeta(env, "rev", v)); D.rev = v; if (epochBump) stmts.push(bumpMeta(env, "epoch", String(t))); }
  if (stmts.length) await env.DB.batch(stmts);
  return { now: t, results };
}
async function loadQuizSubs(env, extra, qids) {
  /* bài nộp đề: lấy theo lớp của đề (class_id) — đủ cho luật "đã có bài nộp thì không sửa câu hỏi"; đề không giao lớp → quét theo tiền tố id */
  const cls = new Set(); let scan = false;
  qids.forEach(q => { const d = extra.map.get("quizzes/" + q); if (d && (d.classIds || []).length) d.classIds.forEach(c => cls.add(c)); else scan = true; });
  const st = [];
  if (cls.size) for (const part of chunk([...cls], 90)) st.push(env.DB.prepare("SELECT collection,id,data FROM docs WHERE class_id IN (" + part.map(() => "?").join(",") + ") AND collection='submissions' AND id LIKE 'quiz\\_\\_%' ESCAPE '\\' AND data IS NOT NULL").bind(...part));
  if (scan) st.push(env.DB.prepare("SELECT collection,id,data FROM docs WHERE collection='submissions' AND id LIKE 'quiz\\_\\_%' ESCAPE '\\' AND data IS NOT NULL"));
  if (!st.length) return;
  for (const r of await env.DB.batch(st)) for (const x of r.results || []) { const d = parse(x.data); if (d && qids.includes(d.quizId)) remember(extra, x.collection, x.id, d); }
}

/* ---------- SYNC: mọi thay đổi người dùng được phép thấy kể từ mốc ---------- */
async function doSync(env, A, url) {
  const { me, D } = A;
  const since = Math.max(0, +url.searchParams.get("since") || 0);
  const epoch = url.searchParams.get("epoch") || "";
  const full = !since || epoch !== A.epoch;
  const t = tick();
  const extra = { map: new Map(), subs: [] };
  const R = rulesFor(D, extra);
  let rows = [];
  const COLS_SEL = "SELECT collection,id,data,updated_at FROM docs WHERE ";
  if (full) {
    const st = [];
    if (STAFF(me.role)) st.push(env.DB.prepare(COLS_SEL + "data IS NOT NULL AND collection NOT IN ('users','classes')"));
    else {
      st.push(env.DB.prepare(COLS_SEL + "collection IN (" + PUBLIC_COLS.map(() => "?").join(",") + ") AND data IS NOT NULL").bind(...PUBLIC_COLS));
      const mine = R.classIdsOf(me), kids = R.childIdsOf(me);
      const classes = new Set(me.role === "parent" ? R.childClassIds(me) : mine);
      const owners = new Set([me.id, ...kids]);
      if (me.role === "teacher") Object.values(D.users).forEach(u => { if (u && u.role === "student" && R.sameClass(me, u)) owners.add(u.id); });
      const mates = new Set();
      if (me.role === "student") Object.values(D.users).forEach(u => { if (u && u.role === "student" && u.id !== me.id && R.sameClass(me, u)) mates.add(u.id); });
      for (const p of chunk([...owners], 90)) st.push(env.DB.prepare(COLS_SEL + "owner IN (" + p.map(() => "?").join(",") + ") AND data IS NOT NULL").bind(...p));
      for (const p of chunk([...mates], 90)) st.push(env.DB.prepare(COLS_SEL + "owner IN (" + p.map(() => "?").join(",") + ") AND collection='progress' AND data IS NOT NULL").bind(...p));
      for (const p of chunk([...classes], 90)) st.push(env.DB.prepare(COLS_SEL + "class_id IN (" + p.map(() => "?").join(",") + ") AND data IS NOT NULL").bind(...p));
    }
    const seen = new Set();
    for (const r of await env.DB.batch(st)) for (const x of r.results || []) { const k = x.collection + "/" + x.id; if (seen.has(k) || x.collection === "users" || x.collection === "classes") continue; seen.add(k); rows.push(x); }
    for (const [id, d] of Object.entries(D.users)) rows.push({ collection: "users", id, data: d, updated_at: 0 });
    for (const [id, d] of Object.entries(D.classes)) rows.push({ collection: "classes", id, data: d, updated_at: 0 });
  } else {
    const r = await env.DB.prepare(COLS_SEL + "updated_at > ?").bind(since).all();
    rows = r.results || [];
  }
  /* đề cần xem lại vì đã tới giờ mở / đóng (client gửi refresh=qid,…) */
  const refresh = String(url.searchParams.get("refresh") || "").split(",").map(s => s.trim()).filter(Boolean).slice(0, 50);
  if (refresh.length) {
    const r = await env.DB.prepare(COLS_SEL + "collection IN ('quizzes','quizKeys') AND id IN (" + refresh.map(() => "?").join(",") + ") AND data IS NOT NULL").bind(...refresh).all();
    const have = new Set(rows.map(x => x.collection + "/" + x.id));
    for (const x of r.results || []) if (!have.has(x.collection + "/" + x.id)) rows.push(x);
  }
  for (const x of rows) if (x.data != null && x.collection !== "users" && x.collection !== "classes") remember(extra, x.collection, x.id, typeof x.data === "string" ? parse(x.data) : x.data);
  /* luật đáp án cần đề + bài nộp của chính học sinh */
  const keyIds = rows.filter(x => x.collection === "quizKeys").map(x => x.id);
  if (keyIds.length && !STAFF(me.role)) {
    const miss = keyIds.filter(q => !extra.map.has("quizzes/" + q));
    const st = [];
    if (miss.length) for (const p of chunk(miss, 90)) st.push(env.DB.prepare("SELECT collection,id,data FROM docs WHERE collection='quizzes' AND id IN (" + p.map(() => "?").join(",") + ")").bind(...p));
    if (me.role === "student" && !full) st.push(env.DB.prepare("SELECT collection,id,data FROM docs WHERE owner=? AND collection='submissions' AND data IS NOT NULL").bind(me.id));
    if (st.length) for (const r of await env.DB.batch(st)) for (const x of r.results || []) remember(extra, x.collection, x.id, parse(x.data));
  }
  return { now: t, epoch: A.epoch, full, me: R.userView(me), docs: rowsOut(R, me, rows) };
}

/* ---------- đề: nộp + xoá ---------- */
async function quizSubmit(env, A, body) {
  const { me, D } = A; const qid = String(body.qid || "");
  checkColId("quizzes", qid);
  const extra = { map: new Map(), subs: [] }; const R = rulesFor(D, extra);
  const [a, b] = await env.DB.batch([
    env.DB.prepare("SELECT collection,id,data FROM docs WHERE collection IN ('quizzes','quizKeys') AND id=?").bind(qid),
    env.DB.prepare("SELECT collection,id,data FROM docs WHERE owner=? AND collection='submissions' AND id LIKE 'quiz\\_\\_%' ESCAPE '\\' AND data IS NOT NULL").bind(me.id)
  ]);
  for (const x of [...(a.results || []), ...(b.results || [])]) remember(extra, x.collection, x.id, parse(x.data));
  const ans = body.answers && typeof body.answers === "object" ? body.answers : {};
  const r = R.quizSubmit(me, qid, { answers: ans, startedAt: body.startedAt }, extra.map.get("quizzes/" + qid), extra.map.get("quizKeys/" + qid));
  if (r.err) throw E(r.err.code === "not-found" ? 404 : r.err.code === "permission-denied" ? 403 : 409, r.err.code, r.err.message);
  const t = tick(), [ow, cl] = derive(R, D, "submissions", r.id, r.doc);
  await upsert(env, "submissions", r.id, ow, cl, r.doc, t).run();
  remember(extra, "submissions", r.id, r.doc);
  const K = extra.map.get("quizKeys/" + qid);
  return { now: t, id: r.id, doc: r.doc, key: R.keyVisible(me, qid) ? K : null };
}
async function quizRemove(env, A, body) {
  const { me, D } = A; const qid = String(body.qid || ""); checkColId("quizzes", qid);
  const extra = { map: new Map(), subs: [] }; const R = rulesFor(D, extra);
  const q = parse((await env.DB.prepare("SELECT data FROM docs WHERE collection='quizzes' AND id=?").bind(qid).first() || {}).data);
  if (!q) return { removed: 0 };
  if (!R.canManageQuiz(me, q)) throw E(403, "permission-denied", "Tài khoản này không có quyền xoá đề này.");
  remember(extra, "quizzes", qid, q); await loadQuizSubs(env, extra, [qid]);
  const subs = extra.subs.filter(s => s.quizId === qid);
  if (subs.length && !body.withSubs) throw E(409, "has-submissions", "Đề đã có " + subs.length + " bài nộp.");
  const t = tick(), st = [];
  for (const [k, d] of extra.map) if (k.startsWith("submissions/") && d.quizId === qid) { const id = k.slice(12); st.push(upsert(env, "submissions", id, d.uid, null, null, t), upsert(env, "grades", id, d.uid, null, null, t)); }
  st.push(upsert(env, "quizzes", qid, q.owner || null, null, null, t), upsert(env, "quizKeys", qid, q.owner || null, null, null, t));
  await env.DB.batch(st);
  return { removed: subs.length, now: t };
}

/* ---------- quản trị người dùng ---------- */
async function adminUsers(env, A, body) {
  const { me, D } = A; const R = rulesFor(D);
  const isAdmin = me.role === "admin", isP = me.role === "principal";
  const denied = () => E(403, "permission-denied", "Tài khoản này không có quyền thực hiện thao tác.");
  const t = tick(), st = [], touched = new Set();
  const putUser = async (u) => { const [ow, cl] = derive(R, D, "users", u.id, u); st.push(upsert(env, "users", u.id, ow, cl, u, t)); D.users[u.id] = u; };
  const link = (u) => { (u.classIds || []).forEach(cid => { const c = D.classes[cid]; if (!c) return; const k = u.role === "teacher" ? "teacherIds" : "studentIds"; c[k] = c[k] || []; if (!c[k].includes(u.id)) { c[k].push(u.id); touched.add(cid); } }); };
  const flushClasses = () => touched.forEach(cid => st.push(upsert(env, "classes", cid, null, cid, D.classes[cid], t)));
  const mk = async (o) => { const u = SR.mkUser(o); u.pw = await hashPw(String(o.password)); delete u.password; return u; };
  const act = body.action; let out = {};
  if (act === "create") {
    const o = body.user || {}; if (!isAdmin && !(isP && ["student", "parent"].includes(o.role))) throw denied();
    const e = R.validUser(o, true); if (e.length) throw E(400, "invalid-argument", e.join(" "));
    const u = await mk(o); await putUser(u); link(u); out.user = R.userView(u);
  } else if (act === "update") {
    const u = D.users[body.id], patch = body.patch || {};
    if (!isAdmin && !R.principalPatchOK(me, u, patch)) throw denied(); if (!u) throw E(404, "not-found", "Không có người dùng.");
    const o = Object.assign({}, u, patch, { code: u.code }); const e = R.validUser(o, false); if (e.length) throw E(400, "invalid-argument", e.join(" "));
    const nu = SR.clone(u); SR.USER_PATCH.forEach(k => { if (k in patch) { if (patch[k] == null || patch[k] === "") delete nu[k]; else nu[k] = patch[k]; } });
    await putUser(nu); link(nu); out.user = R.userView(nu);
  } else if (act === "resetPassword") {
    if (!isAdmin) throw denied(); const u = D.users[body.id]; if (!u) throw E(404, "not-found", "Không có người dùng.");
    const np = String(body.password || ""); if (np.length < 4) throw E(400, "invalid-argument", "Mật khẩu cần ít nhất 4 ký tự.");
    const nu = SR.clone(u); nu.pw = await hashPw(np); delete nu.password; await putUser(nu);
    st.push(env.DB.prepare("DELETE FROM sessions WHERE uid=?").bind(u.id));
  } else if (act === "setLocked") {
    if (!isAdmin) throw denied(); const u = D.users[body.id]; if (!u) throw E(404, "not-found", "Không có người dùng.");
    if (u.role === "admin" && body.locked) throw E(400, "invalid-argument", "Không khóa tài khoản quản trị.");
    const nu = SR.clone(u); nu.locked = !!body.locked; await putUser(nu); if (nu.locked) st.push(env.DB.prepare("DELETE FROM sessions WHERE uid=?").bind(u.id));
  } else if (act === "delete") {
    if (!isAdmin) throw denied(); const u = D.users[body.id]; if (!u) return { ok: true };
    if (u.role === "admin") throw E(400, "invalid-argument", "Không xóa tài khoản quản trị.");
    st.push(upsert(env, "users", u.id, u.id, null, null, t)); delete D.users[u.id];
    Object.entries(D.classes).forEach(([cid, c]) => { ["studentIds", "teacherIds"].forEach(k => { if (c[k] && c[k].includes(u.id)) { c[k] = c[k].filter(x => x !== u.id); touched.add(cid); } }); });
    st.push(env.DB.prepare("DELETE FROM sessions WHERE uid=?").bind(u.id));
  } else if (act === "importCSV") {
    if (!isAdmin) throw denied();
    const lines = String(body.text || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 2000); const created = [], errors = [];
    for (let i = 0; i < lines.length; i++) { const o = SR.parseCSVLine(lines[i], i); if (!o) continue;
      const e = R.validUser(o, true); const bad = o.classIds.filter(c => !D.classes[c]); if (bad.length) e.push("Lớp không tồn tại: " + bad.join(", ") + ".");
      if (e.length) { errors.push({ line: i + 1, text: lines[i], msg: e.join(" ") }); continue; }
      const u = await mk(o); await putUser(u); link(u); created.push(R.userView(u)); }
    out = { created, errors };
  } else throw E(400, "invalid-argument", "action không hợp lệ.");
  flushClasses();
  const v = t + "-" + randHex(3); st.push(bumpMeta(env, "rev", v), bumpMeta(env, "epoch", String(t)));
  await env.DB.batch(st); D.rev = v; DIR = null;
  return Object.assign({ ok: true, now: t }, out);
}

/* ---------- khởi tạo lần đầu (chỉ khi chưa có người dùng) ---------- */
async function isSeeded(env) { return !!(await env.DB.prepare("SELECT 1 AS x FROM docs WHERE collection='users' AND data IS NOT NULL LIMIT 1").first()); }
async function adminSeed(env, body) {
  if (await isSeeded(env)) throw E(409, "already-seeded", "Dữ liệu đã được khởi tạo trước đó — không chạy lại được.");
  const ap = String(body.adminPassword || ""); if (ap.length < 6) throw E(400, "invalid-argument", "Mật khẩu quản trị cần ít nhất 6 ký tự.");
  const t = tick(), D = { users: {}, classes: {} }, R = rulesFor(D), st = [];
  const admin = { id: "admin", code: "admin", name: "Quản trị viên", role: "admin", mode: "adult", createdAt: t, pw: await hashPw(ap) };
  D.users.admin = admin;
  for (const c of Array.isArray(body.classes) ? body.classes.slice(0, 500) : []) if (c && c.id && typeof c.id === "string") D.classes[c.id] = SR.clone(c);
  for (const u of Array.isArray(body.users) ? body.users.slice(0, 3000) : []) {
    if (!u || !u.id || u.id === "admin" || !SR.ROLES.includes(u.role)) continue;
    const nu = SR.clone(u); nu.pw = await hashPw(String(u.password || randHex(4))); delete nu.password; D.users[nu.id] = nu;
  }
  for (const [id, u] of Object.entries(D.users)) { const [ow, cl] = derive(R, D, "users", id, u); st.push(upsert(env, "users", id, ow, cl, u, t)); }
  for (const [id, c] of Object.entries(D.classes)) st.push(upsert(env, "classes", id, null, id, c, t));
  for (const x of Array.isArray(body.docs) ? body.docs.slice(0, 2000) : []) {
    if (!x || !SR.COLS.includes(x.c) || x.c === "users" || x.c === "classes" || typeof x.i !== "string" || !x.d) continue;
    const [ow, cl] = derive(R, D, x.c, x.i, x.d); st.push(upsert(env, x.c, x.i, ow, cl, x.d, t));
  }
  st.push(bumpMeta(env, "rev", t + "-seed"), bumpMeta(env, "epoch", String(t)));
  for (const p of chunk(st, 400)) await env.DB.batch(p);
  DIR = null;
  return { ok: true, users: Object.keys(D.users).length, classes: Object.keys(D.classes).length };
}

/* ---------- lưu trữ cuối năm học ---------- */
async function adminArchive(env, A, body) {
  if (A.me.role !== "admin") throw E(403, "permission-denied", "Chỉ quản trị viên xuất/dọn dữ liệu năm học.");
  const act = body.action;
  if (act === "restore") {
    let docs; try { docs = SR.archiveDocs(body.file); } catch (e) { throw E(400, "invalid-argument", e.message || "File lưu trữ không hợp lệ."); }
    const t = tick(), R = rulesFor(A.D), st = [];
    for (const x of docs) { const [ow, cl] = derive(R, A.D, x.c, x.i, x.d);
      st.push(env.DB.prepare("INSERT INTO docs(collection,id,owner,class_id,data,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(collection,id) DO UPDATE SET owner=excluded.owner, class_id=excluded.class_id, data=excluded.data, updated_at=excluded.updated_at WHERE docs.data IS NULL").bind(x.c, x.i, ow, cl, JSON.stringify(x.d), t)); }
    st.push(bumpMeta(env, "epoch", String(t)));
    let n = 0; for (const p of chunk(st, 400)) { const rs = await env.DB.batch(p); rs.forEach(r => { n += (r.meta && r.meta.changes) || 0; }); }
    return { ok: true, restored: n - 1 < 0 ? 0 : n - 1 };
  }
  const before = +body.before; if (!before || before > Date.now() + 864e5) throw E(400, "invalid-argument", "Mốc “trước ngày” không hợp lệ.");
  const r = await env.DB.prepare("SELECT collection,id,data,updated_at FROM docs WHERE data IS NOT NULL").all();
  const docs = (r.results || []).map(x => ({ c: x.collection, i: x.id, d: parse(x.data), u: x.updated_at }));
  const B = SR.buildArchive(docs, { before, year: body.year });
  if (act === "export") return { ok: true, file: B.file, deletes: B.deletes.length };
  if (act !== "purge") throw E(400, "invalid-argument", "action phải là export, purge hoặc restore.");
  if (body.confirm !== "XOA") throw E(400, "confirm-required", "Cần xác nhận (confirm: \"XOA\") trước khi dọn dữ liệu.");
  const t = tick(), R = rulesFor(A.D), st = [];
  st.push(env.DB.prepare("DELETE FROM docs WHERE collection IN (" + SR.DETAIL_COLS.map(() => "?").join(",") + ") AND updated_at < ?").bind(...SR.DETAIL_COLS, before));
  st.push(env.DB.prepare("DELETE FROM docs WHERE data IS NULL AND updated_at < ?").bind(before));
  for (const x of B.puts) { const [ow, cl] = derive(R, A.D, x.c, x.i, x.d); st.push(upsert(env, x.c, x.i, ow, cl, x.d, t)); }
  st.push(bumpMeta(env, "epoch", String(t)));
  const rs = [];
  for (const p of chunk(st, 400)) rs.push(...await env.DB.batch(p));
  return { ok: true, deleted: (rs[0] && rs[0].meta && rs[0].meta.changes) || 0, archiveId: B.puts[B.puts.length - 1].i, file: B.file };
}

/* ---------- định tuyến ---------- */
async function handle(req, env) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/?/, "").replace(/\/+$/, "");
  const method = req.method.toUpperCase();
  /* CORS: chỉ cùng nguồn. Request từ trang khác (có Origin khác) bị từ chối; không trả Access-Control-Allow-Origin */
  const origin = req.headers.get("origin");
  if (origin && origin !== url.origin) return errJson(403, "cross-origin", "Không chấp nhận yêu cầu từ trang khác.");
  if (method === "OPTIONS") return new Response(null, { status: 204 });
  if (!env || !env.DB) {
    if (path === "config") return json({ backend: "local", reason: "Chưa gắn cơ sở dữ liệu D1 (binding DB)." });
    return errJson(503, "no-db", "Máy chủ chưa gắn cơ sở dữ liệu D1 (binding DB). Xem docs/DEPLOY-CLOUDFLARE.md.");
  }
  if (path === "config" && method === "GET") {
    const o = { backend: env.BACKEND === "local" ? "local" : "cloud", version: VERSION, api: "/api" };
    if (url.searchParams.get("seeded")) o.seeded = await isSeeded(env);
    return json(o);
  }
  if (path === "login" && method === "POST") {
    const b = await readBody(req, 16 * 1024);
    const code = SR.normCode(b.code), pass = String(b.password == null ? "" : b.password);
    if (!code || !pass) throw E(400, "invalid-argument", "Hãy nhập mã đăng nhập và mật khẩu.");
    let u = parse((await env.DB.prepare("SELECT data FROM docs WHERE collection='users' AND id=? AND data IS NOT NULL").bind(code).first() || {}).data);
    if (!u || SR.normCode(u.code || u.id) !== code) { const m = await env.DB.prepare("SELECT v FROM meta WHERE k='rev'").first(); const D = await loadDir(env, (m && m.v) || "0"); u = Object.values(D.users).find(x => x && SR.normCode(x.code || x.id) === code) || null; }
    if (!(await checkPw(u, pass))) throw E(401, "bad-credentials", "Sai mã đăng nhập hoặc mật khẩu.");
    if (u.locked) throw E(403, "user-locked", "Tài khoản đã bị khóa.");
    const tok = randHex(24), now = Date.now();
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now),
      env.DB.prepare("INSERT INTO sessions(token,uid,created_at,expires_at) VALUES(?,?,?,?)").bind(await sha256hex(tok), u.id, now, now + SESSION_DAYS * 864e5)
    ]);
    const m = await env.DB.prepare("SELECT v FROM meta WHERE k='rev'").first(); const D = await loadDir(env, (m && m.v) || "0");
    return json({ token: tok, user: rulesFor(D).userView(D.users[u.id] || u) });
  }
  if (path === "admin/seed" && method === "POST") return json(await adminSeed(env, await readBody(req, MAX_BODY_ADMIN)));

  const A = await auth(req, env);
  if (path === "logout" && method === "POST") { await env.DB.prepare("DELETE FROM sessions WHERE token=?").bind(A.th).run(); return json({ ok: true }); }
  if (path === "password" && method === "POST") {
    const b = await readBody(req, 16 * 1024); const np = String(b.password || "");
    if (np.length < 4) throw E(400, "invalid-argument", "Mật khẩu cần ít nhất 4 ký tự.");
    const nu = SR.clone(A.me); nu.pw = await hashPw(np); delete nu.password; const t = tick(); const [ow, cl] = derive(rulesFor(A.D), A.D, "users", nu.id, nu);
    await env.DB.batch([upsert(env, "users", nu.id, ow, cl, nu, t), bumpMeta(env, "rev", t + "-" + randHex(3))]); DIR = null;
    return json({ ok: true });
  }
  if (path === "sync" && method === "GET") return json(await doSync(env, A, url));
  if ((path === "write" || path === "batch") && method === "POST") { const b = await readBody(req, MAX_BODY); return json(await doWrite(env, A, b.ops)); }
  if (path.startsWith("doc/") && method === "GET") {
    const [, col, ...rest] = path.split("/"); const id = decodeURIComponent(rest.join("/")); checkColId(col, id);
    const extra = { map: new Map(), subs: [] }; const R = rulesFor(A.D, extra);
    let d = col === "users" ? A.D.users[id] : col === "classes" ? A.D.classes[id] : parse((await env.DB.prepare("SELECT data FROM docs WHERE collection=? AND id=?").bind(col, id).first() || {}).data);
    if (col === "quizKeys" && d) { const st = [env.DB.prepare("SELECT collection,id,data FROM docs WHERE collection='quizzes' AND id=?").bind(id), env.DB.prepare("SELECT collection,id,data FROM docs WHERE owner=? AND collection='submissions' AND data IS NOT NULL").bind(A.me.id)];
      for (const r of await env.DB.batch(st)) for (const x of r.results || []) remember(extra, x.collection, x.id, parse(x.data)); }
    if (!d || !R.canRead(A.me, col, id, d)) return json({ doc: null });
    return json({ doc: R.stripDoc(A.me, col, SR.clone(d)) });
  }
  if (path.startsWith("list/") && method === "GET") {
    const col = path.slice(5); checkColId(col, "x");
    const extra = { map: new Map(), subs: [] }; const R = rulesFor(A.D, extra);
    let rows;
    if (col === "users" || col === "classes") rows = Object.entries(col === "users" ? A.D.users : A.D.classes).map(([id, data]) => ({ collection: col, id, data, updated_at: 0 }));
    else { const w = ["collection=?", "data IS NOT NULL"], a = [col];
      if (url.searchParams.get("owner")) { w.push("owner=?"); a.push(url.searchParams.get("owner")); }
      if (url.searchParams.get("class_id")) { w.push("class_id=?"); a.push(url.searchParams.get("class_id")); }
      if (url.searchParams.get("since")) { w.push("updated_at>?"); a.push(+url.searchParams.get("since") || 0); }
      rows = (await env.DB.prepare("SELECT collection,id,data,updated_at FROM docs WHERE " + w.join(" AND ") + " LIMIT 5000").bind(...a).all()).results || [];
      if (col === "quizKeys" || col === "quizzes") { for (const x of rows) remember(extra, x.collection, x.id, parse(x.data));
        if (col === "quizKeys") { const st = [env.DB.prepare("SELECT collection,id,data FROM docs WHERE collection='quizzes' AND data IS NOT NULL"), env.DB.prepare("SELECT collection,id,data FROM docs WHERE owner=? AND collection='submissions' AND data IS NOT NULL").bind(A.me.id)];
          for (const r of await env.DB.batch(st)) for (const x of r.results || []) remember(extra, x.collection, x.id, parse(x.data)); } } }
    return json({ docs: rowsOut(R, A.me, rows) });
  }
  if (path === "quiz/submit" && method === "POST") return json(await quizSubmit(env, A, await readBody(req, MAX_BODY)));
  if (path === "quiz/remove" && method === "POST") return json(await quizRemove(env, A, await readBody(req, 16 * 1024)));
  if (path === "admin/users" && method === "POST") return json(await adminUsers(env, A, await readBody(req, MAX_BODY)));
  if (path === "admin/archive" && method === "POST") return json(await adminArchive(env, A, await readBody(req, MAX_BODY_ADMIN)));
  return errJson(404, "not-found", "Không có đường dẫn API này.");
}

export async function onRequest(context) {
  try { return await handle(context.request, context.env); }
  catch (e) {
    if (e instanceof HttpErr) return errJson(e.status, e.code, e.message);
    console.error(e);
    return errJson(500, "internal", "Lỗi máy chủ: " + String((e && e.message) || e).slice(0, 300));
  }
}
