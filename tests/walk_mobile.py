"""Kiểm thử giao diện ĐIỆN THOẠI (v8.1): ngữ cảnh isMobile + hasTouch, 360×740 (và xoay ngang 740×360, dark).
- Gõ 10 ngón: chạm vùng luyện → ô #pracin được focus → gõ qua insert_text (sự kiện input) và keyboard.type, không đếm đôi.
- Bảng quản lý chính hiện dạng thẻ, không tràn; ô nhập ≥16px; Đăng xuất/chuông ≥44px; form Ghi nhận thu trong khung nhìn;
  .pfoot người lớn sát đáy; soạn bài / soạn đề / làm bài kiểm tra không tràn; xoay ngang; dark. Ảnh: tests/out/mobile/walk/.
v8.2: tab Mã/Kết quả + phím ký hiệu (Python/HTML), chữ nhãn fig ≥12px (tests/fig_check.js), chạm để phóng to, L7/L12/vùng chạm,
  đăng nhập không mất chữ khi vẽ lại, tương phản (tests/contrast.js), máy tính bảng. Ảnh: tests/out/mobile2/walk/.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from common import Page, Checker, launch
from playwright.sync_api import sync_playwright

class MPage(Page):
    def __init__(self, browser, width=360, height=740, dark=False):
        self.ctx = browser.new_context(viewport={"width": width, "height": height}, is_mobile=True, has_touch=True,
                                       device_scale_factor=1, locale="vi-VN", color_scheme="dark" if dark else "light")
        self.ctx.route("**/*", common._route)
        self.page = self.ctx.new_page(); self.errors = []
        self.page.on("console", self._console)
        self.page.on("pageerror", lambda e: self.errors.append("pageerror: " + str(e)))
        self.page.on("dialog", lambda d: (self.errors.append("dialog: " + d.message), d.dismiss()))

C = Checker("walk_mobile")
SMALL_INPUTS = """()=>[...document.querySelectorAll('#app input,#app select,#app textarea')].filter(e=>{const r=e.getBoundingClientRect();
  if(!r.width||!r.height||/^(hidden|checkbox|radio|range|color|file)$/.test(e.type)||e.closest('.simroot'))return false;return parseFloat(getComputedStyle(e).fontSize)<16}).map(e=>e.id||e.name||e.className).slice(0,5)"""

def shot(P, name):
    P.page.wait_for_timeout(120); d = os.path.join(common.OUT, "mobile", "walk"); os.makedirs(d, exist_ok=True)
    P.page.screenshot(path=os.path.join(d, name + ".png"))

def no_overflow(P, label):
    C.check(P.overflow() == 0, label + ": không tràn ngang", P.overflow())

def typing(P):
    C.section("Gõ 10 ngón trên điện thoại")
    P.login("hs001")
    P.ev("()=>openLesson('ty3')"); P.ev("()=>{S.step=2;S.prac={i:0,err:0};render()}")
    txt = P.ev("()=>curPracText()")
    C.check(P.page.locator('[data-act="prac-focus"]').is_visible(), "có nút “Chạm để gõ” trên màn cảm ứng")
    C.check("Chạm vào khung chữ" in P.text(), "hướng dẫn chạm để mở bàn phím")
    P.page.locator(".ptext").tap(); P.page.wait_for_timeout(150)
    C.check(P.ev("()=>document.activeElement&&document.activeElement.id") == "pracin", "chạm vùng luyện → ô nhập #pracin được focus")
    fs = P.ev("()=>{const i=document.getElementById('pracin');return [parseFloat(getComputedStyle(i).fontSize),i.getAttribute('autocapitalize'),i.getAttribute('autocorrect'),i.spellcheck,i.getAttribute('inputmode')]}")
    C.check(fs[0] >= 16 and fs[1] == "off" and fs[2] == "off" and fs[3] is False and fs[4] == "text", "ô nhập 16px, autocapitalize/autocorrect/spellcheck tắt, inputmode text", fs)
    P.page.keyboard.insert_text(txt[:3]); P.page.wait_for_timeout(60)
    pr = P.ev("()=>S.prac")
    C.check(pr["i"] == 3 and pr["err"] == 0, "gõ qua sự kiện input (insert_text) tính đúng 3 ký tự", pr)
    P.page.keyboard.type(txt[3:6]); P.page.wait_for_timeout(60)
    pr = P.ev("()=>S.prac")
    C.check(pr["i"] == 6 and pr["err"] == 0, "gõ qua keyboard.type (keydown) tính đúng, không đếm đôi", pr)
    P.page.keyboard.type("q"); pr = P.ev("()=>S.prac")
    C.check(pr["i"] == 6 and pr["err"] == 1, "phím sai đếm 1 lỗi", pr)
    # dispatch beforeinput/input thủ công (như bàn phím ảo Android)
    P.ev("""(ch)=>{const i=document.getElementById('pracin');const ev=new InputEvent('beforeinput',{inputType:'insertText',data:ch,cancelable:true,bubbles:true});
      if(i.dispatchEvent(ev)){i.value+=ch;i.dispatchEvent(new InputEvent('input',{inputType:'insertText',data:ch,bubbles:true}))}}""", txt[6])
    pr = P.ev("()=>S.prac")
    C.check(pr["i"] == 7, "beforeinput/input thủ công tính 1 ký tự", pr)
    # beforeinput không chặn được (ghép chữ) → xử lý theo giá trị ô
    P.ev("""(ch)=>{const i=document.getElementById('pracin');i.value+=ch;i.dispatchEvent(new InputEvent('input',{inputType:'insertText',data:ch,bubbles:true}))}""", txt[7])
    pr = P.ev("()=>S.prac")
    C.check(pr["i"] == 8 and P.ev("()=>document.getElementById('pracin').value") == "", "chỉ có sự kiện input (không beforeinput) vẫn tính đúng, ô được xoá", pr)
    C.check(P.ev("()=>document.activeElement.id") == "pracin", "focus giữ nguyên sau khi vẽ lại (bàn phím ảo không tắt)")
    # thu nhỏ khung nhìn như khi bàn phím ảo mở: dòng đang gõ vẫn trong tầm nhìn
    P.page.set_viewport_size({"width": 360, "height": 380}); P.page.keyboard.type(txt[8]); P.page.wait_for_timeout(120)
    r = P.ev("()=>{const c=document.querySelector('.ptext .pc')||document.querySelector('.ptext');const b=c.getBoundingClientRect();return [b.top,b.bottom,innerHeight]}")
    C.check(r[0] >= 0 and r[1] <= r[2], "khung nhìn thấp (bàn phím ảo): chữ đang gõ vẫn thấy", r)
    shot(P, "hs-ty3-keyboard"); P.page.set_viewport_size({"width": 360, "height": 740})
    P.page.keyboard.type(txt[9:]); pr = P.ev("()=>S.prac")
    C.check(pr["i"] == len(txt), "gõ hết bài → hoàn thành", pr)
    C.check(not P.ev("()=>document.getElementById('nextbtn')?false:document.querySelector('.pfoot [data-d=\"1\"]').disabled"), "nút “Xong bước này” bật")
    nb = P.ev("()=>{const f=document.querySelector('.pfoot'),n=document.querySelector('.navwrap');return [getComputedStyle(f).bottom,n?getComputedStyle(n).display:'none',f.getBoundingClientRect().bottom<=innerHeight]}")
    C.check(nb[0] == "0px" and nb[1] == "none" and nb[2], "thanh nút bài học dính đáy (bottom 0, ẩn thanh dưới trong bài), trong tầm", nb)
    shot(P, "hs-ty3-done")
    # bàn phím thật trên body (không focus ô) vẫn chạy
    P.ev("()=>{document.getElementById('pracin').blur();S.prac={i:0,err:0};render()}")
    P.page.keyboard.type(txt[:4]); pr = P.ev("()=>S.prac")
    C.check(pr["i"] == 4 and pr["err"] == 0, "bàn phím thật (document keydown, không focus ô) vẫn đúng", pr)
    # Phòng luyện gõ
    P.ev("()=>{const r=ROOM[0];go('roomplay',{roomSet:r.id,roomText:r.gen(),prac:{i:0,err:0}})}")
    t2 = P.ev("()=>S.roomText")
    P.page.locator('[data-act="prac-focus"]').tap(); P.page.keyboard.insert_text(t2[:5])
    C.check(P.ev("()=>S.prac.i") == 5, "Phòng luyện gõ: nút “Chạm để gõ” + insert_text", P.ev("()=>S.prac"))
    shot(P, "hs-roomplay")
    # Telex máy ảo vẫn đúng với bàn phím thật
    P.ev("()=>{go('home')}")
    C.check(P.ev("()=>document.activeElement.id") != "pracin", "rời bài gõ → ô #pracin bỏ focus")
    C.check(P.ev("()=>telexText('Vieejt')") == "Việt", "Telex (máy ảo) không đổi")

def staff(P):
    C.section("Bảng quản lý dạng thẻ, ô nhập, vùng chạm")
    P.login("admin")
    hdr = P.ev("()=>['[data-act=logout]','.bellbtn'].map(s=>{const e=[...document.querySelectorAll(s)].find(x=>x.offsetParent);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})")
    C.check(all(x and x[0] >= 44 and x[1] >= 44 for x in hdr), "Đăng xuất và chuông ≥44×44", hdr)
    for tab, sel in [("users", ".usertab"), ("admis", "#adm-table"), ("fees", "#fee-table"), ("rcards", "#rc-table"), ("quizzes", ".qatab"), ("studio", ".autab, #au-lib table")]:
        P.tab(tab); P.page.wait_for_timeout(80)
        if tab == "studio": P.ev("()=>{AU().mode='list';render()}")
        info = P.ev("""(s)=>{const t=document.querySelector(s);if(!t)return null;const tr=t.querySelector('tbody tr');const td=tr&&tr.querySelector('td[data-label]:not(:first-child):not([data-label=""])');
          return {tr:tr?getComputedStyle(tr).display:null,lab:td?getComputedStyle(td,'::before').content:null,w:Math.round(t.getBoundingClientRect().right)}}""", sel)
        ok = info and info["tr"] == "block" and info["lab"] not in (None, "none", "normal") and info["w"] <= 360
        C.check(ok, f"{tab}: bảng hiện dạng thẻ có nhãn cột, không tràn", info)
        no_overflow(P, tab)
        si = P.ev(SMALL_INPUTS)
        C.check(not si, f"{tab}: ô nhập ≥16px", si)
        shot(P, f"admin-{tab}")
    # kho bài gốc (giáo viên)
    P.tab("fees")
    P.page.locator('[data-act="op-fee-pay"]').first.tap(); P.page.wait_for_timeout(200)
    r = P.ev("()=>{const f=document.querySelector('#oppaybox');if(!f)return null;const b=f.getBoundingClientRect();return [b.left,b.right,b.top,innerWidth,!!f.closest('table')]}")
    C.check(r and r[0] >= 0 and r[1] <= r[3] and r[2] < 740 and not r[4], "form Ghi nhận thu ngoài bảng, nằm trong khung nhìn", r)
    shot(P, "admin-feepay")
    P.tab("hq"); P.page.wait_for_timeout(80)
    P.ev("()=>document.querySelectorAll('.actchart details').forEach(d=>d.open=true)"); P.ev("()=>tableFilters()")
    mg = P.ev("()=>{const i=document.querySelector('.actchart .tfq .i');return i?Math.round(i.getBoundingClientRect().width):18}")
    C.check(mg <= 20, "kính lúp ở Tổng quan không phình (≤20px)", mg)
    no_overflow(P, "Tổng quan (mở Xem dạng bảng)")
    C.section("Soạn đề / kết quả / soạn bài")
    P.tab("quizzes"); P.ev("()=>{QA().mode='list';render()}")
    P.page.locator('[data-act="qa-newquiz"]').first.tap(); P.page.wait_for_timeout(100)
    no_overflow(P, "trình soạn đề"); C.check(not P.ev(SMALL_INPUTS), "trình soạn đề: ô nhập ≥16px", P.ev(SMALL_INPUTS))
    sv = P.ev("()=>{const b=document.querySelector('[data-act=qa-save]');const r=b.getBoundingClientRect();return [r.right<=innerWidth,r.height]}")
    C.check(sv[0] and sv[1] >= 44, "nút Lưu đề trong tầm, cao ≥44", sv)
    shot(P, "admin-qaedit")
    P.ev("()=>{QA().mode='list';render();const b=document.querySelector('[data-act=qa-res]');b&&b.click()}"); P.page.wait_for_timeout(100)
    no_overflow(P, "kết quả đề"); shot(P, "admin-qares")
    P.tab("studio"); P.ev("()=>{AU().mode='list';render()}")
    P.page.locator('[data-act="au-new"]').first.tap(); P.page.wait_for_timeout(100)
    no_overflow(P, "trình soạn bài"); C.check(not P.ev(SMALL_INPUTS), "trình soạn bài: ô nhập ≥16px", P.ev(SMALL_INPUTS))
    sv = P.ev("()=>{const b=document.querySelector('[data-act=au-save]');const r=b.getBoundingClientRect();return [r.left>=0&&r.right<=innerWidth,r.height]}")
    C.check(sv[0] and sv[1] >= 44, "nút Lưu bài trong tầm, cao ≥44", sv)
    shot(P, "admin-aunew")
    # Xưởng JSON cũ: ô tìm + hiện thêm
    P.ev("()=>{AU().legacy=true;render()}"); P.page.wait_for_timeout(100)
    n = P.ev("()=>document.querySelectorAll('.studio .stlist .strow').length")
    C.check(0 < n <= 40, "Xưởng JSON cũ: chỉ vẽ một trang (≤40 hàng)", n)
    P.page.fill("#st-q", "zzzkhongco"); P.page.wait_for_timeout(100)
    C.check("Không có bài khớp" in P.text(), "Xưởng JSON cũ: ô tìm lọc được")
    P.ev("()=>{ST().q='';ST().lim=30;AU().legacy=false;render()}")

def teacher(P):
    C.section("Giáo viên: tab con, điểm danh")
    P.login("gv01"); P.tab("class")
    P.ev("()=>{const b=document.querySelector('[data-act=tc-sub][data-id=attendance]');b&&b.click()}"); P.page.wait_for_timeout(100)
    sm = P.ev("()=>[...document.querySelectorAll('.subtabs button,.attopts .attb')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).length")
    C.check(sm == 0, "tab con + nút điểm danh ≥44px", sm)
    no_overflow(P, "điểm danh"); shot(P, "gv-attendance")
    P.tab("studio"); P.ev("()=>{AU().mode='list';render()}")
    info = P.ev("()=>{const t=document.querySelector('#au-lib table');if(!t)return 'none';const tr=t.querySelector('tbody tr');return tr?getComputedStyle(tr).display:'empty'}")
    C.check(info in ("block", "empty", "none"), "kho bài gốc dạng thẻ", info)
    no_overflow(P, "danh sách bài của tôi"); shot(P, "gv-studio")

def student_quiz(P):
    C.section("Học sinh làm bài kiểm tra có đồng hồ / ôn tập")
    P.login("hs001")
    ids = P.ev("()=>Object.values(QZ).filter(q=>(q.classIds||[]).includes('L6A')).map(q=>[q.id,q.kind])")
    for qid, kind in ids[:2]:
        P.ev("(id)=>qzOpen(id)", qid); P.page.wait_for_timeout(80); shot(P, f"hs-quiz-{kind}-open")
        b = P.page.locator('[data-act="qz-start"]:not([disabled])')
        if b.count(): b.first.tap(); P.page.wait_for_timeout(150)
        no_overflow(P, f"làm bài {kind}")
        si = P.ev(SMALL_INPUTS); C.check(not si, f"làm bài {kind}: ô nhập ≥16px", si)
        shot(P, f"hs-quiz-{kind}")
    C.check(len(ids) > 0, "có đề cho lớp 6A", ids)

def adult(P):
    C.section("Người lớn: .pfoot sát đáy")
    P.login("nl001", "nl123")
    P.ev("()=>openLesson('pc1')"); P.ev("()=>{S.step=2;render()}"); P.page.wait_for_timeout(100)
    nb = P.ev("()=>{const r=document.querySelector('.pfoot').getBoundingClientRect();return [Math.round(r.bottom),innerHeight,document.documentElement.dataset.mode]}")
    C.check(abs(nb[0] - nb[1]) <= 1 and nb[2] == "adult", ".pfoot người lớn sát đáy", nb)
    shot(P, "nl-pc1")

# ---------------- v8.2 ----------------
def shot2(P, name):
    P.page.wait_for_timeout(120); d = os.path.join(common.OUT, "mobile2", "walk"); os.makedirs(d, exist_ok=True)
    P.page.screenshot(path=os.path.join(d, name + ".png"))

def box(P, sel):
    return P.ev("(s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]}", sel)

def ed_state(P):
    return P.ev("()=>{const e=document.getElementById('ed');return {v:e.value,ss:e.selectionStart,act:document.activeElement===e}}")

def ide(P):
    C.section("v8.2 · Bài Python / HTML: tab Mã–Kết quả, hàng phím ký hiệu")
    P.login("hs001")
    P.ev("()=>{openLesson('py1');S.step=2;render()}")
    tabs = P.ev("()=>[...document.querySelectorAll('.idetabs [role=tab]')].map(b=>[b.textContent.trim(),b.getAttribute('aria-selected'),Math.round(b.getBoundingClientRect().height)])")
    C.check(len(tabs) == 2 and tabs[0][0] == "Mã" and tabs[0][1] == "true" and tabs[1][0].startswith("Kết quả") and min(t[2] for t in tabs) >= 44, "có hai tab Mã / Kết quả (≥44px), mặc định Mã", tabs)
    vis = P.ev("()=>['.ide .edcol','.ide .outcol'].map(s=>getComputedStyle(document.querySelector(s)).display!=='none')")
    C.check(vis == [True, False], "tab Mã: chỉ hiện khung mã", vis)
    ea = P.ev("()=>{const e=document.getElementById('ed'),c=getComputedStyle(e);return [parseFloat(c.fontSize),/mono|Consolas/i.test(c.fontFamily),e.getAttribute('autocapitalize'),e.getAttribute('autocorrect'),e.spellcheck]}")
    C.check(ea[0] >= 16 and ea[1] and ea[2] == "off" and ea[3] == "off" and ea[4] is False, "ô mã monospace 16px, tắt autocapitalize/autocorrect/spellcheck", ea)
    keys = P.ev("()=>[...document.querySelectorAll('.symbar [data-sym]')].map(b=>{const r=b.getBoundingClientRect();return [b.dataset.sym,Math.round(r.width),Math.round(r.height)]})")
    want = ["    ", "(", ")", "[", "]", "{", "}", ":", '"', "'", "=", "+", "-", "*", "/", "<", ">", "#", "_", ",", "."]
    C.check([k[0] for k in keys] == want, "hàng phím Python đủ: Tab ( ) [ ] { } : \" ' = + - * / < > # _ , .", [k[0] for k in keys])
    C.check(all(k[1] >= 44 and k[2] >= 44 for k in keys), "mỗi phím ký hiệu ≥44×44", [k for k in keys if k[1] < 44 or k[2] < 44][:3])
    sc = P.ev("()=>{const s=document.querySelector('.symbar');return [s.scrollWidth>s.clientWidth,getComputedStyle(s).overflowX]}")
    C.check(sc[0] and sc[1] == "auto", "hàng phím cuộn ngang được", sc)
    P.page.locator("#ed").tap(); P.ev("()=>{const e=document.getElementById('ed');e.focus();e.setSelectionRange(6,6)}")
    before = ed_state(P)["v"]
    P.page.locator(".symbar [data-sym='(']").tap(); P.page.wait_for_timeout(60)
    st = ed_state(P)
    C.check(st["v"] == before[:6] + "(" + before[6:] and st["ss"] == 7 and st["act"], "chạm “(” chèn đúng tại con trỏ, con trỏ sau ký tự, ô mã giữ focus", st)
    P.page.locator(".symbar [data-sym='    ']").tap(); P.page.locator(".symbar [data-sym=':']").tap(); P.page.wait_for_timeout(60)
    st = ed_state(P)
    C.check(st["v"] == before[:6] + "(    :" + before[6:] and st["ss"] == 12 and st["act"], "Tab chèn 4 dấu cách, “:” tiếp theo đúng chỗ", st)
    C.check(P.ev("()=>S.code[S.les+'-'+S.step]") == st["v"], "mã đã sửa được lưu (S.code)")
    # vùng chọn bị thay thế
    P.ev("()=>{const e=document.getElementById('ed');e.setSelectionRange(0,5)}"); P.page.locator(".symbar [data-sym='#']").tap()
    st = ed_state(P); C.check(st["v"].startswith("#") and st["ss"] == 1, "chọn một đoạn rồi chạm “#” → thay đoạn đã chọn", st["v"][:12])
    kbar = P.ev("()=>{const s=document.querySelector('.symbar');const r=s.getBoundingClientRect();return [getComputedStyle(s).position,Math.round(r.bottom),innerHeight]}")
    C.check(kbar[0] == "fixed" and abs(kbar[1] - kbar[2]) <= 1, "đang gõ: hàng phím bám đáy khung nhìn (trên bàn phím ảo)", kbar)
    shot2(P, "py-code-symbar")
    P.page.locator("#ed").evaluate("e=>e.blur()")
    P.ev("()=>{delete S.code[S.les+'-'+S.step];render()}")
    P.page.locator("[data-act=run]").first.tap(); P.page.wait_for_timeout(400)
    st = P.ev("()=>({tab:document.querySelector('#idt-out').getAttribute('aria-selected'),out:getComputedStyle(document.querySelector('.ide .outcol')).display,code:getComputedStyle(document.querySelector('.ide .edcol')).display,bad:!document.querySelector('.idebad').hidden,txt:document.getElementById('pyout').textContent})")
    C.check(st["tab"] == "true" and st["out"] != "none" and st["code"] == "none", "bấm ▶ Chạy → tự chuyển sang tab Kết quả", st)
    C.check(st["bad"] and "Chưa tải được Python" in st["txt"], "lỗi (không tải được Python khi không mạng) hiện rõ: nhãn “Có lỗi” trên tab + dòng lỗi", st["txt"][:60])
    shot2(P, "py-out-error")
    P.page.locator("#idt-code").tap()
    C.check(P.ev("()=>getComputedStyle(document.querySelector('.ide .edcol')).display") != "none", "chạm tab Mã → quay lại khung mã")
    no_overflow(P, "bài Python 360")
    # Web
    P.ev("()=>{openLesson('wb1');S.step=2;render()}")
    tabs = P.ev("()=>[...document.querySelectorAll('.idetabs [role=tab]')].map(b=>b.textContent.trim())")
    C.check(tabs[:1] == ["Mã"] and tabs[1].startswith("Xem trước"), "bài HTML: tab Mã / Xem trước", tabs)
    keys = P.ev("()=>[...document.querySelectorAll('.symbar [data-sym]')].map(b=>b.dataset.sym)")
    C.check(keys[1:] == ["<", ">", "/", "=", '"', "{", "}", ";", ":", "#", "."], "hàng phím HTML: < > / = \" { } ; : # .", keys)
    P.ev("()=>{const e=document.getElementById('ed');e.focus();e.setSelectionRange(e.value.length,e.value.length)}")
    for k in ["<", "/"]: P.page.locator(f".symbar [data-sym='{k}']").tap()
    st = ed_state(P); C.check(st["v"].endswith("</") and st["act"], "HTML: chèn “</” cuối mã, giữ focus", st["v"][-6:])
    P.page.locator("#ed").evaluate("e=>e.blur()")
    P.page.locator("#idt-out").tap(); P.page.wait_for_timeout(80)
    pv = P.ev("()=>{const w=document.getElementById('webprev');return [getComputedStyle(document.querySelector('.ide .outcol')).display,Math.round(w.getBoundingClientRect().height),!!(w.shadowRoot&&w.shadowRoot.querySelector('h1'))]}")
    C.check(pv[0] != "none" and pv[1] > 100 and pv[2], "tab Xem trước hiện trang web", pv)
    shot2(P, "web-preview")

def ide_desktop(b):
    C.section("v8.2 · Desktop giữ bố cục hai cột")
    P = Page(b, 1280, 900).open(); P.login("hs001"); P.ev("()=>{openLesson('py1');S.step=2;render()}")
    r = P.ev("()=>{const a=document.querySelector('.ide .edcol').getBoundingClientRect(),o=document.querySelector('.ide .outcol').getBoundingClientRect(),t=document.querySelector('.idetabs'),s=document.querySelector('.symbar');return [Math.round(a.top)===Math.round(o.top)&&o.left>a.right-1,getComputedStyle(t).display,getComputedStyle(s).display]}")
    C.check(r == [True, "none", "none"], "desktop: hai cột cạnh nhau, không tab, không hàng phím", r)
    C.check(not P.errors, "desktop: không lỗi console", P.errors[:3]); P.close()

FIG_JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "fig_check.js"), encoding="utf-8").read()
def figs(P):
    C.section("v8.2 · Chữ nhãn hình fig ≥12px ở 360px, không chồng chữ")
    P.login("hs001")
    w = P.ev("()=>document.querySelector('#app main, #app').getBoundingClientRect().width") - 32 - 18
    base = P.ev(FIG_JS, {"width": w, "max": 200, "fit": False})
    after = P.ev(FIG_JS, {"width": w, "max": 200})
    kinds = after["kinds"]
    C.check(after["n"] >= 30 and len([k for k in kinds if k != "khác"]) >= 7, "kiểm ≥30 hình mẫu đủ loại (tam giác, đường tròn, hệ trục, đồ thị, cột, quạt, đoạn thẳng, hình khối)", kinds)
    small_b = sum(1 for r in base["rows"] if r["minFs"] < 11.95); small_a = [r for r in after["rows"] if r["minFs"] < 11.95]
    print("    trước: %d/%d hình có chữ <12px; sau: %d" % (small_b, base["n"], len(small_a)))
    C.check(not small_a, "mọi hình: chữ hiển thị ≥12px", [(r["i"], r["kind"], r["minFs"]) for r in small_a[:5]])
    ov = [r for r in after["rows"] if r["overlap"]]
    C.check(not ov, "không chữ chồng chữ", [(r["i"], r["kind"], r["bad"]) for r in ov[:5]])
    out = [r for r in after["rows"] if r["outside"]]
    C.check(not out, "không chữ ra ngoài khung hình", [(r["i"], r["kind"], r["bad"]) for r in out[:5]])
    nb, na = sum(1 for r in base["rows"] if r["onLine"]), sum(1 for r in after["rows"] if r["onLine"])
    C.check(na <= nb, "chữ đè nét không tăng so với cỡ gốc (%d → %d; còn lại là tâm O/trọng tâm G nằm trên giao điểm)" % (nb, na))
    # trang thật: Sổ tay
    P.ev("()=>go('handbook')"); P.page.wait_for_timeout(200)
    m = P.ev("()=>{let mn=99;document.querySelectorAll('#app svg.fig text').forEach(t=>{const f=parseFloat(getComputedStyle(t).fontSize)*Math.abs(t.getScreenCTM().a);if(f<mn)mn=f});return Math.round(mn*10)/10}")
    C.check(m >= 11.95, "Sổ tay (trang thật, 360px): chữ nhãn hình nhỏ nhất ≥12px", m)
    no_overflow(P, "Sổ tay"); shot2(P, "handbook-fig")

def zoom(P):
    C.section("v8.2 · Chạm để phóng to hình")
    P.ev("()=>go('handbook')"); P.page.wait_for_timeout(150)
    zb = P.page.locator("#app .zoombtn").first
    lab = zb.get_attribute("aria-label")
    C.check(lab and lab.startswith("Chạm để phóng to"), "nút phóng to có nhãn “Chạm để phóng to…” cho trình đọc màn hình", lab)
    C.check((box(P, "#app .zoombtn") or [0])[0] >= 44, "biểu tượng phóng to ở góc, vùng chạm ≥44px", box(P, "#app .zoombtn"))
    zb.scroll_into_view_if_needed(); zb.tap(); P.page.wait_for_timeout(150)
    d = P.ev("()=>{const d=document.getElementById('zoomdlg');const s=d&&d.querySelector('.zinner svg');return d?[d.open,!!s,Math.round(s.getBoundingClientRect().width),d.querySelector('.zscroll').clientWidth]:null}")
    C.check(d and d[0] and d[1] and d[2] >= d[3] - 40, "mở hộp thoại toàn màn hình có hình vừa bề ngang", d)
    w0 = d[2]; P.page.locator("#zoomdlg [data-z='1']").tap(); P.page.locator("#zoomdlg [data-z='1']").tap(); P.page.wait_for_timeout(60)
    w1 = P.ev("()=>{const s=document.querySelector('#zoomdlg .zinner svg'),c=document.querySelector('#zoomdlg .zscroll');return [Math.round(s.getBoundingClientRect().width),c.scrollWidth>c.clientWidth,getComputedStyle(c).overflow]}")
    C.check(w1[0] > w0 * 1.8 and w1[1] and w1[2] == "auto", "nút + phóng to, khung cuộn được (overflow auto)", [w0, w1])
    shot2(P, "zoom-open")
    P.page.locator("#zoomdlg [data-z='-1']").tap()
    P.page.keyboard.press("Escape"); P.page.wait_for_timeout(80)
    st = P.ev("()=>[document.getElementById('zoomdlg').open,document.activeElement&&document.activeElement.classList.contains('zoombtn')]")
    C.check(st == [False, True], "Esc đóng, focus trả về nút phóng to", st)
    P.page.locator("#app .zoombtn").first.tap(); P.page.locator("#zoomdlg .zclose").tap(); P.page.wait_for_timeout(60)
    st = P.ev("()=>[document.getElementById('zoomdlg').open,document.activeElement&&document.activeElement.classList.contains('zoombtn')]")
    C.check(st == [False, True], "nút ✕ đóng, trả focus", st)
    P.page.locator("#app .zoombtn").first.tap(); P.page.wait_for_timeout(60)
    P.page.mouse.click(10, 700); P.page.wait_for_timeout(60)
    C.check(P.ev("()=>document.getElementById('zoomdlg').open") is False, "chạm nền (ngoài hình) đóng hộp thoại")
    # hình vẽ tay (.ill) trong bài học: chạm vào hình
    P.ev("()=>{openLesson('py1');S.step=0;render()}"); P.page.wait_for_timeout(100)
    n = P.ev("()=>document.querySelectorAll('#app .zhost svg.ill').length")
    C.check(n >= 1, "hình vẽ tay trong bài học có nút phóng to", n)
    P.page.locator("#app .zhost svg.ill").first.tap(); P.page.wait_for_timeout(100)
    C.check(P.ev("()=>{const d=document.getElementById('zoomdlg');return d.open&&!!d.querySelector('svg.ill')}"), "chạm vào hình vẽ tay → mở phóng to")
    shot2(P, "zoom-ill"); P.page.keyboard.press("Escape")

def taps(P):
    C.section("v8.2 · L7, L12, vùng chạm còn sót")
    P.login("admin"); P.tab("reports"); P.page.wait_for_timeout(100)
    r = P.ev("()=>{const b=document.getElementById('rp-name'),n=document.querySelector('.rpnav');if(!b)return null;const bb=b.getBoundingClientRect(),bt=[...n.querySelectorAll('button')].map(x=>x.getBoundingClientRect());return [Math.round(bb.height),bt.every(x=>Math.abs(x.top+x.height/2-(bb.top+bb.height/2))<3),bt.map(x=>Math.round(x.height))]}")
    C.check(r and r[0] <= 24 and r[1] and min(r[2]) >= 44, "L7 Báo cáo: chuỗi ngày một dòng, nút ‹ › cùng hàng, ≥44px", r)
    no_overflow(P, "Báo cáo"); shot2(P, "admin-reports")
    P.tab("hq"); P.ev("()=>{document.querySelectorAll('.actchart details').forEach(d=>d.open=true)}"); P.page.wait_for_timeout(80)
    lb = P.ev("()=>[...document.querySelectorAll('#app .linkbtn')].filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().height))")
    C.check(lb and min(lb) >= 44, "nút dạng chữ (.linkbtn) ≥44px", lb[:6])
    P.login("hs001"); P.ev("()=>go('me')"); P.page.wait_for_timeout(80)
    r = P.ev("()=>{const a=document.querySelector('.mebig .avsvg').getBoundingClientRect(),p=[...document.querySelectorAll('.progsw [aria-pressed=true],.progsw [aria-current=page]')].filter(e=>e.offsetParent).length,it=document.querySelector('.me .items');return [Math.round(a.width),p,Math.round(it.getBoundingClientRect().top)]}")
    C.check(r[0] <= 120 and r[1] == 0 and r[2] < 740, "L12 Góc của em: ảnh đại diện ≤120px, thanh dưới không đánh dấu môn, đồ trang trí thấy ngay", r)
    shot2(P, "hs-me")
    P.ev("()=>go('handbook')"); P.page.wait_for_timeout(80)
    a = P.ev("()=>[...document.querySelectorAll('#app :is(ul,ol)>li>a[href]')].filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().height))")
    C.check(not a or min(a) >= 44, "liên kết chữ trong danh sách ≥44px", a[:6])
    lid = P.ev("()=>{const L=LESSONS.find(l=>l.steps&&l.steps.some(s=>s.mnum));return L?[L.id,L.steps.findIndex(s=>s.mnum)+1]:null}")
    if lid:
        P.ev("(a)=>{openLesson(a[0]);S.step=a[1];render()}", lid)
        h = box(P, "label[for=mnin]"); C.check(h and h[1] >= 44, "nhãn ô “Đáp số của em” ≥44px", h)
    P.login("nl001", "nl123"); P.ev("()=>openLesson('pc1')"); P.ev("()=>{S.step=1;render()}")
    h = box(P, ".spk"); C.check(h and h[1] >= 44, "nút “Đọc to” ≥44px", h)
    v = P.ev("()=>[...document.querySelectorAll('[data-act=voice]')].filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().height))")
    C.check(not v or min(v) >= 44, "nút chọn giọng đọc ≥44px", v)
    shot2(P, "nl-pc1-speak")

def login_race(b):
    C.section("v8.2 · Đăng nhập: gõ ngay khi trang vừa hiện, dữ liệu còn nạp → không mất chữ")
    for attempt in range(1):
        P = MPage(b)
        # làm chậm phần dữ liệu nạp sau (onSnapshot/users) bằng cách vẽ lại liên tục trong lúc gõ — như khi dữ liệu về từng đợt
        P.page.goto(common.base_url()); P.page.wait_for_selector("#luser", state="attached")
        P.ev("()=>{window.__rn=0;const r=render;window.__iv=setInterval(()=>{try{render();window.__rn++}catch(e){}},60)}")
        foc = lambda s: P.ev("(s)=>document.querySelector(s).focus()", s)  # vẽ lại liên tục → tap() không chờ được phần tử "đứng yên"
        foc("#luser"); P.page.keyboard.type("hs001", delay=45)
        foc("#lpass"); P.page.keyboard.type("hs1", delay=45)
        P.ev("()=>{document.querySelector('[data-act=peek]').click();document.getElementById('lpass').focus()}"); P.page.keyboard.type("23", delay=45)
        st = P.ev("()=>{const u=document.getElementById('luser'),p=document.getElementById('lpass');return {u:u.value,p:p.value,pt:p.type,act:document.activeElement&&document.activeElement.id,ss:p.selectionStart,rn:window.__rn}}")
        P.ev("()=>clearInterval(window.__iv)")
        if attempt == 0:
            C.check(st["rn"] >= 5, "trang được vẽ lại nhiều lần trong lúc gõ", st["rn"])
            C.check(st["u"] == "hs001" and st["p"] == "hs123", "không mất chữ đã gõ (mã + mật khẩu)", st)
            C.check(st["pt"] == "text" and st["act"] == "lpass" and st["ss"] == 5, "giữ trạng thái Hiện mật khẩu, focus và vị trí con trỏ", st)
            P.page.locator('form[data-form="login"] button[type=submit]').tap()
            P.page.wait_for_function("()=>S.who&&document.querySelector('#app header')", timeout=5000)
            C.check(True, "đăng nhập được ngay lần đầu (không cần thử lại)")
        # gõ ngay trong lúc trang tải (không chờ load), không vẽ lại nhân tạo
        P.close()
    P = MPage(b); P.page.goto(common.base_url(), wait_until="commit"); P.page.wait_for_selector("#luser")
    P.page.locator("#luser").type("gv01", delay=30); P.page.wait_for_load_state("load"); P.page.wait_for_timeout(600)
    C.check(P.ev("()=>document.getElementById('luser').value") == "gv01", "gõ ngay khi ô vừa hiện (trang còn tải dữ liệu): chữ còn nguyên sau khi tải xong")
    # sai mật khẩu: mật khẩu xoá như cũ, mã giữ nguyên
    P.page.fill("#lpass", "sai"); P.page.locator('form[data-form="login"] button[type=submit]').tap(); P.page.wait_for_timeout(300)
    st = P.ev("()=>[document.getElementById('luser').value,document.getElementById('lpass').value,!!document.getElementById('lerr')]")
    C.check(st == ["gv01", "", True], "đăng nhập sai: báo lỗi, giữ mã, xoá mật khẩu", st)
    P.close()

CONTRAST_JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "contrast.js"), encoding="utf-8").read()
CONTRAST_SCREENS = [
    ("admin", "sheet Chức năng", "()=>{S.ptab='users';go('parent');const b=document.querySelector('.ngphone');b&&b.click()}"),
    ("admin", "thẻ bảng Người dùng", "()=>{const d=document.querySelector('[popover]:popover-open');try{d&&d.hidePopover()}catch(e){};S.navMore=false;S.ptab='users';go('parent')}"),
    ("admin", "trình soạn đề", "()=>{S.ptab='quizzes';go('parent');QA().mode='list';render();const b=document.querySelector('[data-act=qa-newquiz]');b&&b.click()}"),
    ("admin", "trình soạn bài", "()=>{S.ptab='studio';go('parent');AU().mode='list';render();const b=document.querySelector('[data-act=au-new]');b&&b.click()}"),
    ("admin", "Tổng quan", "()=>{S.ptab='hq';go('parent')}"),
    ("hs001", "trang chủ học sinh", "()=>go('home')"),
    ("hs001", "làm bài kiểm tra", "()=>{const q=Object.values(QZ).find(q=>(q.classIds||[]).includes('L6A'));qzOpen(q.id);const b=document.querySelector('[data-act=qz-start]:not([disabled])');b&&b.click()}"),
    ("hs001", "bài Python", "()=>{openLesson('py1');S.step=2;render()}"),
    ("ph001", "phụ huynh", "()=>go('parent')"),
    ("gv01", "giáo viên", "()=>go('parent')"),
]
def contrast(b):
    C.section("v8.2 · Tương phản chữ/nền (giao diện tối + sáng, 390px)")
    for dark in (True, False):
        P = MPage(b, 390, 844, dark=dark).open(); cur = None
        for who, name, js in CONTRAST_SCREENS:
            if who != cur: P.login(who); cur = who
            P.ev(js); P.page.wait_for_timeout(200)
            bad = P.ev(CONTRAST_JS)
            C.check(not bad, f"{'tối' if dark else 'sáng'} · {name}: tương phản chữ ≥4.5 (chữ lớn ≥3)", bad[:3])
            if dark and who in ("admin", "hs001") and name in ("sheet Chức năng", "trình soạn đề", "làm bài kiểm tra", "bài Python"): shot2(P, "dark-" + name.replace(" ", "-"))
        P.close()

def tablet(b):
    C.section("v8.2 · Máy tính bảng 768–1023: dùng hết bề ngang")
    for wv in (768, 900, 1023):
        P = MPage(b, wv, 1024).open()
        P.login("hs001")
        for name, js in [("home", "()=>{go('home')}"), ("tree", "()=>{S.prog='toan';go('home')}"), ("lesson", "()=>{openLesson('py1');S.step=2;render()}")]:
            P.ev(js); P.page.wait_for_timeout(120)
            r = P.ev("()=>{const m=document.querySelector('#app main')||document.querySelector('#app .wrap')||document.getElementById('app');const els=[...document.querySelectorAll('#app section,#app .card,#app .les,#app .ide,#app .tree,#app .home,#app main>*')].filter(e=>e.offsetParent);const w=Math.max(0,...els.map(e=>e.getBoundingClientRect().width));return [Math.round(w),innerWidth]}")
            C.check(r[0] >= r[1] * 0.68, f"{wv}px {name}: nội dung chính rộng ≥68% màn ({r[0]}/{r[1]})", r)
            no_overflow(P, f"{wv} {name}")
            if wv == 768: shot2(P, f"tab768-hs-{name}")
        P.login("ph001")
        r = P.ev("()=>{const els=[...document.querySelectorAll('#app section,#app .stbox,#app main>*')].filter(e=>e.offsetParent);return [Math.round(Math.max(0,...els.map(e=>e.getBoundingClientRect().width))),innerWidth]}")
        C.check(r[0] >= r[1] * 0.68, f"{wv}px phụ huynh: nội dung rộng ≥68% màn", r); no_overflow(P, f"{wv} phụ huynh")
        if wv == 768: shot2(P, "tab768-ph")
        C.check(not P.errors, f"{wv}px: không lỗi console", P.errors[:3]); P.close()

with sync_playwright() as pw:
    b = launch(pw)
    P = MPage(b).open()
    for f in (ide, figs, zoom, taps):
        try: f(P)
        except Exception as e: C.check(False, f.__name__ + " chạy hết", str(e)[:300])
    C.check(not P.errors, "v8.2: không lỗi console", P.errors[:3]); P.close()
    for f in (ide_desktop, login_race, contrast, tablet):
        try: f(b)
        except Exception as e: C.check(False, f.__name__ + " chạy hết", str(e)[:300])
    P = MPage(b).open()
    for f in (typing, staff, teacher, student_quiz, adult):
        try: f(P)
        except Exception as e: C.check(False, f.__name__ + " chạy hết", str(e)[:300])
    C.check(not P.errors, "không lỗi console", P.errors[:3]); P.close()
    C.section("Xoay ngang 740×360 + dark")
    for dark in (False, True):
        P = MPage(b, 740, 360, dark=dark).open()
        for code, tab in [("admin", "users"), ("admin", "fees"), ("admin", "quizzes")]:
            P.login(code); P.tab(tab); no_overflow(P, f"ngang {tab}{' dark' if dark else ''}")
            shot(P, f"land-{tab}{'-dark' if dark else ''}")
        P.login("hs001"); P.ev("()=>openLesson('ty3')"); P.ev("()=>{S.step=2;render()}"); no_overflow(P, "ngang bài gõ")
        shot(P, f"land-ty3{'-dark' if dark else ''}")
        P.close()
    P = MPage(b, dark=True).open(); P.login("admin"); P.tab("fees")
    C.check(P.ev("()=>getComputedStyle(document.body).backgroundColor") != "rgb(255, 255, 255)", "dark: nền tối")
    no_overflow(P, "dark học phí"); shot(P, "dark-admin-fees")
    P.login("hs001"); P.ev("()=>openLesson('ty3')"); P.ev("()=>{S.step=2;render()}"); shot(P, "dark-hs-ty3")
    C.check(not P.errors, "dark: không lỗi console", P.errors[:3]); P.close()
    b.close()
C.done()
