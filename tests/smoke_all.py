"""Hồi quy: mở MỌI bài trong kho (seed Toán/Tin/Tin kỹ năng + bài tự soạn đã phát hành), vẽ hết các bước + câu đố cuối,
không có ngoại lệ và không lỗi console. Chạy song song nhiều trang (mặc định 4), mỗi trang đi bài theo lô trong một page.evaluate."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.sync_api import sync_playwright

N = int(os.environ.get("SMOKE_PAGES", "4"))
WALK = """async (ids)=>{const bad=[];let steps=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  for(const id of ids){try{const L=lesById(id);if(!L){bad.push(id+': không có trong LESSONS');continue}
    openLesson(id);for(let s=0;s<=L.steps.length+1;s++){S.step=s;S.picked=null;render();steps++}
    S.picked=L.check.a;render();if(!document.querySelector('[data-act="finish"]'))bad.push(id+': không có nút Hoàn thành');
    }catch(e){bad.push(id+': '+(e&&e.message||e))}
    if(steps%200<12)await sleep(0)}
  S.view='home';S.prog=null;render();return {bad,steps}}"""

def main():
    C = Checker("smoke_all")
    with sync_playwright() as pw:
        b = launch(pw)
        P0 = Page(b).open(); P0.login("hs001")
        ids = P0.ev("()=>LESSONS.filter(l=>!l.preview&&!l.adultOnly).map(l=>l.id)")
        ext = P0.ev("()=>Object.keys(EXT.ldocs).length")
        errs = P0.ev("()=>EXT.errors.map(e=>e.id+': '+e.errs[0])")
        gv = P0.ev("()=>LESSONS.filter(l=>l.gv).map(l=>l.id)")
        C.check(len(ids) > 300, "kho bài nạp đủ (%d bài, %d doc)" % (len(ids), ext))
        C.check(not errs, "không bài nào lỗi định dạng khi nạp kho", errs[:5])
        C.check(len(gv) >= 1, "có bài tự soạn đã phát hành trong kho học sinh L6A", gv)
        P0.close()
        chunks = [ids[i::N] for i in range(N)]
        pages = []
        for ch in chunks:
            P = Page(b).open(); P.login("hs001"); pages.append((P, ch))
        t0 = time.time(); res = []
        # chạy đồng thời: gửi evaluate không chặn
        import asyncio
        handles = []
        for P, ch in pages:
            P.page.evaluate("(ids)=>{window.__smoke=null;(%s)(ids).then(r=>window.__smoke=r,e=>window.__smoke={bad:['lỗi: '+e],steps:0})}" % WALK, ch)
        for P, ch in pages:
            P.page.wait_for_function("()=>window.__smoke", polling=500, timeout=480000)
            res.append(P.ev("()=>window.__smoke"))
        bad = [x for r in res for x in r["bad"]]; steps = sum(r["steps"] for r in res)
        C.check(not bad, "mọi bài vẽ hết bước, có câu đố cuối (%d bài, %d bước, %.1fs)" % (len(ids), steps, time.time() - t0), bad[:8])
        cerr = [e for P, _ in pages for e in P.errors]
        C.check(not cerr, "không lỗi console", cerr[:5])
        for P, _ in pages: P.close()
        b.close()
    C.done()

if __name__ == "__main__":
    main()
