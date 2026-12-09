"""Kiểm thử điều hướng theo nhóm (js/96-navgroups.js). Chạy: python3 tests/walk_nav.py
Tự mở http.server cục bộ, chặn mọi request ngoài localhost, đăng nhập từng vai trò."""
import http.server, socketserver, threading, os, sys, functools, re
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out", "nav")
os.makedirs(OUT, exist_ok=True)
ROLES = [("admin", "admin123"), ("ht01", "ht123"), ("gv01", "gv123"), ("ph001", "ph123")]
FAIL = []


def check(ok, msg):
    print(("  ok  " if ok else "  FAIL ") + msg)
    if not ok:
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
    return p.evaluate("""()=>{const a=document.getElementById('app').cloneNode(true);a.querySelectorAll('.top,.ngbar,#navsheet,.sheet').forEach(x=>x.remove());
      return a.textContent.replace(/\\d+/g,'#').replace(/\\s+/g,' ').trim().slice(0,400)}""")


def run():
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
                menu_ids = p.evaluate("()=>[...document.querySelectorAll('.nggroups [data-act=ptab]')].map(b=>b.dataset.id)")
                sheet_ids = p.evaluate("()=>[...document.querySelectorAll('#ngsheet [data-act=ptab]')].map(b=>b.dataset.id)")
            else:
                menu_ids = sheet_ids = p.evaluate("()=>[...document.querySelectorAll('.ptabs [data-act=ptab]')].map(b=>b.dataset.id)")
            check(sorted(menu_ids) == sorted(tabs) and len(menu_ids) == len(set(menu_ids)), "(a) menu desktop = roleTabs %s" % tabs)
            check(sorted(sheet_ids) == sorted(tabs), "(a) sheet điện thoại = roleTabs")
            groups = p.evaluate("()=>navGroupsFor(roleTabs()).map(g=>g.label+': '+g.tabs.map(t=>t[0]).join(','))")
            print("     nhóm: " + " | ".join(groups))
            # (b) bấm từng mục
            for tid in tabs:
                p.evaluate("id=>{S.ptab=id;render()}", tid)
                p.wait_for_timeout(60)
                ref = main_text(p)
                p.evaluate("id=>{const t=roleTabs();S.ptab=t[0][0]===id?t[1][0]:t[0][0];render()}", tid)
                p.wait_for_timeout(60)
                if grouped:
                    gb = p.evaluate("id=>{const it=document.querySelector('.nggroups [data-act=ptab][data-id=\"'+id+'\"]');if(it.classList.contains('nggrp'))return null;return it.closest('li').querySelector('.nggrp').dataset.ng}", tid)
                    if gb:
                        p.click(".nggrp[data-ng='%s']" % gb)
                        p.wait_for_selector("#ngm-%s:popover-open" % gb)
                        p.click("#ngm-%s [data-id='%s']" % (gb, tid))
                    else:
                        p.click(".nggrp[data-id='%s']" % tid)
                else:
                    p.click(".ptabs [data-id='%s']" % tid)
                p.wait_for_timeout(250)
                cur = p.evaluate("()=>curTab()")
                ok = cur == tid and main_text(p) == ref
                if grouped:
                    ok = ok and p.evaluate("id=>!!document.querySelector('.nggroups [data-id=\"'+id+'\"][aria-current=page]')", tid) \
                        and p.evaluate("()=>document.querySelectorAll('.ngmenu:popover-open').length===0")
                check(ok, "(b) mục %s → đúng trang" % tid)
            check(not errs, "(b) không lỗi console %s" % errs[:3])
            if grouped:
                # (c) bàn phím
                g = p.evaluate("()=>document.querySelector('.nggrp[aria-controls]').dataset.ng")
                p.focus(".nggrp[data-ng='%s']" % g)
                p.keyboard.press("Enter")
                p.wait_for_timeout(80)
                st = p.evaluate("g=>({open:document.getElementById('ngm-'+g).matches(':popover-open'),exp:document.getElementById('ngb-'+g).getAttribute('aria-expanded'),f:document.activeElement.dataset.id,n:document.querySelectorAll('#ngm-'+g+' .ngitem').length})", g)
                check(st["open"] and st["exp"] == "true" and st["f"], "(c) Enter mở menu, focus mục đầu")
                first = st["f"]
                p.keyboard.press("ArrowDown")
                f2 = p.evaluate("()=>document.activeElement.dataset.id")
                check(f2 != first or st["n"] == 1, "(c) mũi tên xuống đi trong menu")
                p.keyboard.press("ArrowUp")
                check(p.evaluate("()=>document.activeElement.dataset.id") == first, "(c) mũi tên lên")
                p.evaluate("()=>render()")  # vẽ lại khi menu mở
                st2 = p.evaluate("g=>({open:document.getElementById('ngm-'+g).matches(':popover-open'),f:document.activeElement.dataset.id})", g)
                check(st2["open"] and st2["f"] == first, "(c) render() không làm kẹt/mất focus menu")
                p.keyboard.press("Escape")
                st3 = p.evaluate("g=>({open:document.getElementById('ngm-'+g).matches(':popover-open'),a:document.activeElement.id,exp:document.getElementById('ngb-'+g).getAttribute('aria-expanded')})", g)
                check(not st3["open"] and st3["a"] == "ngb-" + g and st3["exp"] == "false", "(c) Esc đóng, trả focus nút nhóm")
                gs = p.evaluate("()=>[...document.querySelectorAll('.nggrp[aria-controls]')].map(b=>b.dataset.ng)")
                if len(gs) > 1:
                    p.click(".nggrp[data-ng='%s']" % gs[0]); p.click(".nggrp[data-ng='%s']" % gs[1]); p.wait_for_timeout(80)
                    check(p.evaluate("()=>document.querySelectorAll('.ngmenu:popover-open').length") == 1, "(c) chỉ một menu mở")
                    p.mouse.click(1200, 820); p.wait_for_timeout(80)
                    check(p.evaluate("()=>document.querySelectorAll('.ngmenu:popover-open').length") == 0, "(c) bấm ra ngoài thì đóng")
                # nhớ trang cuối
                last = tabs[-1]
                p.evaluate("id=>document.querySelector('.nggroups [data-id=\"'+id+'\"]').click()", last)
                p.wait_for_timeout(100)
                stored = p.evaluate("()=>localStorage.getItem('tt.navlast.'+myRole())")
                p.evaluate("()=>{S.ptab=null}")
                check(stored == last and p.evaluate("()=>curTab()") == last, "(6) nhớ trang mở lần cuối")
            # (e) không tràn 1280 / 768
            check(no_hscroll(p), "(e) 1280px không tràn ngang")
            p.set_viewport_size({"width": 768, "height": 1000}); p.wait_for_timeout(100)
            check(no_hscroll(p), "(e) 768px không tràn ngang")
            if grouped:
                g = p.evaluate("()=>[...document.querySelectorAll('.nggrp[aria-controls]')].pop().dataset.ng")
                p.evaluate("g=>document.getElementById('ngb-'+g).scrollIntoView({inline:'end'})", g)
                p.click(".nggrp[data-ng='%s']" % g); p.wait_for_timeout(100)
                r = p.evaluate("g=>{const r=document.getElementById('ngm-'+g).getBoundingClientRect();return [r.left,r.right]}", g)
                check(r[0] >= 0 and r[1] <= 768, "(3) 768px: menu không tràn mép %s" % r)
                p.keyboard.press("Escape")
            # (d) 360px
            p.set_viewport_size({"width": 360, "height": 740}); p.wait_for_timeout(100)
            check(no_hscroll(p), "(d) 360px không tràn ngang")
            if grouped:
                vis = p.evaluate("()=>{const b=document.querySelector('.ngphone');const r=b.getBoundingClientRect();return {v:b.offsetParent!==null,h:r.height,t:b.textContent,g:document.querySelector('.nggroups').offsetParent===null}}")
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
                # chọn mục trong nhóm đang đóng
                p.click(".ngphone")
                tgt = p.evaluate("()=>{const d=[...document.querySelectorAll('#ngsheet details:not([open])')][0];return d?d.dataset.ng:null}")
                if tgt:
                    p.click("#ngsheet details[data-ng='%s'] summary" % tgt)
                    tid = p.evaluate("g=>document.querySelector('#ngsheet details[data-ng=\"'+g+'\"] .ngitem').dataset.id", tgt)
                    p.click("#ngsheet [data-id='%s']" % tid); p.wait_for_timeout(250)
                    check(p.evaluate("()=>curTab()") == tid and not p.evaluate("()=>document.getElementById('ngsheet').open"), "(d) chọn trang từ sheet")
            check(not errs, "không lỗi console (tổng) %s" % errs[:3])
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
                else:
                    p.click(".nggrp[data-ng='teach']")
                p.wait_for_timeout(250)
                p.screenshot(path=os.path.join(OUT, "%s-%s.png" % (name, "toi" if dark else "sang")))
                if dark and name == "desktop":
                    bg = p.evaluate("()=>[getComputedStyle(document.querySelector('.nggroups')).backgroundColor,getComputedStyle(document.querySelector('#ngm-teach')).backgroundColor,getComputedStyle(document.body).backgroundColor]")
                    check(all(re.match(r"rgb\((\d+), (\d+), (\d+)", c) and sum(map(int, re.findall(r"\d+", c)[:3])) < 150 for c in bg), "(f) dark mode: nền tối %s" % bg)
                check(not errs and no_hscroll(p), "ảnh %s %s không lỗi, không tràn" % (name, "tối" if dark else "sáng"))
                ctx.close()
        ctx, p, errs = new_page(br, url, 1280, 860)
        p.evaluate("()=>{const o=roleTabs;roleTabs=function(){return o().concat([['zzlab','Phòng thí nghiệm']])}}")
        login(p, "admin", "admin123")
        g = p.evaluate("()=>{const x=navGroupsFor(roleTabs());return x[x.length-1]}")
        check(g["label"] == "Khác" and [t[0] for t in g["tabs"]] == ["zzlab"], "(g) tab lạ vào nhóm Khác")
        check(p.evaluate("()=>!!document.querySelector('.nggroups [data-id=zzlab]')"), "(g) tab lạ có trong menu")
        ctx.close()
        br.close()
    srv.shutdown()
    print("\n%s (%d lỗi)" % ("ĐẠT" if not FAIL else "KHÔNG ĐẠT", len(FAIL)))
    sys.exit(1 if FAIL else 0)


if __name__ == "__main__":
    run()
