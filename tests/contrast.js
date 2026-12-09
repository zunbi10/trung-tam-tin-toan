/* Dùng trong trình duyệt: tương phản chữ/nền (WCAG) của mọi chữ đang hiện trong phạm vi `scope` (mặc định cả trang).
   Nền = màu nền không trong suốt gần nhất của tổ tiên (trộn alpha). Bỏ qua chữ trong svg, ô bị disabled, chữ ẩn.
   Trả về [{sel, t, fg, bg, ratio, need}] các chỗ dưới ngưỡng (4.5; chữ lớn ≥24px hoặc ≥18.66px đậm: 3). */
(scope) => {
  const root = scope ? document.querySelector(scope) : document.body; if (!root) return [];
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } };
  const mix = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b) };
  const bgOf = el => { const layers = []; let e = el; while (e) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== "none" && !/gradient/.test(cs.backgroundImage)) return null;
      /* lớp phủ một màu dạng linear-gradient(c, c) (làm tối nền) */
      const g = /^linear-gradient\((rgba?\([^)]+\))\s*,\s*(rgba?\([^)]+\))\)$/.exec((cs.backgroundImage || "").replace(/linear-gradient\(\s*/, "linear-gradient(")); if (g && g[1] === g[2]) { const o = parse(g[1]); if (o && o.a > 0) layers.push(o) }
      const c = parse(cs.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break } e = e.parentElement }
    let base = { r: 255, g: 255, b: 255, a: 1 }; if (!e) { const c = parse(getComputedStyle(document.documentElement).backgroundColor); if (c && c.a > 0) base = c }
    for (let i = layers.length - 1; i >= 0; i--) base = layers[i].a >= 1 ? layers[i] : mix(layers[i], base); return base };
  const sel = e => { let s = e.tagName.toLowerCase(); if (e.id) return s + "#" + e.id; const c = [...e.classList].slice(0, 2); if (c.length) s += "." + c.join("."); return s };
  const out = [], seen = new Set(); const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { if (!n.nodeValue.trim()) continue; const p = n.parentElement; if (!p || p.closest("svg,script,style,[aria-hidden=true],.sr,.sr-only")) continue;
    const r = p.getBoundingClientRect(); if (!r.width || !r.height) continue; const cs = getComputedStyle(p); if (cs.visibility === "hidden" || +cs.opacity === 0) continue;
    if (p.closest("[disabled],:disabled,.katex-mock")) continue; let op = 1, q = p; while (q) { op *= +getComputedStyle(q).opacity; q = q.parentElement } if (op < 0.6) continue;
    const fg0 = parse(cs.color), bg = bgOf(p); if (!fg0 || !bg) continue; const fg = fg0.a < 1 ? mix(fg0, bg) : fg0;
    const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const fs = parseFloat(cs.fontSize), big = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700), need = big ? 3 : 4.5;
    if (ratio < need - 0.05) { const k = sel(p) + Math.round(ratio * 10); if (seen.has(k)) continue; seen.add(k);
      out.push({ sel: sel(p), t: n.nodeValue.trim().slice(0, 24), fg: cs.color, bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`, ratio: Math.round(ratio * 100) / 100, need }) } }
  return out;
}
