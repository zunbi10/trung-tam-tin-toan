#!/usr/bin/env node
/* Máy chủ chạy thử cục bộ (Node 22, không cần npm, không cần Cloudflare):
     - phục vụ file tĩnh của dự án (như Cloudflare Pages);
     - /api/* → nạp CHÍNH file functions/api/[[path]].js, env.DB = shim D1 trên node:sqlite (prepare().bind().all()/first()/run()/raw(), batch(), exec()).
   Dùng:  node tools/dev-server.mjs [--port 8788] [--db tests/out/dev.sqlite | :memory:] [--host 127.0.0.1]
   In ra dòng "READY <port>" khi sẵn sàng. Mở http://127.0.0.1:<port>/ — trang tự hỏi /api/config và chuyển sang chế độ cloud.
   Chỉ dành cho phát triển/kiểm thử: có thêm /__dev/stats (đếm lượt đọc/ghi, dung lượng) và /__dev/reset. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const PORT = +opt("port", 8788), HOST = opt("host", "127.0.0.1"), DBFILE = opt("db", ":memory:");

/* ---------- shim D1 ---------- */
const STATS = { statements: 0, batches: 0, rowsRead: 0, rowsWritten: 0, docsWritten: 0, sessionsWritten: 0, metaWritten: 0, requests: 0, apiRequests: 0, byPath: {} };
function resetStats() { for (const k of Object.keys(STATS)) STATS[k] = k === "byPath" ? {} : 0; }
function tableOf(sql) { const m = sql.match(/^\s*(?:INSERT\s+(?:OR\s+\w+\s+)?INTO|UPDATE|DELETE\s+FROM)\s+(\w+)/i); return m ? m[1].toLowerCase() : null; }
function check(v) { if (v === undefined) throw new Error("D1_TYPE_ERROR: Type 'undefined' not supported for value 'undefined'"); if (typeof v === "boolean") return v ? 1 : 0; return v; }
class Stmt {
  constructor(d1, sql, params = []) { this.d1 = d1; this.sql = sql; this.params = params; }
  bind(...p) { return new Stmt(this.d1, this.sql, p.map(check)); }
  _exec(mode) {
    STATS.statements++;
    const st = this.d1.db.prepare(this.sql);
    const isRead = /^\s*(SELECT|WITH|PRAGMA)/i.test(this.sql);
    if (isRead) { const rows = st.all(...this.params); STATS.rowsRead += rows.length; return { results: rows, success: true, meta: { rows_read: rows.length, changes: 0 } }; }
    const r = st.run(...this.params); const n = Number(r.changes) || 0; const t = tableOf(this.sql);
    STATS.rowsWritten += n; if (t === "docs") STATS.docsWritten += n; else if (t === "sessions") STATS.sessionsWritten += n; else if (t === "meta") STATS.metaWritten += n;
    return { results: [], success: true, meta: { changes: n, last_row_id: Number(r.lastInsertRowid) || 0, rows_written: n } };
  }
  async all() { return this._exec(); }
  async run() { return this._exec(); }
  async first(col) { const r = this._exec(); const row = r.results[0]; if (!row) return null; return col ? row[col] : row; }
  async raw() { return this._exec().results.map(o => Object.values(o)); }
}
class D1Shim {
  constructor(file) { this.db = new DatabaseSync(file); this.db.exec("PRAGMA journal_mode=WAL;"); }
  prepare(sql) { return new Stmt(this, sql); }
  async batch(stmts) {
    STATS.batches++;
    this.db.exec("BEGIN");
    try { const out = stmts.map(s => s._exec()); this.db.exec("COMMIT"); return out; }
    catch (e) { this.db.exec("ROLLBACK"); throw e; }
  }
  async exec(sql) { this.db.exec(sql); return { count: 1 }; }
}
const DB = new D1Shim(DBFILE);
DB.db.exec(fs.readFileSync(path.join(ROOT, "migrations", "0001_init.sql"), "utf8"));
const fn = await import(pathToFileURL(path.join(ROOT, "functions", "api", "[[path]].js")).href);
const ENV = { DB, BACKEND: process.env.BACKEND || "cloud" };

function sizeStats() {
  const q = s => DB.db.prepare(s).all();
  const page = q("PRAGMA page_count")[0].page_count * q("PRAGMA page_size")[0].page_size;
  const byCol = q("SELECT collection, COUNT(*) AS n, SUM(LENGTH(data)) AS bytes FROM docs WHERE data IS NOT NULL GROUP BY collection ORDER BY bytes DESC");
  const byOwner = q("SELECT owner, COUNT(*) AS n, SUM(LENGTH(data)) AS bytes FROM docs WHERE data IS NOT NULL GROUP BY owner ORDER BY bytes DESC LIMIT 50");
  return { dbBytes: page, byCol, byOwner };
}

/* ---------- file tĩnh ---------- */
/* mô phỏng file _headers của Cloudflare Pages (chỉ khối "/*") */
const PAGES_HEADERS = {};
try { const t = fs.readFileSync(path.join(ROOT, "_headers"), "utf8").split(/\r?\n/); let on = false;
  for (const l of t) { if (/^\S/.test(l)) on = l.trim() === "/*"; else if (on && l.includes(":")) { const i = l.indexOf(":"); PAGES_HEADERS[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); } } } catch (e) {}
const MIME = { ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".mjs": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8" };
function serveStatic(req, res, u) {
  let p = decodeURIComponent(u.pathname); if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ""));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }); return res.end("Không tìm thấy"); }
  res.writeHead(200, Object.assign({ "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }, PAGES_HEADERS));
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(f).pipe(res);
}

const server = http.createServer(async (req, res) => {
  STATS.requests++;
  const u = new URL(req.url, "http://" + (req.headers.host || HOST + ":" + PORT));
  try {
    if (u.pathname === "/__dev/stats") { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify(Object.assign({}, STATS, u.searchParams.get("size") ? sizeStats() : {}))); }
    if (u.pathname === "/__dev/reset-stats") { resetStats(); res.writeHead(200, { "content-type": "application/json" }); return res.end("{}"); }
    if (u.pathname === "/__dev/sql" && req.method === "POST") { /* chỉ cho kiểm thử: chạy SQL thô */
      const body = await new Promise(r => { let b = ""; req.on("data", c => b += c); req.on("end", () => r(b)); });
      const o = JSON.parse(body); const rows = /^\s*select/i.test(o.sql) ? DB.db.prepare(o.sql).all(...(o.params || [])) : (DB.db.prepare(o.sql).run(...(o.params || [])), []);
      res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify({ rows }));
    }
    if (u.pathname === "/api" || u.pathname.startsWith("/api/")) {
      STATS.apiRequests++; const key = req.method + " " + u.pathname.split("/").slice(0, 3).join("/"); STATS.byPath[key] = (STATS.byPath[key] || 0) + 1;
      const chunks = []; for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const headers = new Headers(); for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
      const request = new Request(u.href, { method: req.method, headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : body });
      const r = await fn.onRequest({ request, env: ENV, params: { path: u.pathname.split("/").slice(2) } });
      const out = Buffer.from(await r.arrayBuffer());
      const h = {}; r.headers.forEach((v, k) => h[k] = v);
      res.writeHead(r.status, h); return res.end(out);
    }
    serveStatic(req, res, u);
  } catch (e) { console.error(e); res.writeHead(500, { "content-type": "text/plain; charset=utf-8" }); res.end(String(e)); }
});
server.listen(PORT, HOST, () => { console.log("READY " + server.address().port); });
