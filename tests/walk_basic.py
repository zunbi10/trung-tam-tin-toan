"""Hồi quy: mỗi vai trò đăng nhập, mở từng tab/trang chính, không lỗi console, trang có nội dung (và không tràn ngang ở 360px)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.sync_api import sync_playwright

ROLES = ["admin", "ht01", "gv01", "gv02", "ph001"]
STUDENT_VIEWS = [("home", None), ("home", "toan"), ("home", "tracks"), ("home", "skills"), ("me", None), ("games", None)]

def main():
    C = Checker("walk_basic")
    with sync_playwright() as pw:
        b = launch(pw)
        for width in (1280, 360):
            P = Page(b, width=width, height=860).open()
            for code in ROLES:
                P.login(code)
                tabs = P.ev("()=>roleTabs().map(x=>x[0])")
                bad = []; over = []
                for t in tabs:
                    btn = P.page.locator(f'nav.ptabs [data-act="ptab"][data-id="{t}"]')
                    if width == 1280 and btn.count():
                        btn.first.click(); P.page.wait_for_timeout(60)
                    else:
                        P.tab(t)
                    if P.ev("()=>curTab()") != t or len(P.text().strip()) < 40: bad.append(t)
                    if P.overflow() > 0: over.append((t, P.overflow()))
                C.check(not bad, f"{width}px {code}: mở được {len(tabs)} tab ({', '.join(tabs)})", bad)
                if width == 360: C.check(not over, f"360px {code}: không tràn ngang", over)
                C.check(not P.errors, f"{width}px {code}: không lỗi console", P.errors[:3]); P.errors.clear()
            for code in ("hs001", "hs006", "hs091"):
                P.login(code); bad = []; over = []
                for v, prog in STUDENT_VIEWS:
                    P.ev("(a)=>{S.prog=a[1];go(a[0])}", [v, prog])
                    if len(P.text().strip()) < 40: bad.append(v + ":" + str(prog))
                    if P.overflow() > 0: over.append((v, prog, P.overflow()))
                C.check(not bad, f"{width}px {code}: mở trang chủ, cây Toán, khoá kỹ năng, thư viện, góc của em, trò chơi", bad)
                if width == 360: C.check(not over, f"360px {code}: không tràn ngang", over)
                C.check(not P.errors, f"{width}px {code}: không lỗi console", P.errors[:3]); P.errors.clear()
            P.close()
        b.close()
    C.done()

if __name__ == "__main__":
    main()
