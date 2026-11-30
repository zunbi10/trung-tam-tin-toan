#!/usr/bin/env python3
"""tools/build-data.py — gộp bài Toán + Tin (Lesson JSON v1.2) thành data/lessons-math.js và data/lessons-tin.js.

Chạy lại được bất cứ lúc nào (chỉ đọc file nguồn, ghi đè 2 file data):
    python3 tools/build-data.py [--src <thư mục scratchpad>]

Nguồn (mặc định trong scratchpad của dự án):
  - math/packs4-kntt.json                 278 phần Toán KNTT (books.kntt, có lv)
  - math/nangcao/toan{6,7,8}-nangcao.json  bài "Luyện tập nâng cao" (có bước truefalse)
  - tin/packs/*.json                      bài Tin học SGK KNTT (subj "tin"); thiếu file thì bỏ qua
  - math/school/*.json  (v5)              Toán theo tài liệu trường (lớp 7, 8 bộ luyện theo dạng, đề ôn tập chương, lớp 9…)
  - kn/packs/*.json     (v5)              Tin kỹ năng (phần x-kn-…, có track) → data/lessons-kn.js (SEED_LESSONS_KN)
  - v7/handbook/geo*.json (v7)            Sổ tay lý thuyết hình học (FORMATS §2) → data/handbook.js (window.HANDBOOK)
  - v7/placement/*.json   (v7)            Bài kiểm tra đầu vào (FORMATS §3) → data/placement.js (window.PLACEMENT, khoá = tên file)
Gói đang soạn dở (JSON lỗi) hoặc chưa có → bỏ qua, không làm hỏng bản dựng.
Quy tắc: chỉ giữ books.kntt (bỏ mọi bộ sách khác); trùng id → bản sau thắng (nâng cao/Tin/gói trường ghi đè packs4).
"""
import json, os, sys, glob, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = '/tmp/claude-0/-home-claude/14eee1cb-a203-540e-a51f-06e24d4c6c5c/scratchpad'
if '--src' in sys.argv:
    SRC = sys.argv[sys.argv.index('--src') + 1]


def load(path):
    with open(path, encoding='utf-8') as f:
        d = json.load(f)
    return d['lessons'] if isinstance(d, dict) and 'lessons' in d else (d if isinstance(d, list) else [d])


def safe_load(p):
    try:
        arr = load(p)
    except Exception as e:  # gói đang được soạn dở → bỏ qua
        print('  bỏ qua', os.path.basename(p), '(JSON lỗi:', str(e)[:80] + ')')
        return None
    return [L for L in arr if isinstance(L, dict)]


def clean(L):
    L = dict(L)
    b = L.get('books')
    if isinstance(b, dict):
        L['books'] = {'kntt': b['kntt']} if 'kntt' in b else {}
        if not L['books']:
            del L['books']
    return L


def merge(groups):
    out, idx = [], {}
    for name, arr in groups:
        for L in arr:
            if not isinstance(L, dict) or not L.get('id'):
                print('  bỏ qua bài không có id trong', name)
                continue
            L = clean(L)
            if L['id'] in idx:
                out[idx[L['id']]] = L
            else:
                idx[L['id']] = len(out)
                out.append(L)
    return out


def write(path, var, lessons, head):
    js = json.dumps(lessons, ensure_ascii=False, separators=(',', ':'))
    js = js.replace('</', '<\\/')  # an toàn khi nhúng vào trang
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write('/* ' + head + '\n   SINH TỰ ĐỘNG bởi tools/build-data.py — không sửa tay. */\n')
        f.write('window.' + var + '=' + js + ';\n')
    os.replace(tmp, path)


def main():
    groups = []
    p4 = os.path.join(SRC, 'math', 'packs4-kntt.json')
    groups.append(('packs4-kntt', load(p4)))
    nc = []
    for g in (6, 7, 8):
        p = os.path.join(SRC, 'math', 'nangcao', 'toan%d-nangcao.json' % g)
        if os.path.exists(p):
            arr = load(p)
            nc.append(len(arr))
            groups.append(('toan%d-nangcao' % g, arr))
        else:
            print('  (chưa có', os.path.basename(p), ')')
    school = []
    for p in sorted(glob.glob(os.path.join(SRC, 'math', 'school', '*.json'))):
        arr = safe_load(p)
        if arr is None:
            continue
        school.append('%s:%d' % (os.path.basename(p)[:-5], len(arr)))
        groups.append(('school/' + os.path.basename(p), arr))
    math = merge(groups)
    math = [L for L in math if L.get('subj') == 'math']
    write(os.path.join(ROOT, 'data', 'lessons-math.js'), 'SEED_LESSONS_MATH', math,
          'Bài Toán THCS KNTT (Lesson JSON v1.2): %d phần, trong đó %d bài "Luyện tập nâng cao"%s.' % (
              len(math), sum(nc), (' · gói trường ' + ', '.join(school)) if school else ''))

    tin_groups = []
    names = ['tin6-hk1', 'tin6-hk2', 'tin7-hk1', 'tin7-hk2', 'tin8-hk1', 'tin8-hk2']
    files = [os.path.join(SRC, 'tin', 'packs', n + '.json') for n in names]
    extra = sorted(set(glob.glob(os.path.join(SRC, 'tin', 'packs', '*.json'))) - set(files))
    found = []
    for p in files + extra:
        if not os.path.exists(p):
            continue
        try:
            arr = load(p)
        except Exception as e:  # gói đang được soạn dở → bỏ qua, không làm hỏng bản dựng
            print('  bỏ qua', os.path.basename(p), '(JSON lỗi:', str(e)[:80] + ')')
            continue
        found.append('%s:%d' % (os.path.basename(p)[:-5], len(arr)))
        tin_groups.append((os.path.basename(p), arr))
    tin = [L for L in merge(tin_groups) if L.get('subj') == 'tin']
    write(os.path.join(ROOT, 'data', 'lessons-tin.js'), 'SEED_LESSONS_TIN', tin,
          'Bài Tin học SGK KNTT 6–8 (subj "tin"): %d phần%s.' % (len(tin), (' từ ' + ', '.join(found)) if found else ' (chưa có gói nào)'))
    kn_groups, kfound = [], []
    for p in sorted(glob.glob(os.path.join(SRC, 'kn', 'packs', '*.json'))):
        arr = safe_load(p)
        if arr is None:
            continue
        kfound.append('%s:%d' % (os.path.basename(p)[:-5], len(arr)))
        kn_groups.append((os.path.basename(p), arr))
    kn = [L for L in merge(kn_groups) if str(L.get('id', '')).startswith('x-kn-')]
    write(os.path.join(ROOT, 'data', 'lessons-kn.js'), 'SEED_LESSONS_KN', kn,
          'Bài Tin kỹ năng (x-kn-…, có track): %d phần%s.' % (len(kn), (' từ ' + ', '.join(kfound)) if kfound else ' (chưa có gói nào)'))
    print('Toán: %d phần (nâng cao %s; trường %s) · Tin: %d phần %s · Kỹ năng: %d phần %s' % (
        len(math), '+'.join(map(str, nc)) or '0', school or '—', len(tin), found, len(kn), kfound or ''))


# ---------- v7: sổ tay hình học + kiểm tra đầu vào (các nhóm soạn ghi song song → file thiếu/hỏng thì bỏ qua, in cảnh báo) ----------
def read_json(p):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print('  CẢNH BÁO: bỏ qua', os.path.relpath(p, SRC), '(JSON lỗi/đang ghi dở:', str(e)[:80] + ')')
        return None


def is_str(v, mx=4000):
    return isinstance(v, str) and 0 < len(v.strip()) and len(v) <= mx


def clean_handbook(d, name):
    if not isinstance(d, dict) or not isinstance(d.get('topics'), list):
        print('  CẢNH BÁO: bỏ qua', name, '(thiếu "topics")')
        return None
    g = d.get('grade')
    if not isinstance(g, int) or not 6 <= g <= 12:
        print('  CẢNH BÁO: bỏ qua', name, '(grade không hợp lệ)')
        return None
    topics, n_items, n_bad = [], 0, 0
    for ti, t in enumerate(d['topics']):
        if not isinstance(t, dict) or not is_str(t.get('title'), 200) or not isinstance(t.get('items'), list):
            n_bad += 1
            continue
        items = []
        for it in t['items']:
            if not isinstance(it, dict) or not is_str(it.get('title'), 200) or not is_str(it.get('text')):
                n_bad += 1
                continue
            x = {'title': it['title'], 'text': it['text']}
            if is_str(it.get('note')):
                x['note'] = it['note']
            if isinstance(it.get('fig'), dict):
                x['fig'] = it['fig']
            items.append(x)
        if items:
            topics.append({'id': t['id'] if is_str(t.get('id'), 60) else 'g%d-t%d' % (g, ti + 1), 'title': t['title'], 'items': items})
            n_items += len(items)
    if n_bad:
        print('  cảnh báo:', name, '— bỏ qua %d mục/chủ đề thiếu title/text' % n_bad)
    if not topics:
        return None
    return {'grade': g, 'title': d['title'] if is_str(d.get('title'), 120) else 'Hình học %d' % g, 'topics': topics, '_n': n_items}


def clean_placement(d, name):
    pid = name[:-5]
    if not isinstance(d, dict) or not isinstance(d.get('questions'), list):
        print('  CẢNH BÁO: bỏ qua placement', name, '(thiếu "questions")')
        return None
    is_math = 'grade' in d and 'track' not in d
    qs, bad = [], 0
    for q in d['questions']:
        ok = isinstance(q, dict) and is_str(q.get('q'), 1500) and isinstance(q.get('opts'), list) and 2 <= len(q['opts']) <= 6 \
            and all(is_str(o, 400) for o in q['opts']) and isinstance(q.get('a'), int) and not isinstance(q.get('a'), bool) and 0 <= q['a'] < len(q['opts'])
        if ok and not is_math and q.get('level') not in (1, 2, 3):
            ok = False
        if ok and is_math and not is_str(q.get('topic'), 80):
            ok = False
        if not ok:
            bad += 1
            continue
        x = {k: q[k] for k in ('q', 'opts', 'a') }
        for k in ('why', 'topic'):
            if is_str(q.get(k), 1500):
                x[k] = q[k]
        for k in ('level', 'reviewCh', 'reviewGrade'):
            if isinstance(q.get(k), int) and not isinstance(q.get(k), bool):
                x[k] = q[k]
        if isinstance(q.get('fig'), dict):
            x['fig'] = q['fig']
        if is_str(q.get('id'), 60):
            x['id'] = q['id']
        qs.append(x)
    if bad:
        print('  cảnh báo: placement', name, '— bỏ qua %d câu không hợp lệ' % bad)
    if not qs:
        return None
    out = {'id': pid, 'minutes': d['minutes'] if isinstance(d.get('minutes'), (int, float)) and 1 <= d['minutes'] <= 120 else (20 if is_math else 12), 'questions': qs}
    if is_math:
        out['kind'] = 'math'
        out['grade'] = d['grade'] if isinstance(d.get('grade'), int) else int(''.join(c for c in pid if c.isdigit()) or 0)
    else:
        out['kind'] = 'track'
        out['track'] = d['track'] if is_str(d.get('track'), 60) else pid
    if is_str(d.get('title'), 120):
        out['title'] = d['title']
    return out


def write_obj(path, var, obj, head):
    js = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write('/* ' + head + '\n   SINH TỰ ĐỘNG bởi tools/build-data.py — không sửa tay. */\n')
        f.write('window.' + var + '=' + js + ';\n')
    os.replace(tmp, path)


def build_v7():
    hb = []
    for p in sorted(glob.glob(os.path.join(SRC, 'v7', 'handbook', 'geo*.json'))):
        if not re.match(r'^geo\d+\.json$', os.path.basename(p)):
            continue
        d = read_json(p)
        if d is None:
            continue
        c = clean_handbook(d, os.path.basename(p))
        if c:
            hb.append(c)
    hb.sort(key=lambda x: x['grade'])
    seen = {}
    for b in hb:  # trùng lớp → gộp chủ đề
        if b['grade'] in seen:
            seen[b['grade']]['topics'] += b['topics']
            seen[b['grade']]['_n'] += b['_n']
        else:
            seen[b['grade']] = b
    hb = list(seen.values())
    info = ', '.join('lớp %d: %d mục' % (b['grade'], b.pop('_n')) for b in hb)
    write_obj(os.path.join(ROOT, 'data', 'handbook.js'), 'HANDBOOK', hb,
              'Sổ tay lý thuyết hình học (v7, FORMATS §2): ' + (info or 'chưa có sổ tay nào') + '.')
    pl = {}
    for p in sorted(glob.glob(os.path.join(SRC, 'v7', 'placement', '*.json'))):
        d = read_json(p)
        if d is None:
            continue
        c = clean_placement(d, os.path.basename(p))
        if c:
            pl[c['id']] = c
    write_obj(os.path.join(ROOT, 'data', 'placement.js'), 'PLACEMENT', pl,
              'Bài kiểm tra đầu vào (v7, FORMATS §3): ' + (', '.join('%s:%d câu' % (k, len(v['questions'])) for k, v in pl.items()) or 'chưa có đề nào') + '.')
    print('Sổ tay: %s · Đầu vào: %s' % (info or '—', ', '.join(pl) or '—'))


if __name__ == '__main__':
    main()
    build_v7()
