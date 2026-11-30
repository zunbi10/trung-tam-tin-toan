#!/usr/bin/env python3
"""tools/fig-check.py — kiểm hình `fig` KHỚP ràng buộc khai báo (FORMATS §1), không cần trình duyệt.

Dùng:   python3 tools/fig-check.py <file.json> [file2.json …] [--json] [--warn-as-error]
Ví dụ:  python3 tools/fig-check.py scratchpad/v7/handbook/geo7.json scratchpad/math/school/toan7-hh.json

Tìm mọi khoá "fig" ở mọi độ sâu (gói bài, sổ tay, đề đầu vào, hoặc file chỉ chứa một fig / mảng fig) rồi kiểm:
  Cấu trúc : có alt; mọi điểm được tham chiếu (segments, lines, rays, circles, polygons, angles, ticks, parallel, texts.mid,
             labels) đều có trong points; fn của plots chỉ gồm số, x, + - * / ^, ngoặc; biểu đồ không trộn với points.
  Khớp hình: góc đánh dấu right:true thật sự vuông (±1°); góc có nhãn dạng "60°" đúng số đo (±1°);
             các đoạn cùng số gạch (ticks) dài bằng nhau (±2%); các đoạn cùng nhóm parallel thật sự song song (±1°);
             (cảnh báo) số đo độ dài ghi ở texts.mid cùng tỉ lệ với hình vẽ (±3%).
Mã thoát: 0 = không lỗi; 1 = có lỗi (cảnh báo không làm thất bại, trừ khi --warn-as-error); 2 = sai cách gọi / JSON hỏng.
Cùng luật với figCheck/figGeomCheck trong js/61-fig.js (tools/fig-preview.mjs hiển thị cùng kết quả trên hình).
"""
import json, math, re, sys

FIG_KEYS = {"w", "h", "points", "labels", "segments", "lines", "rays", "circles", "polygons", "angles", "ticks", "parallel",
            "texts", "axes", "plots", "bars", "pie", "line", "alt", "dots"}
LBL = {"top", "below", "left", "right", "tl", "tr", "bl", "br", "none", "above", "bottom"}
STY = {"dash", "bold", "arrow"}
FILLS = {"brand", "warm", "ok", "none"}
FN_RE = re.compile(r'^[0-9x.+\-*/^()\s,]+$')


def is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)


def is_pt(v):
    return isinstance(v, list) and len(v) == 2 and all(is_num(x) for x in v)


def fn_ok(src):
    """Phân tích cú pháp biểu thức an toàn (không eval). Trả về None nếu hợp lệ, ngược lại chuỗi lỗi."""
    s = str(src or '')
    if not s.strip() or len(s) > 120:
        return 'biểu thức rỗng hoặc dài quá 120 ký tự'
    if not FN_RE.match(s):
        return 'chỉ được dùng số, x, + - * / ^ và ngoặc'
    toks = re.findall(r'\d+[.,]?\d*|[.,]\d+|x|[-+*/^()]', s.replace(' ', ''))
    if ''.join(toks) != s.replace(' ', ''):
        return 'ký tự không hợp lệ'
    pos = [0]

    def peek():
        return toks[pos[0]] if pos[0] < len(toks) else None

    def eat(t):
        if peek() == t:
            pos[0] += 1
            return True
        return False

    def expr():
        term()
        while peek() in ('+', '-'):
            pos[0] += 1
            term()

    def term():
        unary()
        while True:
            if peek() in ('*', '/'):
                pos[0] += 1
                unary()
            elif peek() is not None and (peek() == 'x' or peek() == '(' or re.match(r'[\d.,]', peek())):
                power()
            else:
                return

    def unary():
        if eat('-') or eat('+'):
            return unary()
        power()

    def power():
        atom()
        if eat('^'):
            unary()

    def atom():
        t = peek()
        if t is None:
            raise ValueError('biểu thức chưa hết')
        if t == 'x' or re.match(r'^(\d+[.,]?\d*|[.,]\d+)$', t):
            pos[0] += 1
            return
        if eat('('):
            expr()
            if not eat(')'):
                raise ValueError('thiếu dấu ngoặc đóng')
            return
        raise ValueError('ký tự không mong đợi: ' + t)
    try:
        expr()
        if pos[0] < len(toks):
            return 'ký tự thừa: ' + toks[pos[0]]
    except ValueError as e:
        return str(e)
    return None


def structure(fig):
    E, W = [], []
    if not isinstance(fig, dict):
        return ['fig phải là một đối tượng { … }.'], W
    for k in fig:
        if k not in FIG_KEYS:
            W.append('khoá lạ “%s” (bị bỏ qua).' % k)
    alt = fig.get('alt')
    if not isinstance(alt, str) or len(alt.strip()) < 3:
        E.append('thiếu alt (mô tả hình cho trình đọc màn hình) — bắt buộc.')
    P = fig.get('points') or {}
    if not isinstance(P, dict):
        E.append('points dạng {"A":[x,y]}.')
        P = {}
    for k, v in P.items():
        if not is_pt(v):
            E.append('điểm “%s” cần toạ độ [x, y].' % k)

    def ref(n, where):
        if not (isinstance(n, str) and n in P and is_pt(P[n])):
            E.append('%s: điểm “%s” chưa khai báo trong points.' % (where, n))
    for k, v in (fig.get('labels') or {}).items():
        ref(k, 'labels')
        if v not in LBL:
            E.append('labels.%s: vị trí không hợp lệ (%s).' % (k, v))
    for key in ('segments', 'lines', 'rays', 'ticks', 'parallel'):
        for i, s in enumerate(fig.get(key) or []):
            w = '%s[%d]' % (key, i)
            if not isinstance(s, list) or len(s) < 2 or len(s) > 3:
                E.append(w + ': dạng ["A","B"].')
                continue
            ref(s[0], w)
            ref(s[1], w)
            if key in ('segments', 'lines', 'rays') and len(s) == 3 and s[2] not in STY:
                E.append(w + ': kiểu nét phải là dash|bold|arrow.')
    for i, c in enumerate(fig.get('circles') or []):
        w = 'circles[%d]' % i
        if not isinstance(c, dict):
            E.append(w + ': dạng {"c":"O","r":2}.')
            continue
        ref(c.get('c'), w + '.c')
        if c.get('through') is not None:
            ref(c['through'], w + '.through')
        elif not (is_num(c.get('r')) and c['r'] > 0):
            E.append(w + ': cần r > 0 hoặc through.')
        for n in (c.get('arc') or []):
            ref(n, w + '.arc')
    for i, g in enumerate(fig.get('polygons') or []):
        w = 'polygons[%d]' % i
        if not isinstance(g, dict) or not isinstance(g.get('pts'), list) or len(g['pts']) < 3:
            E.append(w + ': cần pts ≥ 3 điểm.')
            continue
        for n in g['pts']:
            ref(n, w)
        if g.get('fill') is not None and g['fill'] not in FILLS:
            E.append(w + '.fill phải là brand|warm|ok|none.')
    for i, a in enumerate(fig.get('angles') or []):
        w = 'angles[%d]' % i
        if not isinstance(a, dict):
            E.append(w + ': dạng {"at","from","to"}.')
            continue
        for k in ('at', 'from', 'to'):
            ref(a.get(k), w + '.' + k)
    for i, t in enumerate(fig.get('texts') or []):
        w = 'texts[%d]' % i
        if not isinstance(t, dict) or not isinstance(t.get('t'), str) or not t['t']:
            E.append(w + ': cần {"t":"…"}.')
            continue
        if t.get('mid') is not None:
            for n in t['mid'] if isinstance(t['mid'], list) else [None]:
                ref(n, w + '.mid')
        elif isinstance(t.get('at'), str):
            ref(t['at'], w + '.at')
        elif not is_pt(t.get('at')):
            E.append(w + ': cần at:[x,y] hoặc mid:["A","B"].')
    for i, p in enumerate(fig.get('plots') or []):
        err = fn_ok(p.get('fn') if isinstance(p, dict) else None)
        if err:
            E.append('plots[%d].fn không an toàn/không hợp lệ: %s.' % (i, err))
    charts = [k for k in ('bars', 'pie', 'line') if fig.get(k) is not None]
    if len(charts) > 1:
        E.append('chỉ dùng một loại biểu đồ trong một hình.')
    if charts and (fig.get('points') or fig.get('segments') or fig.get('axes') or fig.get('plots')):
        E.append('biểu đồ %s dùng riêng, không trộn với points/segments/axes/plots.' % charts[0])
    for k in charts:
        C = fig[k]
        if not isinstance(C, dict) or not isinstance(C.get('labels'), list) or not isinstance(C.get('values'), list) \
                or len(C['labels']) != len(C['values']) or not all(is_num(v) for v in C['values']):
            E.append(k + ': cần labels và values (số) cùng độ dài.')
    if not charts and not P and not fig.get('axes'):
        E.append('hình trống: cần points, axes hoặc một biểu đồ.')
    return E, W


def geometry(fig):
    out = []
    P = fig.get('points') or {}

    def ang(at, a, b):
        u = (P[a][0] - P[at][0], P[a][1] - P[at][1])
        v = (P[b][0] - P[at][0], P[b][1] - P[at][1])
        c = (u[0] * v[0] + u[1] * v[1]) / ((math.hypot(*u) * math.hypot(*v)) or 1)
        return math.degrees(math.acos(max(-1, min(1, c))))

    def ln(a, b):
        return math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1])
    for i, a in enumerate(fig.get('angles') or []):
        d = ang(a['at'], a['from'], a['to'])
        if a.get('right') and abs(d - 90) > 1:
            out.append(('error', 'angles[%d] đánh dấu vuông tại %s nhưng góc thật là %.1f°.' % (i, a['at'], d)))
        m = re.match(r'^\s*(\d+(?:\.\d+)?)\s*°\s*$', str(a.get('label') or '').replace(',', '.'))
        if m and abs(d - float(m.group(1))) > 1:
            out.append(('error', 'angles[%d] ghi %s nhưng góc vẽ là %.1f°.' % (i, a['label'], d)))
    groups = {}
    for t in fig.get('ticks') or []:
        groups.setdefault(t[2] if len(t) > 2 else 1, []).append(t)
    for n, g in sorted(groups.items()):
        if len(g) < 2:
            continue
        L = [ln(t[0], t[1]) for t in g]
        if min(L) <= 0 or (max(L) - min(L)) / max(L) > 0.02:
            out.append(('error', 'ticks %s gạch: %s không bằng nhau (±2%%).' % (n, ', '.join('%s%s=%.2f' % (t[0], t[1], l) for t, l in zip(g, L)))))
    groups = {}
    for t in fig.get('parallel') or []:
        groups.setdefault(t[2] if len(t) > 2 else 1, []).append(t)

    def direc(t):
        a = math.degrees(math.atan2(P[t[1]][1] - P[t[0]][1], P[t[1]][0] - P[t[0]][0]))
        return a % 180
    for n, g in sorted(groups.items()):
        if len(g) < 2:
            out.append(('warn', 'parallel nhóm %s chỉ có 1 đoạn.' % n))
            continue
        d0 = direc(g[0])
        for t in g[1:]:
            d = abs(direc(t) - d0)
            d = min(d, 180 - d)
            if d > 1:
                out.append(('error', 'parallel: %s%s và %s%s lệch %.1f° (không song song).' % (g[0][0], g[0][1], t[0], t[1], d)))
    rs = []
    for t in fig.get('texts') or []:
        if isinstance(t.get('mid'), list):
            m = re.match(r'^\s*(\d+(?:\.\d+)?)\s*(cm|m|mm|dm|km)?\s*$', str(t['t']).replace(',', '.'))
            if m and float(m.group(1)) > 0:
                rs.append((t, float(m.group(1)), m.group(2) or '', ln(t['mid'][0], t['mid'][1])))
    byu = {}
    for x in rs:
        byu.setdefault(x[2], []).append(x)
    for g in byu.values():
        if len(g) < 2:
            continue
        k = [x[3] / x[1] for x in g]
        if (max(k) - min(k)) / max(k) > 0.03:
            out.append(('warn', 'độ dài ghi trên hình không cùng tỉ lệ với hình vẽ: %s.' % ', '.join(
                '%s=%s (vẽ %.2f)' % (''.join(x[0]['mid']), x[0]['t'], x[3]) for x in g)))
    return out


def collect(o, path='', ctx=None, out=None):
    out = [] if out is None else out
    ctx = dict(ctx or {})
    if isinstance(o, list):
        for i, x in enumerate(o):
            collect(x, '%s[%d]' % (path, i), ctx, out)
    elif isinstance(o, dict):
        if isinstance(o.get('id'), str):
            ctx['id'] = o['id']
        for k, v in o.items():
            p = path + '.' + k if path else k
            if k == 'fig' and isinstance(v, dict):
                out.append((p, v, ctx))
            else:
                collect(v, p, ctx, out)
    return out


def looks_fig(o):
    return isinstance(o, dict) and 'alt' in o and any(o.get(k) for k in ('points', 'axes', 'bars', 'pie', 'line'))


def main(argv):
    as_json = '--json' in argv
    strict = '--warn-as-error' in argv
    files = [a for a in argv if not a.startswith('--')]
    if not files:
        print(__doc__.strip().split('\n\n')[1])
        return 2
    report, n_err, n_warn, n_fig = [], 0, 0, 0
    for f in files:
        try:
            data = json.load(open(f, encoding='utf-8'))
        except Exception as e:
            print('✗ %s: JSON hỏng (%s)' % (f, e))
            return 2
        if looks_fig(data):
            items = [('(gốc)', data, {})]
        elif isinstance(data, list) and data and all(looks_fig(x) for x in data):
            items = [('[%d]' % i, x, {}) for i, x in enumerate(data)]
        else:
            items = collect(data)
        for path, fig, ctx in items:
            n_fig += 1
            E, W = structure(fig)
            G = geometry(fig) if not E else []
            errs = E + [m for lv, m in G if lv == 'error']
            warns = W + [m for lv, m in G if lv != 'error']
            n_err += 1 if errs else 0
            n_warn += 1 if warns else 0
            report.append({'file': f, 'path': path, 'id': ctx.get('id'), 'alt': fig.get('alt') if isinstance(fig, dict) else None, 'errors': errs, 'warnings': warns})
    if as_json:
        print(json.dumps({'figs': n_fig, 'withErrors': n_err, 'withWarnings': n_warn, 'items': report}, ensure_ascii=False, indent=1))
    else:
        for r in report:
            if r['errors'] or r['warnings']:
                print(('✗ ' if r['errors'] else '! ') + r['file'] + ' :: ' + r['path'] + (' (' + r['id'] + ')' if r['id'] else ''))
                for m in r['errors']:
                    print('    LỖI: ' + m)
                for m in r['warnings']:
                    print('    cảnh báo: ' + m)
        print('—' * 40)
        print('%d hình · %d có lỗi · %d có cảnh báo' % (n_fig, n_err, n_warn))
    return 1 if n_err or (strict and n_warn) else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
