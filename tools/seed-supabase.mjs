#!/usr/bin/env node
/* tools/seed-supabase.mjs — đẩy dữ liệu mẫu (data/*.js) lên Supabase bằng SERVICE ROLE KEY.
   Chạy trên máy quản trị, Node ≥ 18, KHÔNG cần cài gói nào.

   Cách dùng:
     SUPABASE_URL=https://xxxx.supabase.co SERVICE_ROLE_KEY=eyJ... node tools/seed-supabase.mjs [tùy chọn]
   Tùy chọn:
     --dry-run            chỉ đọc data/*.js, in số lượng, KHÔNG gọi mạng
     --only=users,classes,lessons,resources   chỉ đẩy một số phần (mặc định: tất cả)
     --password=123456    dùng MỘT mật khẩu này cho mọi tài khoản mẫu (thay cho mật khẩu trong seed-users.js)
     --domain=trungtam.local   đuôi email giả (phải trùng CFG.AUTH_DOMAIN trong js/00-config.js)
   Lưu ý: Supabase yêu cầu mật khẩu ≥ 6 ký tự; mật khẩu ngắn hơn trong seed-users.js sẽ được thêm số "1" cho đủ 6
   (script in ra bảng mã → mật khẩu cuối cùng). Tài khoản đã có (theo email) được BỎ QUA, không đổi mật khẩu.
   Docs (lessons/resources/classes) được upsert (ghi đè theo khóa collection+id). */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const DRY = !!args["dry-run"];
const ONLY = args.only ? String(args.only).split(",").map(s => s.trim()) : ["users", "classes", "lessons", "resources"];
const DOMAIN = String(args.domain || process.env.AUTH_DOMAIN || "trungtam.local");
const URL_ = String(process.env.SUPABASE_URL || "").replace(/\/$/, "");
const KEY = String(process.env.SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "");

/* ---------- 1. đọc data/*.js (file gán window.XXX = ...) ---------- */
function loadData(file) {
  const src = readFileSync(join(ROOT, "data", file), "utf8");
  const ctx = { window: {} };
  vm.runInNewContext(src, ctx, { filename: file });
  return ctx.window;
}
const normCode = t => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/\s+/g, "");
const emailOf = code => normCode(code) + "@" + DOMAIN;
const fixPass = p => { p = args.password ? String(args.password) : String(p ?? ""); while (p.length < 6) p += "1"; return p; };

const users = loadData("seed-users.js");
const SEED_USERS = users.SEED_USERS || [], SEED_CLASSES = users.SEED_CLASSES || [];
const SEED_LESSONS = (loadData("lessons-math.js").SEED_LESSONS_MATH || []).concat(loadData("lessons-tin.js").SEED_LESSONS_TIN || []) /* v3: + bài Tin SGK */
  .concat((()=>{try{return loadData("lessons-kn.js").SEED_LESSONS_KN||[]}catch(e){return []}})()); /* v5: + bài Tin kỹ năng (x-kn-…) */
const SEED_RESOURCES = loadData("resources.js").SEED_RESOURCES || [];

console.log("Dữ liệu mẫu đọc được:");
console.log(`  người dùng : ${SEED_USERS.length}  (${["admin","principal","teacher","student","parent"].map(r => r + " " + SEED_USERS.filter(u => u.role === r).length).join(", ")})`);
console.log(`  lớp        : ${SEED_CLASSES.length}`);
console.log(`  bài học    : ${SEED_LESSONS.length}  (${(JSON.stringify(SEED_LESSONS).length / 1024 / 1024).toFixed(2)} MB JSON)`);
console.log(`  tài nguyên : ${SEED_RESOURCES.length}`);
console.log(`  email giả  : <mã>@${DOMAIN}   · phần đẩy: ${ONLY.join(", ")}`);
const short = SEED_USERS.filter(u => String(u.password || "").length < 6);
if (short.length && !args.password) console.log(`  ⚠ ${short.length} tài khoản có mật khẩu < 6 ký tự → sẽ thêm "1" cho đủ (vd. ${short[0].code}: ${short[0].password} → ${fixPass(short[0].password)})`);

if (DRY) { console.log("\n--dry-run: không gọi mạng. Xong."); process.exit(0); }
if (!URL_ || !KEY) { console.error("\nThiếu biến môi trường SUPABASE_URL hoặc SERVICE_ROLE_KEY."); process.exit(1); }

/* ---------- 2. gọi REST / Auth admin API ---------- */
const H = { "apikey": KEY, "Authorization": "Bearer " + KEY, "Content-Type": "application/json" };
async function api(path, opt = {}) {
  const res = await fetch(URL_ + path, { ...opt, headers: { ...H, ...(opt.headers || {}) } });
  const text = await res.text();
  let body; try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (!res.ok) throw new Error(`${opt.method || "GET"} ${path} → HTTP ${res.status}: ${typeof body === "string" ? body : JSON.stringify(body)}`);
  return body;
}
async function listAuthUsers() {           // GET /auth/v1/admin/users?page=&per_page=
  const out = [];
  for (let page = 1; ; page++) {
    const r = await api(`/auth/v1/admin/users?page=${page}&per_page=1000`);
    const arr = Array.isArray(r) ? r : (r.users || []);
    out.push(...arr); if (arr.length < 1000) break;
  }
  return out;
}
async function upsertDocs(rows) {          // POST /rest/v1/docs  (merge-duplicates = upsert theo PK)
  for (let i = 0; i < rows.length; i += 50) {
    await api("/rest/v1/docs", { method: "POST", body: JSON.stringify(rows.slice(i, i + 50)),
      headers: { "Prefer": "resolution=merge-duplicates,return=minimal" } });
  }
}

const summary = { usersCreated: [], usersSkipped: [], profilesUpserted: 0, classes: 0, lessons: 0, resources: 0, errors: [] };
const idByCode = new Map();                // code → uuid

try {
  /* ---- người dùng ---- */
  const existing = await listAuthUsers();
  existing.forEach(u => { if (u.email && u.email.endsWith("@" + DOMAIN)) idByCode.set(u.email.split("@")[0], u.id); });
  if (ONLY.includes("users")) {
    // tạo học sinh/giáo viên/admin trước, phụ huynh sau (để có uuid của con)
    const order = SEED_USERS.slice().sort((a, b) => (a.role === "parent") - (b.role === "parent"));
    for (const u of order) {
      const code = normCode(u.code || u.id);
      if (idByCode.has(code)) { summary.usersSkipped.push(code); continue; }
      const meta = { code, name: u.name, role: u.role, class_ids: u.classIds || [],
        child_ids: (u.childIds || []).map(c => idByCode.get(normCode(c))).filter(Boolean),
        birth_year: u.birthYear ?? null, mode: u.mode === "adult" || u.mode === "kid" ? u.mode : (u.role === "student" ? "kid" : "adult"), math_grade: u.mathGrade ?? null, program: u.program ?? null };
      try {
        const r = await api("/auth/v1/admin/users", { method: "POST",
          body: JSON.stringify({ email: emailOf(code), password: fixPass(u.password), email_confirm: true, user_metadata: meta }) });
        idByCode.set(code, r.id); summary.usersCreated.push(`${code} → ${fixPass(u.password)}`);
      } catch (e) { summary.errors.push(`user ${code}: ${e.message}`); }
    }
    // upsert profiles (đảm bảo class_ids/child_ids đúng kể cả khi trigger chưa chạy)
    const rows = SEED_USERS.map(u => { const code = normCode(u.code || u.id); const id = idByCode.get(code); if (!id) return null;
      return { id, code, name: u.name, role: u.role, class_ids: u.classIds || [],
        child_ids: (u.childIds || []).map(c => idByCode.get(normCode(c))).filter(Boolean),
        birth_year: u.birthYear ?? null, mode: u.mode === "adult" || u.mode === "kid" ? u.mode : (u.role === "student" ? "kid" : "adult"), math_grade: u.mathGrade ?? null, program: u.program ?? null }; }).filter(Boolean);
    if (rows.length) { await api("/rest/v1/profiles", { method: "POST", body: JSON.stringify(rows), headers: { "Prefer": "resolution=merge-duplicates,return=minimal" } }); summary.profilesUpserted = rows.length; }
  }
  const nowIso = new Date().toISOString();
  /* ---- lớp (studentIds/teacherIds: mã → uuid) ---- */
  if (ONLY.includes("classes")) {
    const rows = SEED_CLASSES.map(c => { const d = { ...c }; delete d.id;
      d.teacherIds = (c.teacherIds || []).map(x => idByCode.get(normCode(x)) || x);
      d.studentIds = (c.studentIds || []).map(x => idByCode.get(normCode(x)) || x);
      return { collection: "classes", id: c.id, data: d, updated_at: nowIso }; });
    await upsertDocs(rows); summary.classes = rows.length;
  }
  /* ---- bài học ---- */
  if (ONLY.includes("lessons")) {
    const rows = SEED_LESSONS.filter(l => l && l.id).map(l => ({ collection: "lessons", id: l.id, data: { ...l, enabled: true, seed: true }, updated_at: nowIso }));
    await upsertDocs(rows); summary.lessons = rows.length;
  }
  /* ---- v8: bài học + đề mẫu của giáo viên (data/seed-v8.js): owner mã → uuid; đề tách quizzes (không đáp án) + quizKeys ---- */
  if (ONLY.includes("lessons")) {
    let S8 = {}; try { S8 = loadData("seed-v8.js").SEED_V8 || {}; } catch (e) {}
    const T0 = Date.now(), D = 864e5, own = c => idByCode.get(normCode(c)) || c, rows = [];
    (S8.lessons || []).forEach(l => rows.push({ collection: "lessons", id: l.id, data: { ...l, owner: own(l.owner), createdAt: T0, updatedAt: T0 }, updated_at: nowIso }));
    (S8.quizzes || []).forEach(q => { const full = { ...q, owner: own(q.owner), openAt: T0 - D, closeAt: T0 + 30 * D, createdAt: T0, updatedAt: T0 };
      const pub = JSON.parse(JSON.stringify(full)), key = { quizId: q.id, owner: full.owner, classIds: full.classIds, answers: [] };
      pub.questions = full.questions.map(x => { const o = {}, k = {};
        ["id","type","text","opts","items","unit","points","lv","ch","src","fig"].forEach(f => { if (x[f] != null) o[f] = x[f]; });
        ["a","answers","tol","why","solution","checklist"].forEach(f => { if (x[f] != null) k[f] = x[f]; });
        if (x.type === "tf") { o.items = x.items.map(it => ({ s: it.s })); k.items = x.items.map(it => ({ a: !!it.a, why: it.why || "" })); }
        key.answers.push(k); return o; });
      delete pub.id; rows.push({ collection: "quizzes", id: q.id, data: pub, updated_at: nowIso }, { collection: "quizKeys", id: q.id, data: key, updated_at: nowIso }); });
    if (rows.length) { await upsertDocs(rows); summary.lessons += (S8.lessons || []).length; }
  }
  /* ---- tài nguyên ---- */
  if (ONLY.includes("resources")) {
    const rows = SEED_RESOURCES.filter(r => r && r.id).map(r => ({ collection: "resources", id: r.id, data: { ...r, seed: true }, updated_at: nowIso }));
    await upsertDocs(rows); summary.resources = rows.length;
  }
} catch (e) { summary.errors.push(e.message); }

/* ---------- 3. tóm tắt ---------- */
console.log("\nKẾT QUẢ");
console.log(`  tài khoản tạo mới : ${summary.usersCreated.length}${summary.usersCreated.length ? "\n     " + summary.usersCreated.join("\n     ") : ""}`);
console.log(`  tài khoản đã có   : ${summary.usersSkipped.length}${summary.usersSkipped.length ? " (" + summary.usersSkipped.join(", ") + ")" : ""}`);
console.log(`  profiles upsert   : ${summary.profilesUpserted}`);
console.log(`  lớp / bài học / tài nguyên : ${summary.classes} / ${summary.lessons} / ${summary.resources}`);
if (summary.errors.length) { console.log(`  LỖI (${summary.errors.length}):`); summary.errors.forEach(e => console.log("   - " + e)); process.exit(2); }
console.log("Xong.");
