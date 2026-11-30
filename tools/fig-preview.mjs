#!/usr/bin/env node
/* tools/fig-preview.mjs — dựng MỌI hình `fig` trong một file JSON (gói bài, sổ tay, đề đầu vào, hoặc một fig/mảng fig)
   ra từng file .svg + một trang preview.html để người soạn tự mở xem (sáng/tối, kèm lỗi cấu trúc và lỗi khớp hình).
   Không phụ thuộc gì ngoài node; dùng đúng bộ dựng của trang (js/61-fig.js).

   Dùng:   node tools/fig-preview.mjs <file.json> <thư-mục-ra> [--strict]
   Ví dụ:  node tools/fig-preview.mjs scratchpad/v7/handbook/geo7.json /tmp/xem-geo7
           → /tmp/xem-geo7/preview.html, /tmp/xem-geo7/001-….svg …
   Mã thoát: 0 = mọi hình dựng được; 1 = có hình lỗi cấu trúc (hoặc lỗi khớp hình khi --strict); 2 = sai cách gọi / JSON hỏng. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const F = require(path.join(HERE, '..', 'js', '61-fig.js'));

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const pos = args.filter(a => !a.startsWith('--'));
if (pos.length < 2) {
  console.error('Dùng: node tools/fig-preview.mjs <file.json> <thư-mục-ra> [--strict]');
  process.exit(2);
}
const [file, outDir] = pos;
let data;
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); }
catch (e) { console.error('Không đọc được JSON ' + file + ': ' + e.message); process.exit(2); }

/* gom fig: một fig đơn ({alt,…} có points/axes/biểu đồ), mảng fig, hoặc tìm khoá "fig" ở mọi độ sâu */
let items;
const looksFig = o => o && typeof o === 'object' && !Array.isArray(o) && ('alt' in o) && (o.points || o.axes || o.bars || o.pie || o.line);
if (looksFig(data)) items = [{ path: '(gốc)', fig: data, ctx: {} }];
else if (Array.isArray(data) && data.length && data.every(looksFig)) items = data.map((f, i) => ({ path: '[' + i + ']', fig: f, ctx: {} }));
else items = F.figCollect(data);

fs.mkdirSync(outDir, { recursive: true });
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'fig';
const warnOrig = console.warn; console.warn = () => {};
let nErr = 0, nGeo = 0, nWarn = 0;
const cards = items.map((it, i) => {
  const c = F.figCheck(it.fig), geo = c.errors.length ? [] : F.figGeomCheck(it.fig);
  const svg = c.errors.length ? '' : F.figSVG(it.fig, { standalone: true });
  const name = String(i + 1).padStart(3, '0') + '-' + slug(it.ctx.id || it.ctx.title || it.fig.alt) + '.svg';
  if (svg) fs.writeFileSync(path.join(outDir, name), '<?xml version="1.0" encoding="UTF-8"?>\n' + svg);
  const gErr = geo.filter(g => g.level === 'error'), gWarn = geo.filter(g => g.level !== 'error');
  nErr += c.errors.length ? 1 : 0; nGeo += gErr.length ? 1 : 0; nWarn += (c.warnings.length + gWarn.length) ? 1 : 0;
  const st = c.errors.length ? 'err' : gErr.length ? 'geo' : (c.warnings.length + gWarn.length) ? 'warn' : 'ok';
  const msgs = [...c.errors.map(x => ['LỖI', x]), ...gErr.map(x => ['KHỚP HÌNH', x.msg]), ...c.warnings.map(x => ['cảnh báo', x]), ...gWarn.map(x => ['cảnh báo', x.msg])];
  const line = (st === 'ok' ? '✓' : st === 'warn' ? '!' : '✗') + ' ' + (i + 1) + ' ' + it.path + (it.ctx.id ? ' (' + it.ctx.id + ')' : '');
  console.log(line); msgs.forEach(m => console.log('    ' + m[0] + ': ' + m[1]));
  return `<figure class="card ${st}" id="f${i + 1}"><div class="pic">${svg || '<p class="none">Không dựng được (xem lỗi)</p>'}</div>
<figcaption><b>#${i + 1}</b> <code>${esc(it.path)}</code>${it.ctx.id ? `<br><small>${esc(it.ctx.id)}</small>` : ''}${it.ctx.title ? `<br><small>${esc(it.ctx.title)}</small>` : ''}
<p class="alt"><b>alt:</b> ${esc(it.fig.alt || '(thiếu)')}</p>${msgs.length ? `<ul>${msgs.map(m => `<li class="${m[0] === 'cảnh báo' ? 'w' : 'e'}"><b>${m[0]}:</b> ${esc(m[1])}</li>`).join('')}</ul>` : ''}
${svg ? `<a href="${esc(name)}">${esc(name)}</a>` : ''}</figcaption></figure>`;
});
console.warn = warnOrig;
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Xem trước hình — ${esc(path.basename(file))}</title><meta name="color-scheme" content="light dark">
<style>
:root{--bg:#F3F5F9;--card:#fff;--ink:#16213A;--muted:#5B6880;--line:#DCE2EB;--err:#C2362B;--warn:#965900;--ok:#1D8348}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#0D1322;--card:#151D30;--ink:#E7ECF5;--muted:#9BA7BE;--line:#2A3550;--err:#FF8D80;--warn:#F2BE5C;--ok:#5CCB8C}}
:root[data-theme=dark]{--bg:#0D1322;--card:#151D30;--ink:#E7ECF5;--muted:#9BA7BE;--line:#2A3550;--err:#FF8D80;--warn:#F2BE5C;--ok:#5CCB8C}
body{margin:0;padding:16px;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,sans-serif}
h1{font-size:20px;margin:0 0 4px}.bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0 16px}
button{font:inherit;padding:6px 12px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.card{margin:0;background:var(--card);border:1px solid var(--line);border-left:5px solid var(--ok);border-radius:12px;padding:12px;overflow:hidden}
.card.err,.card.geo{border-left-color:var(--err)}.card.warn{border-left-color:var(--warn)}
.pic{display:flex;justify-content:center;padding:6px 0}.pic svg{width:100%;height:auto}
figcaption{font-size:13px;color:var(--muted)}figcaption code{font-size:12px;word-break:break-all}.alt{color:var(--ink)}
li.e{color:var(--err)}li.w{color:var(--warn)}.none{color:var(--err)}
:root[data-theme=dark] .fig{--fg-ink:#E7ECF5;--fg-muted:#9BA7BE;--fg-grid:#2A3550;--fg-bg:#151D30;--fg-brand:#8DB3F6;--fg-brand-soft:#1C2A46;--fg-warm:#F5B53A;--fg-warm-soft:#3A2C10;--fg-ok:#5CCB8C;--fg-ok-soft:#12301F;--fg-c0:#8DB3F6;--fg-c1:#F5B53A;--fg-c2:#5CCB8C;--fg-c3:#C4A0FF;--fg-c4:#43C4B1;--fg-c5:#FF8D80}
:root[data-theme=light] .fig{--fg-ink:#16213A;--fg-muted:#5B6880;--fg-grid:#DCE2EB;--fg-bg:#FFFFFF;--fg-brand:#1F4E9E;--fg-brand-soft:#E8EFFA;--fg-warm:#F2A516;--fg-warm-soft:#FFF3D6;--fg-ok:#1D8348;--fg-ok-soft:#E2F3E8;--fg-c0:#1F4E9E;--fg-c1:#F2A516;--fg-c2:#1D8348;--fg-c3:#7A3FC4;--fg-c4:#0F8273;--fg-c5:#C2362B}
.narrow .grid{grid-template-columns:minmax(0,328px)}
</style></head><body>
<h1>Xem trước hình: ${esc(path.basename(file))}</h1>
<p>${items.length} hình · <b style="color:var(--err)">${nErr} lỗi cấu trúc</b> · <b style="color:var(--err)">${nGeo} không khớp ràng buộc</b> · <b style="color:var(--warn)">${nWarn} có cảnh báo</b></p>
<div class="bar"><button onclick="document.documentElement.dataset.theme='light'">Sáng</button><button onclick="document.documentElement.dataset.theme='dark'">Tối</button>
<button onclick="document.body.classList.toggle('narrow')">Bề rộng điện thoại (360px)</button></div>
<div class="grid">${cards.join('\n')}</div></body></html>`;
fs.writeFileSync(path.join(outDir, 'preview.html'), html);
console.log('—'.repeat(40));
console.log(items.length + ' hình · ' + nErr + ' lỗi cấu trúc · ' + nGeo + ' không khớp · ' + nWarn + ' cảnh báo → ' + path.join(outDir, 'preview.html'));
process.exit(nErr || (strict && nGeo) ? 1 : 0);
