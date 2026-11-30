#!/usr/bin/env python3
"""tools/build-curriculum.py — sinh lại data/curriculum.js (v5: Toán theo tài liệu trường + Tin kỹ năng).

Chạy lại được bất cứ lúc nào:
    python3 tools/build-curriculum.py [--src <thư mục scratchpad>]

Nguồn:
  - data/curriculum.js (bản đang có)        giữ nguyên: tin (Tin SGK, ẩn bằng CFG.SHOW_TIN_SGK), examFormat, chapterTest, mastery
  - restructure/curriculum-school.json      → toan (lớp 6 KNTT; 7, 8 HKI theo thứ tự + tên trường; lớp 9: HKI KNTT, HKII trường + Toán thực tế)
  - restructure/curriculum-skills.json      → tracks (12 khóa × 3 level, "Tin kỹ năng")
  - restructure/school-map.json (tùy chọn)  → place: phần hiện có thuộc chủ đề nào khi hai chủ đề trùng một bài SGK
Thiếu file nguồn nào thì giữ phần tương ứng của bản đang có.

Khuôn một bài trong khung Toán (toan.grades[g].terms[].chapters[].lessons[]):
  {no, key, label, title, nos:[số bài SGK], sgk:"SGK: Bài 6–8", dangs:["Dạng 1: …"], kind?, idMatch?, matchTitle?, movedFrom?}
  key = khóa duy nhất trong lớp (dùng cho phạm vi đề, giao bài); no = số bài SGK đầu tiên (ghép phần theo books.kntt.lessons[0]).
Toán thực tế (lớp 9 HKII): terms[1].practical = {id, title, label, ch:11, topics:[{no, key:"tt21", label, title, dangs}]};
phần có books.kntt.ch = 11, lessons = [số chủ đề].
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = '/tmp/claude-0/-home-claude/14eee1cb-a203-540e-a51f-06e24d4c6c5c/scratchpad'
if '--src' in sys.argv:
    SRC = sys.argv[sys.argv.index('--src') + 1]
OUT = os.path.join(ROOT, 'data', 'curriculum.js')
ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]


def read_js(path):
    txt = open(path, encoding='utf-8').read()
    i = txt.index('window.CURRICULUM=') + len('window.CURRICULUM=')
    body = txt[i:].strip()
    if body.endswith(';'):
        body = body[:-1]
    return json.loads(body)


def jload(path):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return None


def plain(s):
    """bỏ công thức $…$ trong tên bài (thẻ cây hiển thị chữ thường)."""
    s = str(s or '')
    if '$' not in s:
        return s
    s = s.replace('$', '').replace('^2', '²').replace('^3', '³').replace('\\neq', '≠').replace('\\', '')
    return re.sub(r'\s+', ' ', s).strip()


def sgk_text(nos):
    nos = [n for n in nos if isinstance(n, int)]
    if not nos:
        return ''
    if len(nos) == 1:
        return 'SGK: Bài %d' % nos[0]
    run = all(b - a == 1 for a, b in zip(nos, nos[1:]))
    return 'SGK: Bài ' + ('%d–%d' % (nos[0], nos[-1]) if run else ', '.join(map(str, nos)))


def build_toan(school, smap):
    grades = {}
    for g, G in sorted(school['toan'].items(), key=lambda x: int(x[0])):
        place = {}
        terms = []
        used = {}
        for t in G['terms']:
            T = {'term': t['term'], 'title': t.get('title') or ('Học kỳ ' + ROMAN[t['term']]), 'order': t.get('order', 'kntt')}
            if t.get('docTitle'):
                T['docTitle'] = t['docTitle']
            chapters = []
            for c in t['chapters']:
                C = {'ch': c['ch'], 'title': plain(c['title']), 'label': c.get('label') or ('Chương ' + ROMAN[c['ch']])}
                if c.get('sgkTitle') and c['sgkTitle'] != c['title']:
                    C['sgkTitle'] = c['sgkTitle']
                rv = [{'title': r.get('title', ''), 'format': r.get('format', '')} for r in (c.get('reviews') or [])]
                if rv:
                    C['reviews'] = rv
                lessons = []
                for l in c['lessons']:
                    no = l.get('no')
                    nos = l.get('nos') or ([no] if isinstance(no, int) else [])
                    if l.get('kind') == 'hdtn' or no is None:
                        key = 'hdtn' if 'hdtn' not in used else 'hdtn%d' % len(used)
                    else:
                        key = str(no)
                        while key in used:
                            key = key + 'b'
                    used[key] = True
                    L = {'no': no, 'key': key, 'label': l.get('label') or ('Bài %s' % no), 'title': plain(l['title'])}
                    if nos and nos != [no]:
                        L['nos'] = nos
                    sg = sgk_text(nos)
                    if sg and (len(nos) > 1 or L['label'] != 'Bài %s' % no):
                        L['sgk'] = sg
                    dg = l.get('dangs')
                    if isinstance(dg, list) and dg:
                        L['dangs'] = [plain(x) for x in dg]
                    if l.get('kind'):
                        L['kind'] = l['kind']
                    if l.get('kind') == 'hdtn':
                        L['matchTitle'] = 'HĐTN'
                    if l.get('movedFrom'):
                        L['movedFrom'] = l['movedFrom']
                    lessons.append(L)
                # hai chủ đề trùng một bài SGK (lớp 8: Hình thoi / Hình vuông) → chủ đề sau nhận phần có tên chứa từ khóa của nó
                for L in lessons:
                    if L['key'] != str(L['no']) and isinstance(L['no'], int) and L.get('kind') != 'hdtn':
                        word = L['title'].split()[-1].lower()
                        slug = {'vuông': 'vuong', 'thoi': 'thoi'}.get(word, '')
                        if slug:
                            L['idMatch'] = '^x-toan%s-hinh-%s-' % (g, slug)
                        L['titleMatch'] = word
                C['lessons'] = lessons
                chapters.append(C)
            T['chapters'] = chapters
            T['activities'] = [{'title': a['title']} for a in (t.get('activities') or []) if not str(a.get('title', '')).startswith('(')]
            pr = t.get('practical')
            if pr:
                T['practical'] = {'id': pr.get('id', 'toan-thuc-te'), 'title': pr.get('title', 'Toán thực tế'), 'label': pr.get('label', ''), 'ch': 11,
                                  'topics': [{'no': x['no'], 'key': 'tt%d' % x['no'], 'label': x.get('label') or ('Chủ đề %d' % x['no']),
                                              'title': plain(x['title']), 'dangs': [plain(d) for d in (x.get('dangs') or [])]} for x in pr.get('topics', [])]}
            terms.append(T)
        exams = []
        for e in G.get('exams', []):
            E = {'id': e['id'], 'title': e['title'], 'term': e['term'], 'lessons': list(e.get('lessons') or [])}
            if e.get('scope'):
                E['scope'] = e['scope']
            if e.get('includesPractical'):
                for T in terms:
                    if T.get('practical'):
                        E['lessons'] += [x['key'] for x in T['practical']['topics']]
                E['includesPractical'] = True
            exams.append(E)
        # place: phần hiện có (school-map) của chủ đề trùng bài SGK → khóa chủ đề theo tên phần
        units = ((smap or {}).get('grades') or {}).get(g, {}).get('units') or []
        dup = {}
        for T in terms:
            for C in T['chapters']:
                for L in C['lessons']:
                    if L.get('titleMatch'):
                        dup.setdefault(L['no'], []).append(L)
        for u in units:
            for p in u.get('parts') or []:
                n0 = (p.get('lessons') or [None])[0]
                for L in dup.get(n0, []):
                    if L['titleMatch'] and L['titleMatch'] in str(p.get('title', '')).lower():
                        place[p['id']] = L['key']
        for T in terms:
            for C in T['chapters']:
                for L in C['lessons']:
                    L.pop('titleMatch', None)
        G2 = {'source': G.get('source', 'kntt'), 'terms': terms, 'exams': exams}
        if place:
            G2['place'] = place
        grades[g] = G2
    return {'book': 'kntt', 'school': True, 'grades': grades}


def main():
    cur = read_js(OUT)
    school = jload(os.path.join(SRC, 'restructure', 'curriculum-school.json'))
    skills = jload(os.path.join(SRC, 'restructure', 'curriculum-skills.json'))
    smap = jload(os.path.join(SRC, 'restructure', 'school-map.json'))
    out = dict(cur)
    out['version'] = 5
    if school:
        out['toan'] = build_toan(school, smap)
    else:
        print('  (không thấy curriculum-school.json — giữ khung Toán cũ)')
    if skills and skills.get('tracks'):
        out['tracks'] = skills['tracks']
    else:
        print('  (không thấy curriculum-skills.json — giữ khóa cũ)')
    out['trackIdMap'] = {  # K2: đổi id khóa (migration submissions/grades/assignments trong LocalStore)
        'may-tinh:2': 'go-phim:2', 'van-phong:1': 'word:1', 'van-phong:2': 'excel:1', 'van-phong:3': 'word:3',
        'ai-tu-duy:1': 'tu-duy:1', 'ai-tu-duy:2': 'ai-an-toan:1'}
    order = ['version', 'toan', 'tin', 'tracks', 'trackIdMap', 'examFormat', 'chapterTest', 'mastery']
    res = {k: out[k] for k in order if k in out}
    res.update({k: v for k, v in out.items() if k not in res})
    js = json.dumps(res, ensure_ascii=False, indent=1).replace('</', '<\\/')
    tmp = OUT + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write('/* Khung chương trình trung tâm (v5) — SINH TỰ ĐỘNG bởi tools/build-curriculum.py từ restructure/*.json. Không sửa tay. */\n')
        f.write('window.CURRICULUM=' + js + ';\n')
    os.replace(tmp, OUT)
    gs = res['toan']['grades']
    print('curriculum v5: Toán lớp %s · %d khóa kỹ năng (%d level)' % (
        ', '.join(sorted(gs, key=int)), len(res['tracks']), sum(len(t.get('levels', [])) for t in res['tracks'])))


if __name__ == '__main__':
    main()
