/* Dùng trong trình duyệt (tests/walk_mobile.py): dựng mọi hình `fig` mẫu trong data vào khung hẹp, chạy figFitAll()
   rồi đo: cỡ chữ hiển thị nhỏ nhất, chữ chồng chữ, chữ đè nét (đoạn thẳng/đường tròn), chữ ra ngoài khung SVG.
   Trả về {n, kinds, rows:[{i,kind,minFs,overlap,onLine,outside,k}]}. Tham số: {width, max, pick} */
async (opt) => {
  const W = opt.width || 328, MAX = opt.max || 400;
  const all = figCollect([window.SEED_LESSONS_MATH || [], window.HANDBOOK || []]).map(x => x.fig);
  const kindOf = f => f.bars ? "cột" : f.pie ? "quạt" : f.line ? "đoạn thẳng" : f.axes ? (f.plots ? "đồ thị" : "hệ trục") :
    (f.circles && f.circles.length) ? "đường tròn" : (f.segments || []).some(s => s[2] === "dash") && Object.keys(f.points || {}).length >= 6 ? "hình khối" :
    (f.polygons || []).some(p => p.pts.length === 3) || Object.keys(f.points || {}).length === 3 ? "tam giác" : "khác";
  // chọn đều mỗi loại
  const by = {}; all.forEach(f => { const k = kindOf(f); (by[k] = by[k] || []).push(f) });
  let pick = []; const per = Math.ceil(MAX / Object.keys(by).length);
  Object.values(by).forEach(a => { const step = Math.max(1, Math.floor(a.length / per)); for (let i = 0; i < a.length && pick.filter(x => a.includes(x)).length < per; i += step) pick.push(a[i]) });
  pick = pick.slice(0, MAX);
  const host = document.createElement("div"); host.id = "figtest"; host.style.cssText = `width:${W}px;padding:0;margin:0`;
  host.innerHTML = pick.map(f => figBox(f)).join(""); document.getElementById("app").appendChild(host);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (opt.fit !== false) figFitAll();
  await new Promise(r => setTimeout(r, 30));
  const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const segHit = (r, p, q) => { // đoạn pq cắt hộp r (co 1px)
    const L = r.left + 1, R = r.right - 1, T = r.top + 1, B = r.bottom - 1; if (R <= L || B <= T) return false;
    let t0 = 0, t1 = 1; const dx = q.x - p.x, dy = q.y - p.y;
    for (const [pp, qq] of [[-dx, p.x - L], [dx, R - p.x], [-dy, p.y - T], [dy, B - p.y]]) { if (pp === 0) { if (qq < 0) return false } else { const t = qq / pp; if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t } else { if (t < t0) return false; if (t < t1) t1 = t } } }
    return t0 <= t1 };
  const rows = [...host.querySelectorAll("svg.fig")].map((svg, i) => {
    const m = svg.getScreenCTM(), sr = svg.getBoundingClientRect(); const texts = [...svg.querySelectorAll("text")];
    const boxes = texts.map(t => { const fs = parseFloat(getComputedStyle(t).fontSize) * Math.abs(t.getScreenCTM().a); const r0 = t.getBoundingClientRect(), cy = r0.top + r0.height * 0.55, hh = fs * 0.36; /* lõi chữ (bỏ khoảng trống trên/dưới của dòng) */
      return { r: { left: r0.left, right: r0.right, top: cy - hh, bottom: cy + hh }, fs, t: t.textContent } });
    const segs = []; const P = (x, y) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; return pt.matrixTransform(m) };
    svg.querySelectorAll("line.fg-ln,polygon.fg-ln").forEach(l => {
      if (l.tagName === "line") segs.push([P(+l.getAttribute("x1"), +l.getAttribute("y1")), P(+l.getAttribute("x2"), +l.getAttribute("y2"))]);
      else { const pts = l.getAttribute("points").trim().split(/\s+/).map(s => s.split(",").map(Number)); pts.forEach((p, j) => { const q = pts[(j + 1) % pts.length]; segs.push([P(p[0], p[1]), P(q[0], q[1])]) }) } });
    let overlap = 0, onLine = 0, outside = 0; const bad = [];
    boxes.forEach((a, j) => { boxes.slice(j + 1).forEach(b => { if (inter(a.r, b.r) > 4) { overlap++; bad.push(a.t + "×" + b.t) } });
      if (segs.some(s => segHit(a.r, s[0], s[1]))) { onLine++; bad.push("nét:" + a.t) }
      if (a.r.left < sr.left - 1 || a.r.right > sr.right + 1 || a.r.top < sr.top - 1 || a.r.bottom > sr.bottom + 1) { outside++; bad.push("ngoài:" + a.t) } });
    return { i, kind: kindOf(pick[i]), minFs: Math.round(Math.min(...boxes.map(b => b.fs), 99) * 10) / 10, overlap, onLine, outside, k: +(svg.dataset.k || 1), w: Math.round(sr.width), bad: bad.slice(0, 4) } });
  const kinds = {}; rows.forEach(r => kinds[r.kind] = (kinds[r.kind] || 0) + 1);
  if (!opt.keep) host.remove();
  return { n: rows.length, total: all.length, kinds, rows };
}
