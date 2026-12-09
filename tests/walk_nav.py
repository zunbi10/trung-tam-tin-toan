"""Kiểm thử điều hướng theo nhóm (js/96-navgroups.js, v9.1 menu bên trái). Chạy: python3 tests/walk_nav.py
Tự mở http.server cục bộ, chặn mọi request ngoài localhost, đăng nhập từng vai trò."""
import http.server, socketserver, threading, os, sys, functools, re, json, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out", "nav")
SHOT = os.path.join(ROOT, "tests", "out", "nav2")
os.makedirs(OUT, exist_ok=True)
os.makedirs(SHOT, exist_ok=True)
OKN = [0]
ROLES = [("admin", "admin123"), ("ht01", "ht123"), ("gv01", "gv123"), ("ph001", "ph123")]
FAIL = []


def check(ok, msg):
    print(("  ok  " if ok else "  FAIL ") + msg, flush=True)
    if ok:
        OKN[0] += 1
    else:
        FAIL.append(msg)


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Q, directory=ROOT)
    s = socketserver.ThreadingTCPServer(("127.0.0.1", 0), h)
    s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def new_page(br, url, w, h, dark=False):
    ctx = br.new_context(viewport={"width": w, "height": h}, color_scheme="dark" if dark else "light")
    p = ctx.new_page()
    p.route("**/*", lambda r: r.continue_() if re.match(r"^https?://127\.0\.0\.1", r.request.url) else r.abort())
    errs = []
    p.on("console", lambda m: errs.append(m.text) if m.type == "error" and "net::ERR_FAILED" not in m.text else None)
    p.on("pageerror", lambda e: errs.append(str(e)))
    p.goto(url)
    p.evaluate("()=>{try{localStorage.clear()}catch(e){}}")
    p.reload()
    p.wait_for_selector("#luser")
    return ctx, p, errs


def login(p, u, pw):
    p.fill("#luser", u)
    p.fill("input[type=password]", pw)
    p.keyboard.press("Enter")
    p.wait_for_function("()=>document.documentElement.dataset.view==='parent'")
    p.wait_for_timeout(150)


def no_hscroll(p):
    return p.evaluate("()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")


def main_text(p):
    return p.evaluate("""()=>{const a=document.getElementById('app').cloneNode(true);a.querySelectorAll('.top,.ngbar,#navsheet,.sheet,.sn').forEach(x=>x.remove());
      return a.textContent.replace(/\\d+/g,'#').replace(/\\s+/g,' ').trim().slice(0,400)}""")



SN_IDS = "()=>[...document.querySelectorAll('.sn [data-act=ptab]')].map(b=>b.dataset.id)"
FLAT = "()=>[...document.querySelectorAll('.ptabs [data-act=ptab]')].map(b=>b.dataset.id)"


def open_groups(p):
    return p.evaluate("()=>[...document.querySelectorAll('.sn .sng.open')].map(l=>l.querySelector('.sngrp').dataset.sng)")


def cur_group(p):
    return p.evaluate("()=>{const t=navGroupsFor(roleTabs()).find(g=>g.tabs.some(x=>x[0]===curTab()));return t&&t.id}")


def focused(p):
    return p.evaluate("()=>{const a=document.activeElement;return a?(a.dataset.id||a.dataset.sng||a.id||a.tagName):null}")


def run():
    t0 = time.time()
    srv = serve()
    url = "http://127.0.0.1:%d/index.html" % srv.server_address[1]
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        for u, pwd in ROLES:
            print("== " + u)
            ctx, p, errs = new_page(br, url, 1280, 860)
            login(p, u, pwd)
            tabs = p.evaluate("()=>roleTabs().map(t=>t[0])")
            grouped = p.evaluate("()=>NG.active()")
            if grouped:
                menu_ids = p.evaluate(SN_IDS)
                sheet_ids = p.evaluate("()=>[...document.querySelectorAll('#ngsheet [data-act=ptab]')].map(b=>b.dataset.id)")
                ng = p.evaluate("()=>navGroupsFor(roleTabs()).length")
                st = p.evaluate("""()=>({bar:!!document.querySelector('.nggroups,.nggrp,.ngmenu'),
                  side:!!document.querySelector('header.top nav.sn[aria-label="Chức năng quản lý"]'),
                  rows:document.querySelectorAll('.sn .snl>li').length,crumb:getComputedStyle(document.querySelector('.ngcrumb')).display,
                  vis:document.querySelector('.sn').getBoundingClientRect().width})""")
                check(not st["bar"], "(h) 1280: không còn thanh nhóm ngang")
                check(st["side"] and st["rows"] == ng and st["vis"] > 150, "(h) sidebar chứa đủ %d nhóm %s" % (ng, st))
                check(st["crumb"] == "flex", "(h) còn đường dẫn Nhóm › Trang")
                cg = cur_group(p)
                og = open_groups(p)
                multi = p.evaluate("g=>!!document.getElementById('sng-'+g)", cg)
                check((cg in og) if multi else True, "(h) nhóm hiện tại %s mở sẵn %s" % (cg, og))
                a = p.evaluate("()=>[...document.querySelectorAll('.sn .sngrp')].every(b=>b.tagName==='BUTTON'&&b.hasAttribute('aria-expanded')&&document.getElementById(b.getAttribute('aria-controls')))")
                check(a, "(5) nhóm là <button aria-expanded aria-controls>")
                check(p.evaluate("()=>document.querySelectorAll('.sn [aria-current=page]').length===1&&document.querySelector('.sn [aria-current=page]').dataset.id===curTab()"), "(5) aria-current đúng trang")
            else:
                menu_ids = sheet_ids = p.evaluate(FLAT)
            check(sorted(menu_ids) == sorted(tabs) and len(menu_ids) == len(set(menu_ids)), "(a) menu desktop = roleTabs %s" % tabs)
            check(sorted(sheet_ids) == sorted(tabs), "(a) sheet điện thoại = roleTabs")
            groups = p.evaluate("()=>navGroupsFor(roleTabs()).map(g=>g.label+': '+g.tabs.map(t=>t[0]).join(','))")
            print("     nhóm: " + " | ".join(groups))
            # (b) bấm từng mục (mở nhóm nếu đang đóng)
            for tid in tabs:
                p.evaluate("id=>{S.ptab=id;render()}", tid)
                p.wait_for_timeout(60)
                ref = main_text(p)
                p.evaluate("id=>{const t=roleTabs();S.ptab=t[0][0]===id?t[1][0]:t[0][0];render()}", tid)
                p.wait_for_timeout(60)
                if grouped:
                    gid = p.evaluate("id=>{const it=document.querySelector('.sn [data-act=ptab][data-id=\"'+id+'\"]');const li=it.closest('.sng');return li&&!li.classList.contains('open')?li.querySelector('.sngrp').dataset.sng:null}", tid)
                    if gid:
                        p.click("#sng-%s" % gid)
                    p.click(".sn [data-act=ptab][data-id='%s']" % tid)
                else:
                    p.click(".ptabs [data-id='%s']" % tid)
                p.wait_for_timeout(250)
                ok = p.evaluate("()=>curTab()") == tid and main_text(p) == ref
                if grouped:
                    ok = ok and p.evaluate("id=>!!document.querySelector('.sn [data-id=\"'+id+'\"][aria-current=page]')", tid)
                check(ok, "(b) mục %s → đúng trang" % tid)
            check(not errs, "(b) không lỗi console %s" % errs[:3])
            if grouped:
                # mở nhiều nhóm + nhớ sau tải lại
                gs = p.evaluate("()=>[...document.querySelectorAll('.sn .sngrp')].map(b=>b.dataset.sng)")
                cg = cur_group(p)
                others = [g for g in gs if g != cg]
                if others:
                    o = others[0]
                    if o not in open_groups(p):
                        p.click("#sng-%s" % o)
                    if cg in gs and cg in open_groups(p):
                        p.click("#sng-%s" % cg)
                    og = open_groups(p)
                    check(o in og and cg not in og, "(h) mở/đóng nhóm tại chỗ %s" % og)
                    if len(others) > 1:
                        if others[1] not in og:
                            p.click("#sng-%s" % others[1])
                        check(len(open_groups(p)) >= 2, "(h) mở nhiều nhóm cùng lúc")
                    before = open_groups(p)
                    p.reload(); p.wait_for_timeout(400)
                    if p.evaluate("()=>!!document.querySelector('#luser')"):
                        login(p, u, pwd)
                    check(sorted(open_groups(p)) == sorted(before), "(h) trạng thái mở/đóng nhớ sau tải lại %s / %s" % (before, open_groups(p)))
                    check(p.evaluate("()=>!!localStorage.getItem('tt.navopen.'+myRole())"), "(h) lưu theo vai trò")
                    # vẽ lại không đóng nhóm, không mất focus
                    p.focus("#sng-%s" % o)
                    p.evaluate("()=>render()")
                    check(focused(p) == o and o in open_groups(p), "(5) render() giữ focus + nhóm mở")
                # bàn phím
                g = gs[0]
                p.focus("#sng-%s" % g)
                was = g in open_groups(p)
                p.keyboard.press("Enter"); p.wait_for_timeout(60)
                e1 = p.evaluate("g=>document.getElementById('sng-'+g).getAttribute('aria-expanded')", g)
                check((g in open_groups(p)) != was and e1 == ("false" if was else "true"), "(5) Enter mở/đóng nhóm")
                p.keyboard.press(" "); p.wait_for_timeout(60)
                check((g in open_groups(p)) == was, "(5) Space mở/đóng nhóm")
                if g not in open_groups(p):
                    p.keyboard.press("Enter")
                p.keyboard.press("ArrowDown")
                first_sub = p.evaluate("g=>document.querySelector('#snp-'+g+' .snitem').dataset.id", g)
                check(focused(p) == first_sub, "(5) mũi tên xuống vào trang con đầu (%s)" % focused(p))
                p.keyboard.press("ArrowUp")
                check(focused(p) == g, "(5) mũi tên lên về nhóm")
                p.keyboard.press("End")
                last_row = p.evaluate("()=>{const r=[...document.querySelectorAll('.sn .snrow')].filter(x=>x.offsetParent!==null);const l=r[r.length-1];return l.dataset.id||l.dataset.sng}")
                check(focused(p) == last_row, "(5) End tới hàng cuối")
                p.keyboard.press("Home")
                check(focused(p) == p.evaluate("()=>{const b=document.querySelector('.sn .snrow');return b.dataset.id||b.dataset.sng}"), "(5) Home về hàng đầu")
                fs = p.evaluate("()=>{const b=document.activeElement;return getComputedStyle(b).outlineStyle}")
                check(fs != "none", "(5) focus rõ (%s)" % fs)
                # Tab tuần tự
                p.focus(".sn .snrow"); p.keyboard.press("Tab")
                nx = p.evaluate("()=>{const r=[...document.querySelectorAll('.sn .snrow')].filter(x=>x.offsetParent!==null);return r[1].dataset.id||r[1].dataset.sng}")
                check(focused(p) == nx, "(5) Tab đi tuần tự (%s)" % nx)
                # nhớ trang cuối
                last = tabs[-1]
                p.evaluate("id=>document.querySelector('.sn [data-id=\"'+id+'\"]').click()", last)
                p.wait_for_timeout(100)
                stored = p.evaluate("()=>localStorage.getItem('tt.navlast.'+myRole())")
                p.evaluate("()=>{S.ptab=null}")
                check(stored == last and p.evaluate("()=>curTab()") == last, "(6) nhớ trang mở lần cuối")
            check(no_hscroll(p), "(e) 1280px không tràn ngang")
            if grouped:
                # 1024×700: cụm Đăng xuất trong màn hình, menu cuộn được
                p.set_viewport_size({"width": 1024, "height": 700}); p.wait_for_timeout(100)
                for gg in p.evaluate("()=>[...document.querySelectorAll('.sn .sng:not(.open) .sngrp')].map(b=>b.dataset.sng)"):
                    p.click("#sng-%s" % gg)
                r = p.evaluate("""()=>{const l=document.querySelector('.logout').getBoundingClientRect(),b=document.querySelector('.top .brand').getBoundingClientRect(),n=document.querySelector('.sn');
                  const s0=n.scrollTop;n.scrollTop=9999;const s1=n.scrollTop;n.scrollTop=s0;return {lb:l.bottom,bt:b.top,sh:n.scrollHeight,ch:n.clientHeight,s1,wst:window.scrollY}}""")
                check(r["lb"] <= 700 and r["bt"] >= 0, "(h) 1024×700: Đăng xuất trong màn hình %s" % r)
                check(r["sh"] <= r["ch"] + 1 or r["s1"] > 0, "(h) 1024×700: menu cuộn được độc lập (hoặc vừa khít) %s/%s" % (r["sh"], r["ch"]))
                check(no_hscroll(p), "(e) 1024px không tràn ngang")
            p.set_viewport_size({"width": 768, "height": 1000}); p.wait_for_timeout(150)
            check(no_hscroll(p), "(e) 768px không tràn ngang")
            if grouped:
                rs = p.evaluate("""()=>{const t=document.querySelector('.top').getBoundingClientRect();const rows=[...document.querySelectorAll('.sn .snl>li>.snrow')];
                  return {w:t.width,subs:[...document.querySelectorAll('.snsub')].filter(x=>x.offsetParent!==null).length,rows:rows.length,lbl:rows.every(r=>r.querySelector('.sns').offsetParent!==null)}}""")
                check(rs["w"] < 100 and rs["subs"] == 0 and rs["lbl"], "(3) 768px: rail biểu tượng + nhãn ngắn %s" % rs)
                g = p.evaluate("()=>[...document.querySelectorAll('.sn .sngrp')].pop().dataset.sng")
                p.click("#sng-%s" % g); p.wait_for_timeout(120)
                r = p.evaluate("""g=>{const m=document.getElementById('snp-'+g),r=m.getBoundingClientRect();return {v:m.offsetParent!==null||getComputedStyle(m).display!=='none',l:r.left,r:r.right,t:r.top,b:r.bottom,
                   e:document.getElementById('sng-'+g).getAttribute('aria-expanded'),n:m.querySelectorAll('.snitem').length}}""", g)
                check(r["v"] and r["l"] >= 70 and r["r"] <= 768 and r["b"] <= 1000 and r["e"] == "true", "(3) 768px: flyout cạnh rail, không tràn %s" % r)
                p.keyboard.press("Escape"); p.wait_for_timeout(60)
                check(p.evaluate("g=>document.getElementById('sng-'+g).getAttribute('aria-expanded')", g) == "false" and focused(p) == g, "(3) Esc đóng flyout, trả focus")
                p.click("#sng-%s" % g); p.wait_for_timeout(80)
                tid = p.evaluate("g=>document.querySelector('#snp-'+g+' .snitem:not([aria-current])').dataset.id", g)
                p.click("#snp-%s [data-id='%s']" % (g, tid)); p.wait_for_timeout(200)
                check(p.evaluate("()=>curTab()") == tid and not p.evaluate("()=>!!document.querySelector('.sng.fly')"), "(3) chọn trang từ flyout")
                p.click("#sng-%s" % g); p.mouse.click(600, 900); p.wait_for_timeout(80)
                check(not p.evaluate("()=>!!document.querySelector('.sng.fly')"), "(3) bấm ra ngoài đóng flyout")
                single = p.evaluate("()=>{const b=document.querySelector('.sn .snlink:not([aria-current])');return b&&b.dataset.id}")
                if single:
                    p.click(".sn .snlink[data-id='%s']" % single); p.wait_for_timeout(200)
                    check(p.evaluate("()=>curTab()") == single, "(3) nhóm một trang vào thẳng")
            # (d) 360px
            p.set_viewport_size({"width": 360, "height": 740}); p.wait_for_timeout(100)
            check(no_hscroll(p), "(d) 360px không tràn ngang")
            if grouped:
                vis = p.evaluate("()=>{const b=document.querySelector('.ngphone');const r=b.getBoundingClientRect();return {v:b.offsetParent!==null,h:r.height,t:b.textContent,g:document.querySelector('.sn').offsetParent===null}}")
                cur = p.evaluate("()=>roleTabs().find(t=>t[0]===curTab())[1]")
                check(vis["v"] and vis["g"] and vis["h"] >= 44 and cur in vis["t"], "(d) nút Chức năng hiện tên trang (%s)" % cur)
                p.click(".ngphone"); p.wait_for_timeout(150)
                s = p.evaluate("""()=>{const d=document.getElementById('ngsheet');const sm=[...d.querySelectorAll('summary,.ngitem,.ngclose')].filter(x=>x.offsetParent!==null).map(x=>x.getBoundingClientRect().height);
                  const op=[...d.querySelectorAll('details[open]')].map(x=>x.dataset.ng);const cg=d.querySelector('.ngitem[aria-current=page]').closest('details').dataset.ng;
                  return {open:d.open,min:Math.min(...sm),op,cg,ov:getComputedStyle(d).overflowY,sw:document.documentElement.scrollWidth}}""")
                check(s["open"] and s["cg"] in s["op"] and s["min"] >= 44 and s["ov"] == "auto", "(d) sheet mở, nhóm hiện tại mở sẵn, vùng chạm ≥44 (min %.0f)" % s["min"])
                p.keyboard.press("Escape"); p.wait_for_timeout(100)
                check(not p.evaluate("()=>document.getElementById('ngsheet').open"), "(d) Esc đóng sheet")
                check(p.evaluate("()=>document.activeElement.classList.contains('ngphone')"), "(d) focus về nút Chức năng")
                p.click(".ngphone"); p.wait_for_timeout(100)
                p.mouse.click(180, 10); p.wait_for_timeout(100)
                check(not p.evaluate("()=>document.getElementById('ngsheet').open"), "(d) chạm nền đóng sheet")
                p.click(".ngphone"); p.click("#ngsheet .ngclose"); p.wait_for_timeout(100)
                check(not p.evaluate("()=>document.getElementById('ngsheet').open"), "(d) nút đóng")
                p.click(".ngphone")
                tgt = p.evaluate("()=>{const d=[...document.querySelectorAll('#ngsheet details:not([open])')][0];return d?d.dataset.ng:null}")
                if tgt:
                    p.click("#ngsheet details[data-ng='%s'] summary" % tgt)
                    tid = p.evaluate("g=>document.querySelector('#ngsheet details[data-ng=\"'+g+'\"] .ngitem').dataset.id", tgt)
                    p.click("#ngsheet [data-id='%s']" % tid); p.wait_for_timeout(250)
                    check(p.evaluate("()=>curTab()") == tid and not p.evaluate("()=>document.getElementById('ngsheet').open"), "(d) chọn trang từ sheet")
            check(not errs, "không lỗi console (tổng) %s" % errs[:3])
            ctx.close()
        # Xưởng soạn bài + Bài kiểm tra (98-v8.js vẽ qua NG.wrap) vẫn có điều hướng đầy đủ
        print("== trang do module khác vẽ")
        ctx, p, errs = new_page(br, url, 1280, 860)
        login(p, "admin", "admin123")
        for tid in ("studio", "quizzes", "exams"):
            p.evaluate("id=>{S.ptab=id;render()}", tid); p.wait_for_timeout(150)
            r = p.evaluate("()=>({n:document.querySelectorAll('.sn [data-act=ptab]').length,t:roleTabs().length,c:!!document.querySelector('.ngcrumb'),cur:(document.querySelector('.sn [aria-current=page]')||{}).dataset})")
            check(r["n"] == r["t"] and r["c"], "(6) %s: menu đầy đủ + đường dẫn %s" % (tid, r))
        check(not errs, "không lỗi console %s" % errs[:3])
        ctx.close()
        # học sinh: sidebar giữ bố cục, hàng menu cùng kiểu
        print("== học sinh")
        ctx, p, errs = new_page(br, url, 1280, 860)
        p.fill("#luser", "hs001"); p.fill("input[type=password]", "hs123"); p.keyboard.press("Enter")
        p.wait_for_function("()=>typeof S!=='undefined'&&S.who&&document.querySelector('#app header')"); p.wait_for_timeout(200)
        r = p.evaluate("""()=>{const b=document.querySelector('.progsw button[aria-pressed=true]');if(!b)return null;const cs=getComputedStyle(b);
          return {h:b.getBoundingClientRect().height,r:cs.borderTopLeftRadius,sn:!!document.querySelector('.sn'),bg:cs.backgroundColor,c:cs.color}}""")
        print("     ", r)
        check(r and abs(r["h"] - 44) < 1 and r["r"] == "12px" and not r["sn"], "(4) học sinh: hàng 44px, bo 12px, không có menu nhóm")
        check(not errs, "học sinh không lỗi console %s" % errs[:3])
        ctx.close()
        # (f) dark mode + (g) tab lạ + ảnh chụp admin
        print("== admin: tối / tab lạ / ảnh")
        for dark in (False, True):
            for name, w, h in (("desktop", 1280, 860), ("tablet", 800, 1000), ("phone", 360, 740)):
                ctx, p, errs = new_page(br, url, w, h, dark)
                login(p, "admin", "admin123")
                p.evaluate("()=>{S.ptab='exams';render()}")
                if name == "phone":
                    p.click(".ngphone")
                elif name == "tablet":
                    p.click("#sng-academic")
                p.wait_for_timeout(250)
                p.screenshot(path=os.path.join(OUT, "%s-%s.png" % (name, "toi" if dark else "sang")))
                if dark and name != "phone":
                    sel = "#snp-academic" if name == "tablet" else ".top"
                    bg = p.evaluate("s=>[getComputedStyle(document.querySelector('.top')).backgroundColor,getComputedStyle(document.querySelector(s)).backgroundColor,getComputedStyle(document.body).backgroundColor]", sel)
                    check(all(re.match(r"rgb\((\d+), (\d+), (\d+)", c) and sum(map(int, re.findall(r"\d+", c)[:3])) < 150 for c in bg), "(f) dark mode %s: nền tối %s" % (name, bg))
                check(not errs and no_hscroll(p), "ảnh %s %s không lỗi, không tràn" % (name, "tối" if dark else "sáng"))
                ctx.close()
        ctx, p, errs = new_page(br, url, 1280, 860)
        p.evaluate("()=>{const o=roleTabs;roleTabs=function(){return o().concat([['zzlab','Phòng thí nghiệm']])}}")
        login(p, "admin", "admin123")
        g = p.evaluate("()=>{const x=navGroupsFor(roleTabs());return x[x.length-1]}")
        check(g["label"] == "Khác" and [t[0] for t in g["tabs"]] == ["zzlab"], "(g) tab lạ vào nhóm Khác")
        check(p.evaluate("()=>!!document.querySelector('.sn [data-id=zzlab]')"), "(g) tab lạ có trong menu")
        ctx.close()
        if os.environ.get("NAV_SHOTS", "1") == "1":
            shots(br, url)
        br.close()
    srv.shutdown()
    print("\n%s (%d lỗi)" % ("ĐẠT" if not FAIL else "KHÔNG ĐẠT", len(FAIL)))
    with open(os.path.join(ROOT, "tests", "out", "walk_nav.result.json"), "w", encoding="utf-8") as f:
        json.dump({"name": "walk_nav", "ok": OKN[0], "total": OKN[0] + len(FAIL), "fail": FAIL, "sec": round(time.time() - t0, 1)}, f, ensure_ascii=False)
    sys.exit(1 if FAIL else 0)


SHOT_USERS = [("admin", "admin123", "users"), ("ht01", "ht123", None), ("gv01", "gv123", None), ("ph001", "ph123", None), ("hs001", "hs123", None)]


def shots(br, url):
    """Ảnh tests/out/nav2/: 5 vai trò × 1440×900, 1024×700 (sáng + tối), 768×1024, 390×844."""
    print("== ảnh nav2")
    for u, pwd, tab in SHOT_USERS:
        for tag, w, h, dark in (("1440", 1440, 900, False), ("1440-toi", 1440, 900, True), ("1024", 1024, 700, False), ("1024-toi", 1024, 700, True),
                                ("768", 768, 1024, False), ("390", 390, 844, False)):
            ctx, p, errs = new_page(br, url, w, h, dark)
            p.fill("#luser", u); p.fill("input[type=password]", pwd); p.keyboard.press("Enter")
            p.wait_for_function("()=>typeof S!=='undefined'&&S.who&&document.querySelector('#app header')"); p.wait_for_timeout(250)
            if tab:
                p.evaluate("id=>{S.ptab=id;render()}", tab); p.wait_for_timeout(150)
            if tag == "768" and p.evaluate("()=>!!document.querySelector('.sn .sngrp')"):
                p.evaluate("()=>{const c=document.querySelector('.sn .sngrp.on')||document.querySelector('.sn .sngrp');c.click()}"); p.wait_for_timeout(150)
            p.screenshot(path=os.path.join(SHOT, "%s-%s.png" % (u, tag)))
            check(not errs and no_hscroll(p), "ảnh %s %s không lỗi, không tràn %s" % (u, tag, errs[:2]))
            ctx.close()


if __name__ == "__main__":
    run()
