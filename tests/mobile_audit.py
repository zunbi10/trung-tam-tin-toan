#!/usr/bin/env python3
"""Kiểm thử giao diện di động (CHỈ ĐỌC + chụp ảnh) cho ứng dụng e-learning tĩnh.

Bản sao trong repo (tests/mobile_audit.py), chỉnh cho điều hướng nhóm chức năng v8 (nút .ngphone mở sheet "Chức năng").
Ví dụ dùng trong repo:  python3 tests/mobile_audit.py . --out tests/out/audit_after --vps 360 --themes light --depth 1 --budget 30
                        python3 tests/mobile_audit.py --summary tests/out/audit_after ; python3 tests/audit_stats.py tests/out/audit_before tests/out/audit_after
Chạy:  python3 mobile_audit.py SITE_DIR [--out DIR] [--roles admin,ht01,gv01,hs001,hs091,ph001,nl001]
                                [--vps 360,390,412,768] [--themes light,dark] [--depth 3] [--budget 140]
                                [--shots issues|all] [--only-extras] [--lessons-only]
  --only-extras   chỉ chạy các chuỗi bấm sâu (kiểm tra đầu vào, luyện tập/kiểm tra chương có đồng hồ, đề kỳ, sổ tay, giao bài...)
  --lessons-only  chỉ đi qua các bài học mẫu (bước giảng, trắc nghiệm, đúng/sai, điền số, tự luận, hình vẽ, gõ phím, Python, Excel ảo, Word ảo...)
  --summary OUT   in bảng tóm tắt lỗi theo loại từ OUT/results
Kết quả: OUT/results/<vaitro>-<khổ>-<theme>[-x|-l].json, ảnh OUT/shots/<vaitro>-<màn>-<khổ>[-dark].png
Tự mở máy chủ http.server tạm cho SITE_DIR; mọi request ngoài localhost bị chặn (KaTeX lấy từ bản cài sẵn nếu có).
Mỗi bản đo gồm: tràn ngang (+ phần tử gây tràn), vùng chạm <40px, chữ <12px (kể cả chữ trong SVG theo tỉ lệ thật), ô nhập <16px,
bảng (cuộn có/không dấu hiệu, cột bị cắt), svg/pre/ảnh tràn, hộp thoại cao hơn màn hình, thanh dưới (số mục, nhãn bị cắt), nút bị phần tử cố định che.
Lưu ý: 'underBar' và 'covered' là phép đo gần đúng, phải xem ảnh '-cuoi' (cuộn xuống cuối) trước khi coi là lỗi.
Việc không đo được bằng script: bàn phím ảo thật của điện thoại, Python (Skulpt) khi không có mạng, chấm điểm sau khi giáo viên nhận bài nộp.
"""
import argparse, json, os, re, socket, subprocess, sys, time, hashlib, glob, unicodedata
from collections import defaultdict

ACCOUNTS = {
    "admin": ("admin", "admin123"), "ht01": ("ht01", "ht123"), "gv01": ("gv01", "gv123"),
    "hs001": ("hs001", "hs123"), "hs091": ("hs091", "hs123"), "ph001": ("ph001", "ph123"), "nl001": ("nl001", "nl123"),
}
VPS = {"360": (360, 740), "390": (390, 844), "412": (412, 915), "768": (768, 1024)}
SKIP_ACT = {"logout", "theme", "print", "speak", "peek", "doreset", "ad-reset-demo", "ad-user-delyes", "ad-class-delyes",
            "st-delyes", "ex-submit-yes", "pl-submit-yes", "ad-lock", "tg-csv", "st-exportall", "st-copy", "nav", "ptab", "prog",
            "home", "ct-submit", "ex-submit", "pl-submit", "st-exitpv", "voice"}
NAVLIKE = {"tc-sub", "tgrade", "tg-prog", "lb", "trk-filter", "hb-grade", "pv-mode", "st-list", "hq-cls", "subj", "ad-sub"}
LESSONS_STUDENT = ["x-toan6-diem-duong-thang-tia-2", "x-toan8-duong-trung-binh-3", "x-toan7-trung-truc-duong-cao-1", "x-toan6-tap-hop-1",
                   "x-tin8-cau-truc-dieu-khien-1", "x-kn-web-html-bang-1", "py1", "ty3", "ex1", "wd1", "sc2", "ppt1", "ct1", "wb1",
                   "exam1", "exami", "pc1"]
LESSONS_ADULT = ["pc1", "pc4", "wd1", "ex1", "ad2", "x-kn-nl-mua-sam-1"]
DIRECT_VIEWS_STUDENT = ["handbook", "placement", "ttable", "myfees", "inbox", "room", "games", "me"]

MEASURE_JS = r"""
(async () => {
const W = innerWidth, H = innerHeight, out = {};
const vis = e => { const r = e.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false;
  const cs = getComputedStyle(e); return !(cs.visibility === 'hidden' || cs.display === 'none'); };
const sel = e => { if (!e || !e.tagName) return '?'; let s = e.tagName.toLowerCase(); if (e.id) return s + '#' + e.id;
  const c = [...(e.classList || [])].slice(0, 2); if (c.length) s += '.' + c.join('.'); if (e.dataset && e.dataset.act) s += '[data-act=' + e.dataset.act + ']'; return s; };
const txt = e => ((e.getAttribute && (e.getAttribute('aria-label') || '')) || e.innerText || e.value || e.title || '').trim().replace(/\s+/g, ' ').slice(0, 30);
const hasClipAnc = (e, stopW) => { let p = e.parentElement; while (p && p !== document.body) { const cs = getComputedStyle(p);
  if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) { const r = p.getBoundingClientRect(); if (r.right <= W + 1 && r.left >= -1) return p; } p = p.parentElement; } return null; };
const grp = (arr, keyf, cap) => { const m = new Map(); arr.forEach(x => { const k = keyf(x); if (!m.has(k)) m.set(k, Object.assign({ n: 0 }, x)); m.get(k).n++; }); return [...m.values()].slice(0, cap); };
const MODAL = document.querySelector('dialog[open]'); const ROOT = MODAL || document.body; out.modal = !!MODAL;
const clipRect = e => { let r = e.getBoundingClientRect(), L = Math.max(0, r.left), T = Math.max(0, r.top), R = Math.min(W, r.right), B = Math.min(H, r.bottom); let p = e.parentElement;
  while (p && p !== document.body) { const cs = getComputedStyle(p); if (cs.position === 'fixed') break; if (!(cs.overflowX === 'visible' && cs.overflowY === 'visible')) { const q = p.getBoundingClientRect(); if (cs.overflowX !== 'visible') { L = Math.max(L, q.left); R = Math.min(R, q.right); } if (cs.overflowY !== 'visible') { T = Math.max(T, q.top); B = Math.min(B, q.bottom); } } p = p.parentElement; }
  return (R - L > 1 && B - T > 1) ? { l: L, t: T, r: R, b: B } : null; };
const all = [...ROOT.querySelectorAll('*')];
out.scrollW = document.documentElement.scrollWidth; out.W = W; out.H = H; out.scrollH = document.documentElement.scrollHeight;
out.overflowX = out.scrollW > W + 1;
// phần tử gây tràn
const over = [];
all.forEach(e => { if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return; if (!vis(e)) return; const r = e.getBoundingClientRect();
  if (r.right > W + 1 || r.left < -1) { if (hasClipAnc(e)) return; const p = e.parentElement; const pr = p && p.getBoundingClientRect();
    if (p && p !== document.body && pr.right > W + 1 && vis(p) && !hasClipAnc(p)) return; over.push({ sel: sel(e), w: Math.round(r.width), l: Math.round(r.left), r: Math.round(r.right), t: txt(e) }); } });
out.overflowEls = grp(over, x => x.sel, 8);
// vùng chạm
const IS = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[data-act],label[for]';
const tap = [];
[...ROOT.querySelectorAll(IS)].forEach(e => { if (!vis(e)) return; if (e.closest('.skip')) return; const cs = getComputedStyle(e);
  if (cs.display === 'inline' && !e.dataset.act && e.tagName !== 'INPUT') return;
  if (e.parentElement && e.parentElement.closest(IS) && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) return;
  if (/^(checkbox|radio)$/.test(e.type || '')) { const l = e.closest('label'); if (l) { const lr = l.getBoundingClientRect(); if (lr.width >= 40 && lr.height >= 40) return; } }
  const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 40) tap.push({ sel: sel(e), w: Math.round(r.width), h: Math.round(r.height), t: txt(e) }); });
out.tapSmall = grp(tap, x => x.sel + x.w + 'x' + x.h, 40); out.tapSmallCount = tap.length;
// chữ nhỏ
const small = []; const tw = document.createTreeWalker(ROOT, NodeFilter.SHOW_TEXT);
let n; while ((n = tw.nextNode())) { if (!n.nodeValue.trim()) continue; const p = n.parentElement; if (!p || /^(SCRIPT|STYLE)$/.test(p.tagName)) continue;
  if (p.closest('svg') && p.tagName.toLowerCase() !== 'text' && p.tagName.toLowerCase() !== 'tspan') continue;
  if (!vis(p) && !p.closest('svg')) continue; let fs = parseFloat(getComputedStyle(p).fontSize), kind = 'html';
  if (p.closest('svg')) { kind = 'svg'; const m = p.getScreenCTM && p.getScreenCTM(); if (m) fs = fs * Math.abs(m.a); }
  if (fs < 12) small.push({ sel: (kind === 'svg' ? 'svg ' : '') + sel(p), fs: Math.round(fs * 10) / 10, t: n.nodeValue.trim().slice(0, 24), kind }); }
out.smallText = grp(small, x => x.sel + x.fs, 20); out.smallTextCount = small.length;
// ô nhập
const inp = []; ROOT.querySelectorAll('input,select,textarea').forEach(e => { if (!vis(e)) return; if (/^(hidden|checkbox|radio|range|button|submit|color|file)$/.test(e.type)) return;
  const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 16) inp.push({ sel: sel(e), fs, t: (e.placeholder || e.name || e.id || '').slice(0, 20) }); });
out.inputSmall = grp(inp, x => x.sel + x.fs, 12);
// bảng
const tb = []; ROOT.querySelectorAll('table').forEach(t => { if (!vis(t)) return; const tr = t.getBoundingClientRect(); let sc = t.parentElement, scr = null;
  while (sc && sc !== document.body) { if (/(auto|scroll)/.test(getComputedStyle(sc).overflowX)) { scr = sc; break; } sc = sc.parentElement; }
  const par = t.parentElement.getBoundingClientRect();
  if (scr) { if (scr.scrollWidth > scr.clientWidth + 1) { const csr = getComputedStyle(scr); const neigh = (scr.parentElement.innerText || '').slice(0, 400);
      const hint = csr.backgroundImage !== 'none' || (csr.maskImage && csr.maskImage !== 'none') || /vuốt|cuộn|kéo|ngang/i.test(neigh) || getComputedStyle(scr, '::after').content !== 'none' || scr.dataset.hint != null;
      tb.push({ sel: sel(t), kind: hint ? 'scroll-ok' : 'scroll-nohint', w: Math.round(tr.width), cw: scr.clientWidth, host: sel(scr) }); } }
  else if (tr.width > W + 1 || tr.right > W + 1 || tr.width > par.width + 1) tb.push({ sel: sel(t), kind: 'overflow-noscroll', w: Math.round(tr.width), cw: Math.round(par.width), host: sel(t.parentElement) });
  // cột bị cắt chữ
  const cut = [...t.querySelectorAll('th,td')].filter(c => vis(c) && c.scrollWidth > c.clientWidth + 2 && /(hidden|clip)/.test(getComputedStyle(c).overflowX)); if (cut.length) tb.push({ sel: sel(t), kind: 'cell-cut', n: cut.length, t: txt(cut[0]) }); });
out.tables = tb;
// svg / pre / ảnh tràn
const sp = []; ROOT.querySelectorAll('svg,pre,img,canvas,iframe,textarea,.tex,.katex,.texd,code').forEach(e => { if (!vis(e)) return; if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return;
  if (e.tagName === 'svg' && e.closest('button,a,.ni,.i')) return; if (e.classList.contains('i')) return; const r = e.getBoundingClientRect(); const clip = hasClipAnc(e);
  let par = e.parentElement; const pw = par ? par.clientWidth : W;
  if (!clip && (r.right > W + 1 || r.left < -1)) sp.push({ sel: sel(e), kind: 'beyond-viewport', w: Math.round(r.width), r: Math.round(r.right) });
  else if (/^(PRE|CODE|TEXTAREA)$/.test(e.tagName) && e.scrollWidth > e.clientWidth + 1 && /visible/.test(getComputedStyle(e).overflowX) && e.tagName !== 'TEXTAREA' && getComputedStyle(e).whiteSpace.startsWith('pre')) sp.push({ sel: sel(e), kind: 'spill', w: e.scrollWidth, cw: e.clientWidth });
  else if (e.tagName === 'svg' && par && r.width > pw + 2 && !/(auto|scroll)/.test(getComputedStyle(par).overflowX)) sp.push({ sel: sel(e), kind: 'wider-than-parent', w: Math.round(r.width), cw: pw }); });
out.spill = grp(sp, x => x.sel + x.kind, 10);
// cắt chữ (ellipsis) và nhãn nav
const ell = []; all.forEach(e => { if (!vis(e)) return; const cs = getComputedStyle(e); if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && /(hidden|clip)/.test(cs.overflowX) && cs.display !== 'inline' && !e.closest('svg') && e.children.length < 4 && (e.innerText || '').trim()) ell.push({ sel: sel(e), t: txt(e), w: e.clientWidth, sw: e.scrollWidth, ellipsis: cs.textOverflow === 'ellipsis' }); });
out.cut = grp(ell, x => x.sel, 10);
// phần tử cố định
const fixed = []; all.forEach(e => { const cs = getComputedStyle(e); if ((cs.position === 'fixed' || cs.position === 'sticky') && vis(e)) { const r = e.getBoundingClientRect(); fixed.push({ sel: sel(e), pos: cs.position, t: Math.round(r.top), b: Math.round(r.bottom), l: Math.round(r.left), r: Math.round(r.right), h: Math.round(r.height), w: Math.round(r.width) }); } });
out.fixed = fixed;
// hộp thoại / popover / lớp phủ
const dlg = []; const cands = new Set(document.querySelectorAll('dialog[open],[role=dialog],[popover]:popover-open,.sheet,.modal,.dlg,.overlay'));
fixed.forEach(f => { if (f.pos === 'fixed' && f.h >= 0.3 * H && f.w >= 0.5 * W) { const el = [...all].find(x => sel(x) === f.sel && vis(x) && getComputedStyle(x).position === 'fixed'); if (el) cands.add(el); } });
cands.forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'absolute' && !e.matches('dialog,[popover]')) return;
  let scrolls = /(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight; const inner = [...e.querySelectorAll('*')].find(x => /(auto|scroll)/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight + 1); if (inner) scrolls = true;
  const closeBtn = [...e.querySelectorAll('button,[data-act]')].find(b => /đóng|hủy|huỷ|x$|quay lại|xong/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.innerText || '')));
  let closeIn = null; if (closeBtn) { const cr = closeBtn.getBoundingClientRect(); closeIn = cr.top >= 0 && cr.bottom <= H && cr.right <= W && cr.left >= 0; }
  const contentH = e.scrollHeight; dlg.push({ sel: sel(e), top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), contentH, taller: contentH > H + 1 || r.height > H + 1, scrolls, closeInView: closeIn, hasClose: !!closeBtn, offTop: r.top < -1, offBottom: r.bottom > H + 1 }); });
out.dialogs = dlg;
// hàng điều hướng dưới
const nw = document.querySelector('.navwrap'); if (nw && vis(nw)) { const cs = getComputedStyle(nw);
  if (cs.position === 'fixed') { const items = [...nw.querySelectorAll('.navi,.navmore,.ptabs button,.progsw button,button')].filter(vis);
    out.bottomNav = { n: items.length, h: Math.round(nw.getBoundingClientRect().height), labels: items.map(i => ({ t: txt(i), w: Math.round(i.getBoundingClientRect().width), h: Math.round(i.getBoundingClientRect().height),
      cut: [...i.querySelectorAll('.nl')].some(l => l.scrollWidth > l.clientWidth + 1) })) }; } }
// bị che bởi phần tử cố định (cuộn xuống cuối)
const sy = scrollY; scrollTo(0, 1e7); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); scrollTo(0, 1e7); await new Promise(r => setTimeout(r, 60)); const covered = []; const bars = fixed.filter(f => f.pos === 'fixed' && f.w >= 0.5 * W && f.h < 0.5 * H && f.h > 20);
const bar = bars.find(f => f.b >= H - 2 && f.t > H * 0.5); let underBar = 0;
if (bar) { let maxB = 0, who = ''; all.forEach(e => { if (!vis(e)) return; const cs = getComputedStyle(e); if (cs.position === 'fixed' || e.closest('.navwrap,.top,.sheet,.sheetback,[popover]')) return; const hasT = [...e.childNodes].some(c => c.nodeType === 3 && c.nodeValue.trim()); if (!hasT && !/^(IMG|svg|INPUT|BUTTON|TEXTAREA|SELECT|CANVAS)$/.test(e.tagName)) return; if (e.closest('svg') && e.tagName !== 'svg') return;
    const cr = clipRect(e); if (!cr) return; if (cr.b > maxB && cr.b < H + 5) { maxB = cr.b; who = sel(e); } }); if (MODAL) maxB = 0; underBar = Math.round(maxB - bar.t); if (underBar > 1) out.underBar = { px: underBar, who, bar: bar.sel }; }
if (!MODAL) [...document.querySelectorAll(IS)].forEach(e => { if (!vis(e)) return; const cr = clipRect(e); if (!cr) return; if (e.closest('.navwrap,.top,.sheet,[popover]')) return;
  const cx = (cr.l + cr.r) / 2, cy = (cr.t + cr.b) / 2; const hit = document.elementFromPoint(cx, cy);
  if (hit && !(e.contains(hit) || hit.contains(e))) { const fx = hit.closest('.navwrap,.top,.sheet,.pvbar,[class*=timer],[class*=clock],[style*=fixed]') || hit; if (getComputedStyle(fx).position === 'fixed' || getComputedStyle(hit).position === 'fixed') covered.push({ sel: sel(e), by: sel(fx), t: txt(e) }); } });
out.covered = grp(covered, x => x.sel + x.by, 8); scrollTo(0, sy);
out.title = (document.querySelector('h1') || {}).innerText || ''; out.title = out.title.trim().replace(/\s+/g, ' ').slice(0, 60);
return out; })()
"""

SEV_CATS = ["overflowX", "covered", "dialogs", "tables", "spill", "underBar", "clickFail"]


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def issues_of(m):
    """Trả về danh sách (loại, mô tả ngắn) từ một bản đo."""
    L = []
    if m.get("overflowX"): L.append(("overflowX", f"tràn ngang scrollW={m['scrollW']}>{m['W']}: " + "; ".join(f"{e['sel']} w{e['w']} r{e['r']}" for e in m["overflowEls"][:4])))
    if m.get("covered"): L.append(("covered", "; ".join(f"{c['sel']} '{c['t']}' bị {c['by']} che" for c in m["covered"][:3])))
    if m.get("underBar"): L.append(("underBar", f"nội dung cuối ({m['underBar']['who']}) lọt dưới {m['underBar']['bar']} {m['underBar']['px']}px"))
    for d in m.get("dialogs", []):
        if (d["taller"] and not d["scrolls"]) or d["offTop"] or (d["offBottom"] and not d["scrolls"]) or d["closeInView"] is False:
            if d["sel"].startswith(".sheet") and not d["taller"] and not d["offTop"]: continue
            L.append(("dialogs", f"{d['sel']} cao {d['contentH']}/{m['H']} cuộn={d['scrolls']} nút đóng trong tầm={d['closeInView']}"))
    for t in m.get("tables", []):
        if t["kind"] in ("overflow-noscroll", "scroll-nohint", "cell-cut"): L.append(("tables", f"{t['kind']} {t['sel']} w{t.get('w')}/{t.get('cw')} {t.get('t','')}"))
    for s in m.get("spill", []): L.append(("spill", f"{s['kind']} {s['sel']} w{s.get('w')} {s.get('cw','')}"))
    return L


class Run:
    def __init__(self, a, role, vp, theme, port, out):
        self.a, self.role, self.vp, self.theme, self.port, self.out = a, role, vp, theme, port, out
        self.screens = []; self.seen = set(); self.act_count = defaultdict(int); self.clicks = 0; self.names = defaultdict(int)
        self.errors = []; self.unvisited = []; self.shot_n = 0

    # ----- tiện ích
    def shot(self, name, full=False):
        suffix = f"-{self.vp}" + ("-dark" if self.theme == "dark" else "")
        name = unicodedata.normalize("NFD", name.replace("đ", "d").replace("Đ", "D")); name = "".join(ch for ch in name if not unicodedata.combining(ch))
        base = re.sub(r"[^a-zA-Z0-9_\-]+", "_", name)[:60]
        fn = f"{self.role}-{base}{suffix}.png"
        self.names[fn] += 1
        if self.names[fn] > 1: fn = fn[:-4] + f"~{self.names[fn]}.png"
        try: self.pg.screenshot(path=os.path.join(self.out, "shots", fn), full_page=full)
        except Exception as e: self.errors.append(f"shot {fn}: {e}"); return None
        return fn

    def measure(self, name, path, force_shot=False, extra=None):
        try: m = self.pg.evaluate(MEASURE_JS)
        except Exception as e: self.errors.append(f"measure {name}: {e}"); return None
        iss = issues_of(m)
        if extra: iss += extra
        sev = [i for i in iss if i[0] in SEV_CATS]
        img = None
        want = force_shot or (self.a.shots == "all") or bool(sev)
        if want and self.shot_n < self.a.max_shots: img = self.shot(name); self.shot_n += 1
        if any(i[0] in ("underBar", "covered") for i in iss) and self.shot_n < self.a.max_shots and not m.get("modal"):
            try:
                self.pg.evaluate("scrollTo(0,1e7)"); self.pg.wait_for_timeout(120); self.shot(name + "-cuoi"); self.shot_n += 1
                self.pg.evaluate("scrollTo(0,0)")
            except Exception: pass
        rec = {"role": self.role, "vp": self.vp, "theme": self.theme, "screen": name, "path": path, "title": m["title"], "img": img, "issues": iss, "m": m}
        self.screens.append(rec); return m

    def ev(self, js, arg=None):
        try: return self.pg.evaluate(js, arg) if arg is not None else self.pg.evaluate(js)
        except Exception as e: self.errors.append(f"eval {js[:40]}: {str(e)[:100]}"); return None

    def settle(self, ms=250): self.pg.wait_for_timeout(ms)

    # ----- đăng nhập
    def login(self):
        pg = self.pg
        pg.goto(f"http://127.0.0.1:{self.port}/index.html"); pg.wait_for_selector("#luser", timeout=15000); self.settle(400)
        # đổi giao diện bằng nút trong trang
        for _ in range(3):
            cur = self.ev("themeCur()")
            if cur == self.theme: break
            try: pg.click("button[data-act=theme]", timeout=2500)
            except Exception as e: self.errors.append("theme btn: " + str(e)[:80]); self.ev(f"themeSet('{self.theme}');render()"); break
            self.settle(150)
        self.measure("login", "login")
        u, p = ACCOUNTS[self.role]
        # lỗi đăng nhập (một lần) rồi đăng nhập thật
        pg.fill("#luser", u); pg.fill("#lpass", "sai-mat-khau"); pg.click("button[type=submit]"); self.settle(500)
        self.measure("login-loi", "login>error")
        pg.fill("#luser", u); pg.fill("#lpass", p); pg.click("button[type=submit]"); self.settle(900)
        pg.wait_for_selector("header.top", timeout=8000)

    # ----- điều hướng gốc
    def open_more(self):
        try:
            if self.pg.locator(".navmore").first.is_visible():
                self.pg.locator(".navmore").first.click(timeout=2500); self.settle(300); return True
            if self.pg.locator(".ngphone").first.is_visible():  # v8: sheet "Chức năng" của trang quản lý (js/96-navgroups.js)
                self.pg.locator(".ngphone").first.click(timeout=2500); self.settle(300); return True
        except Exception as e: self.errors.append("more: " + str(e)[:100])
        return False

    def close_modals(self):
        self.ev("document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}});document.querySelectorAll('[popover]:popover-open').forEach(d=>{try{d.hidePopover()}catch(e){}})")

    def goto_root(self, root):
        kind, ident = root
        self.close_modals()
        self.ev("S.navMore=false") if False else None
        if kind == "js":
            self.ev(ident); self.settle(250); return True
        sel_ = {"ptab": f'.navwrap [data-act="ptab"]', "prog": f'.navwrap [data-act="prog"][data-id="{ident}"]'}
        if kind == "ptab":
            cand = self.pg.locator(f'[data-act="ptab"]').filter(has_not=self.pg.locator("xx"))
            found = self.ev("(id)=>{const e=[...document.querySelectorAll('[data-act=ptab]')].find(x=>(x.dataset.id||x.dataset.to)===id&&x.offsetParent!==null);if(!e)return false;e.setAttribute('data-aud','1');return true}", ident)
            if found:
                try: self.pg.click('[data-aud="1"]', timeout=2500); self.ev("document.querySelectorAll('[data-aud]').forEach(e=>e.removeAttribute('data-aud'))"); self.settle(300); return True
                except Exception as e: self.errors.append(f"tab {ident}: {str(e)[:100]}")
            if self.pg.locator(".navmore").first.is_visible() and self.open_more():
                try: self.pg.click(f'#navsheet [data-to="ptab:{ident}"]', timeout=2500); self.settle(300); return True
                except Exception as e: self.errors.append(f"sheet tab {ident}: {str(e)[:100]}")
            self.ev(f"S.ptab='{ident}';go('parent')"); self.settle(250); return True
        if kind == "prog":
            try: self.pg.click(sel_["prog"], timeout=2500); self.settle(300); return True
            except Exception as e: self.errors.append(f"prog {ident}: {str(e)[:100]}"); self.ev(f"S.prog={json.dumps(None if ident=='home' else ident)};go('home')"); return True
        if kind == "sheet":  # mục trong sheet "Thêm"
            if self.open_more():
                try: self.pg.click(f'#navsheet [data-to="{ident}"]', timeout=2500); self.settle(300); return True
                except Exception as e: self.errors.append(f"sheet {ident}: {str(e)[:100]}")
            try: self.pg.click(f'.snav [data-to="{ident}"]', timeout=2000); self.settle(300); return True
            except Exception: pass
            self.ev({"me": "go('me')", "games": "go('games')", "skills": "S.prog='skills';go('home')"}[ident]); self.settle(250); return True
        return False

    # ----- ứng viên bấm
    def cands(self):
        js = r"""() => { const IS='[data-act],details>summary';const out=[];let i=0;
          document.querySelectorAll('[data-aud]').forEach(e=>e.removeAttribute('data-aud'));
          document.querySelectorAll('#app '+IS.split(',').join(',#app ')).forEach(e=>{ const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
            if(r.width<=0||r.height<=0||cs.visibility==='hidden')return; if(e.closest('.top,.navwrap,#navsheet,.sheet'))return; if(e.disabled)return;
            const act=e.dataset.act||(e.tagName==='SUMMARY'?'summary':''); const t=(e.getAttribute('aria-label')||e.innerText||'').trim().replace(/\s+/g,' ').replace(/\d+/g,'#').slice(0,24);
            e.setAttribute('data-aud',String(i));out.push({i:i++,act,t,id:e.dataset.to||e.dataset.id||'',tag:e.tagName,type:e.type||''}); }); return out; }"""
        return self.ev(js) or []

    def key_of(self, c):
        k = c["act"]
        if c["act"] in NAVLIKE or c["act"] in ("hq-stu",): k += "|" + (c["id"] if c["act"] in NAVLIKE else "")
        return k + "|" + c["t"]

    def want(self, c):
        a = c["act"]
        if a in SKIP_ACT or c["type"] in ("file",) or c["tag"] in ("INPUT", "SELECT", "TEXTAREA"): return False
        k = self.key_of(c)
        if k in self.seen: return False
        cap = 12 if a in NAVLIKE else (2 if a in ("open", "hq-stu", "tg-cell", "nt-open") else 3)
        if self.act_count[a] >= cap: return False
        return True

    def click_cand(self, c, path):
        pg = self.pg
        loc = pg.locator(f'[data-aud="{c["i"]}"]').first
        before = self.ev("location.href+'|'+S.view+'|'+(S.ptab||'')+'|'+(S.prog||'')")
        modal = self.ev("!!document.querySelector('dialog[open]')")
        try:
            loc.click(timeout=2500); ok = True
        except Exception as e:
            ok = False; msg = str(e)
            if modal: self.close_modals()
            m = re.search(r"<[^>]{0,120}>[^\n]{0,60}intercepts pointer events", msg)
            fail = f"bấm không được '{c['t']}' ({c['act']}): " + (m.group(0)[:200] if m else msg.split('\n')[0][:140])
            if not modal: self.measure(f"clickfail-{c['act']}", path + [self.key_of(c)], force_shot=True, extra=[("clickFail", fail)])
            try: loc.evaluate("e=>e.click()")
            except Exception: return False
        self.settle(280); return True

    def replay(self, root, path):
        self.goto_root(root)
        for k in path:
            self.ev("document.querySelectorAll('details.tch,details.dangs').forEach(d=>{d.open=true})"); self.settle(80)
            cs = self.cands(); c = next((x for x in cs if self.key_of(x) == k), None)
            if not c: return False
            self.click_cand(c, [])
        return True

    def explore(self, root, rname, path, depth):
        for _ in range(1):
            pass
        if self.clicks >= self.a.budget: return
        self.ev("document.querySelectorAll('details.tch,details.dangs').forEach(d=>{d.open=true})"); self.settle(120)
        cs = [c for c in self.cands() if self.want(c)]
        keys = []
        for c in cs:
            k = self.key_of(c)
            if k in self.seen or self.act_count[c["act"]] >= (12 if c["act"] in NAVLIKE else (2 if c["act"] in ("open", "hq-stu", "tg-cell", "nt-open") else 3)): continue
            self.seen.add(k); self.act_count[c["act"]] += 1; keys.append(k)
        for k in keys:
            if self.clicks >= self.a.budget: self.unvisited.append(f"{rname}: ngân sách bấm hết ({self.a.budget})"); return
            if path or True:
                if not self.replay(root, path): continue
            self.ev("document.querySelectorAll('details.tch,details.dangs').forEach(d=>{d.open=true})"); self.settle(80)
            c = next((x for x in self.cands() if self.key_of(x) == k), None)
            if not c: continue
            self.clicks += 1
            if not self.click_cand(c, path + [k]): continue
            tt = unicodedata.normalize('NFD', c['t'].lower().replace('đ','d')); tt = ''.join(ch for ch in tt if not unicodedata.combining(ch)); name = f"{rname}.{c['act']}" + (f"-{re.sub(r'[^a-z0-9]+','',tt)[:12]}" if c['t'] else '')
            self.ev("S.navMore=false")
            self.measure(name, path + [k])
            if depth > 1: self.explore(root, rname, path + [k], depth - 1)

    # ----- bài học
    def lesson_tour(self, ids):
        for lid in ids:
            ok = self.ev("(id)=>{const L=lesById(id);if(!L)return 0;openLesson(id);return L.steps.length}", lid)
            if not ok: self.unvisited.append(f"bài {lid}: không tồn tại"); continue
            self.settle(250)
            n = ok
            for stp in range(0, n + 2):
                self.ev("(i)=>{S.step=i;S.picked=null;render();window.scrollTo(0,0)}", stp); self.settle(220)
                st = self.ev("(i)=>{const L=lesById(S.les);return L.steps[i-1]?Object.keys(L.steps[i-1]).filter(k=>!['v','t','tip'].includes(k)).join(','):''}", stp) or ""
                nm = f"les-{lid}-b{stp}"
                self.measure(nm, [f"lesson {lid} step {stp}"], force_shot=(stp in (1, 2) or bool(st)) and self.a.shots == "all")
                # tương tác một lần
                acts = [("choice", "[data-act=choice]"), ("mq-ans", "[data-act=mq-ans]"), ("tf-pick", "[data-act=tf-pick]"), ("ans", "[data-act=ans]"), ("pl-ans", "[data-act=pl-ans]")]
                did = False
                for an, s_ in acts:
                    if self.pg.locator(s_).count() and an in ("choice", "mq-ans", "tf-pick", "ans"):
                        try: self.pg.locator(s_).first.click(timeout=2000); self.settle(200); did = True
                        except Exception as e: self.measure(nm + "-clickfail", [nm], True, [("clickFail", f"{s_}: {str(e).splitlines()[0][:120]}")])
                        break
                if self.pg.locator("#mnin").count():
                    try: self.pg.fill("#mnin", "12", timeout=1500); self.pg.click("[data-act=mn-check]", timeout=1500); self.settle(200); did = True
                    except Exception as e: self.errors.append("mn: " + str(e)[:80])
                if self.pg.locator("[data-act=es-hint]").count():
                    try: self.pg.click("[data-act=es-hint]", timeout=1500); self.settle(150); did = True
                    except Exception: pass
                if self.pg.locator("#ed").count():
                    try: self.pg.click("#ed", timeout=1500); self.pg.keyboard.type("print('xin chao')", delay=0); did = True
                    except Exception: pass
                if did: self.measure(nm + "-tt", [nm + " tương tác"])
        # hoàn trả
        self.ev("S.view=S.who.parent?'parent':'home';render()")

    def direct_views(self, views):
        for v in views:
            r = self.ev("(v)=>{try{go(v);return 1}catch(e){return 0}}", v); self.settle(300)
            if not r: self.unvisited.append(f"view {v}"); continue
            self.ev("document.querySelectorAll('details.tch,details.dangs').forEach(d=>{d.open=true})")
            self.measure(f"view-{v}", [f"go({v})"])
            if v == "room":
                self.ev("(()=>{const r=ROOM[0];go('roomplay',{roomSet:r.id,roomText:r.gen(),prac:{i:0,err:0}})})()"); self.settle(300)
                self.measure("view-roomplay", ["roomplay"])
            if v == "games":
                for gid in ("quiz", "matching"):
                    r2 = self.ev("(g)=>{try{initGame(g);go('gameplay');return 1}catch(e){return 0}}", gid); self.settle(300)
                    if r2: self.measure(f"view-game-{gid}", [f"game {gid}"])
        self.ev("S.view=S.who.parent?'parent':'home';render()")


    def seq(self, root, steps, tag):
        """Đi từ gốc, bấm lần lượt các bộ chọn (phần tử đầu tiên bật được), đo sau mỗi bước."""
        self.goto_root(root); self.ev("document.querySelectorAll('details.tch,details.dangs').forEach(d=>{d.open=true})"); self.settle(250)
        done = []
        for st in steps:
            loc = self.pg.locator(st).first
            try:
                if not loc.count(): self.unvisited.append(f"{tag}: không thấy {st}"); return
                loc.scroll_into_view_if_needed(timeout=2000); loc.click(timeout=2500)
            except Exception as e:
                self.measure(f"seq-{tag}-clickfail", done + [st], True, [("clickFail", f"{st}: {str(e).splitlines()[0][:140]}")]); return
            done.append(st); self.settle(350)
            self.measure(f"seq-{tag}-{len(done)}", list(done))
            if self.pg.locator("#app [data-act=as-mcq]").count() and "ct-start" in st:
                try: self.pg.locator("#app [data-act=as-mcq]").first.click(timeout=1500); self.settle(200); self.measure(f"seq-{tag}-traloi", list(done) + ["as-mcq"])
                except Exception: pass

    def extras(self):
        r = self.role
        if r in ("hs001", "hs091"):
            T = ("prog", "toan"); on = ":not([disabled])"
            for tag, steps in [("pl", ["[data-act=pl-open]"]), ("pl-start", ["[data-act=pl-open]", "[data-act=pl-start]"]), ("pl-ans", ["[data-act=pl-open]", "[data-act=pl-start]", "[data-act=pl-ans]"]),
                               ("cp", [f"[data-act=cp-open]{on}"]), ("cp-check", [f"[data-act=cp-open]{on}", "[data-act=cp-check]"]),
                               ("ct", [f"[data-act=ct-open]{on}"]), ("ct-start", [f"[data-act=ct-open]{on}", "[data-act=ct-start]"]),
                               ("exam", ["[data-act=exam-open]"]), ("exam-start", ["[data-act=exam-open]", "[data-act=ex-start]"]),
                               ("hb", ["[data-act=hb-open]"]), ("hb-grade", ["[data-act=hb-open]", "[data-act=hb-grade]"])]:
                try: self.seq(T, steps, tag)
                except Exception as e: self.errors.append(f"extras {tag}: {str(e)[:120]}")
        elif r == "gv01":
            C = ("ptab", "class")
            for tag, steps in [("assign", ["[data-act=tc-assign-open]"]), ("grid-cell", ["[data-act=tg-cell]"]), ("grid-prog", ["[data-act=tg-prog]"]),
                               ("gb-lock", ["[data-act=tc-sub][data-to=gradebook], [data-act=tc-sub][data-id=gradebook]", "[data-act=gb-lock]"])]:
                try: self.seq(C, steps, tag)
                except Exception as e: self.errors.append(f"extras {tag}: {str(e)[:120]}")
        elif r in ("admin", "ht01"):
            for tag, root, steps in [("hclass-grid", ("ptab", "hclasses"), ["[data-act=hq-cls]", "[data-act=tg-cell]"])] + ([("studio-edit", ("ptab", "studio"), ["[data-act=st-edit]"]), ("studio-new", ("ptab", "studio"), ["[data-act=st-new]", "[data-act=st-stepadd]"])] if r == "admin" else []):
                try: self.seq(root, steps, tag)
                except Exception as e: self.errors.append(f"extras {tag}: {str(e)[:120]}")

    # ----- chạy
    def roots(self):
        r = []
        if self.role in ("admin", "ht01", "gv01", "ph001"):
            tabs = self.ev("roleTabs().map(x=>x[0])") or []
            r = [("ptab", t) for t in tabs]
        elif self.role == "nl001": r = [("prog", "home"), ("sheet", "me")]
        else: r = [("prog", "home"), ("prog", "toan"), ("prog", "tracks"), ("sheet", "skills"), ("sheet", "me"), ("sheet", "games")]
        return r

    def go(self):
        from playwright.sync_api import sync_playwright
        w, h = VPS[self.vp]
        with sync_playwright() as pw:
            b = pw.chromium.launch()
            ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=w < 700, has_touch=True, device_scale_factor=1,
                                color_scheme="dark" if self.theme == "dark" else "light", locale="vi-VN")
            self.pg = ctx.new_page(); pg = self.pg
            def route(r):
                u = r.request.url
                if "127.0.0.1" in u or "localhost" in u: return r.continue_()
                if "katex.min.js" in u and os.path.exists(self.a.katex): return r.fulfill(path=self.a.katex, content_type="application/javascript")
                return r.abort()
            pg.route("**/*", route)
            pg.on("pageerror", lambda e: self.errors.append("pageerror: " + str(e)[:200]))
            pg.on("dialog", lambda d: d.dismiss())
            t0 = time.time()
            try:
                self.login()
                roots = self.roots()
                if self.a.only_extras or self.a.lessons_only: roots = []
                # thanh dưới + mục "Thêm"
                if not (self.a.only_extras or self.a.lessons_only): self.measure("shell-home", ["home"], force_shot=True)
                if not (self.a.only_extras or self.a.lessons_only) and self.open_more():
                    self.measure("sheet-them", ["more"], force_shot=True)
                    self.ev("document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}})")
                    self.ev("document.querySelector('#navsheet')&&document.querySelector('#navsheet').hidePopover&&document.querySelector('#navsheet').hidePopover()"); self.settle(200)
                for root in roots:
                    rname = f"{root[1]}"
                    try:
                        self.goto_root(root); self.ev("document.querySelectorAll('details.tch,details.dangs').forEach(d=>{d.open=false})"); self.settle(200)
                        self.measure(f"root-{rname}", [rname], force_shot=True)
                        self.ev("document.querySelectorAll('details.tch,details.dangs').forEach(d=>{d.open=true})"); self.settle(300)
                        self.measure(f"root-{rname}-mo", [rname + " mở hết"])
                        self.explore(root, rname, [], self.a.depth)
                    except Exception as e: self.errors.append(f"root {root}: {str(e)[:150]}"); self.unvisited.append(f"root {root}: lỗi {str(e)[:80]}")
                if not self.a.lessons_only: self.extras()
                if self.a.only_extras: raise StopIteration
                if self.role in ("hs001", "hs091"):
                    ids = list(LESSONS_STUDENT)
                    if self.role == "hs091": ids = [i for i in (self.ev("LESSONS.filter(l=>l.id.startsWith('x-toan9')).slice(0,2).map(l=>l.id)") or [])] + ["x-toan8-duong-trung-binh-3", "py1", "ty3"]
                    self.lesson_tour(ids); self.direct_views(DIRECT_VIEWS_STUDENT)
                elif self.role == "nl001": self.lesson_tour(LESSONS_ADULT); self.direct_views(["inbox", "me"])
                elif self.role in ("admin", "ht01", "gv01", "ph001"):
                    self.direct_views(["inbox"] + (["ttable"] if self.role != "ph001" else ["myfees", "ttable"]))
            except StopIteration: pass
            except Exception as e:
                self.errors.append("run: " + str(e)[:200]); self.unvisited.append("chạy dở: " + str(e)[:120])
                try: self.shot("run-error")
                except Exception: pass
            b.close()
        res = {"role": self.role, "vp": self.vp, "theme": self.theme, "secs": round(time.time() - t0), "clicks": self.clicks, "screens": self.screens, "errors": self.errors[:60], "unvisited": self.unvisited}
        fn = os.path.join(self.out, "results", f"{self.role}-{self.vp}-{self.theme}{'-x' if self.a.only_extras else ''}{'-l' if self.a.lessons_only else ''}.json")
        json.dump(res, open(fn, "w"), ensure_ascii=False)
        print(f"[{self.role} {self.vp} {self.theme}] {len(self.screens)} màn, {self.clicks} lần bấm, {res['secs']}s, lỗi script {len(self.errors)}", flush=True)


def summary(out):
    agg = defaultdict(lambda: defaultdict(set))
    for fn in sorted(glob.glob(os.path.join(out, "results", "*.json"))):
        r = json.load(open(fn))
        for s in r["screens"]:
            for cat, d in s["issues"]: agg[cat][d[:140]].add(f"{r['role']}/{s['screen']}/{r['vp']}")
            m = s["m"]
            for t in m.get("tapSmall", []): agg["tapSmall"][f"{t['sel']} {t['w']}x{t['h']}"].add(f"{r['role']}/{s['screen']}/{r['vp']}")
            for t in m.get("smallText", []): agg["smallText"][f"{t['sel']} {t['fs']}px"].add(f"{r['role']}/{s['screen']}/{r['vp']}")
            for t in m.get("inputSmall", []): agg["inputSmall"][f"{t['sel']} {t['fs']}px"].add(f"{r['role']}/{s['screen']}/{r['vp']}")
            for t in m.get("cut", []):
                if not t.get("ellipsis"): agg["cutText"][f"{t['sel']} '{t['t']}' {t['w']}<{t['sw']}"].add(f"{r['role']}/{s['screen']}/{r['vp']}")
    for cat in agg:
        print(f"\n=== {cat}: {len(agg[cat])} loại")
        for d, w in sorted(agg[cat].items(), key=lambda x: -len(x[1]))[:25]: print(f"  {len(w):3d}x {d}   ({sorted(w)[0]})")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("site", nargs="?"); ap.add_argument("--out", default=os.path.dirname(os.path.abspath(__file__)))
    ap.add_argument("--roles", default=",".join(ACCOUNTS)); ap.add_argument("--vps", default="360,390,412"); ap.add_argument("--themes", default="light,dark")
    ap.add_argument("--depth", type=int, default=3); ap.add_argument("--budget", type=int, default=140); ap.add_argument("--shots", default="issues")
    ap.add_argument("--max-shots", type=int, default=400); ap.add_argument("--katex", default="/opt/npm-tools/node_modules/katex/dist/katex.min.js")
    ap.add_argument("--summary", action="store_true"); ap.add_argument("--only-extras", action="store_true"); ap.add_argument("--lessons-only", action="store_true"); ap.add_argument("--port", type=int, default=0)
    a = ap.parse_args()
    if a.summary: return summary(a.out if a.site is None else a.site)
    if not a.site: ap.error("cần thư mục site")
    os.makedirs(os.path.join(a.out, "shots"), exist_ok=True); os.makedirs(os.path.join(a.out, "results"), exist_ok=True)
    port = a.port or free_port()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", a.site], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        for role in a.roles.split(","):
            for vp in a.vps.split(","):
                for th in a.themes.split(","):
                    Run(a, role, vp, th, port, a.out).go()
    finally:
        srv.terminate()


if __name__ == "__main__":
    main()
