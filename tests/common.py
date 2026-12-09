"""Tiện ích kiểm thử chung (Playwright, Python).

- Phục vụ thư mục gốc dự án qua http.server cục bộ (cổng tự chọn).
- Chặn mọi request ra ngoài: KaTeX được thay bằng bản giả (renderToString trả <span>), font/Skulpt/supabase-js trả rỗng
  → không treo khi không có mạng.
- Gom lỗi console (console.error, pageerror) của từng trang.
- Đăng nhập theo mã/mật khẩu demo.
"""
import functools, http.server, json, os, socketserver, sys, threading, time, traceback

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tests", "out")
os.makedirs(OUT, exist_ok=True)

PW = {"admin": "admin123", "ht01": "ht123", "ph001": "ph123"}
def pw_of(code):
    if code in PW: return PW[code]
    if code.startswith("gv"): return "gv123"
    if code.startswith("hs"): return "hs123"
    if code.startswith("ph"): return "ph123"
    return "123"

class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

_SERVER = None
def start_server():
    global _SERVER
    if _SERVER: return _SERVER.server_address[1]
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    h = functools.partial(_Quiet, directory=ROOT)
    _SERVER = socketserver.ThreadingTCPServer(("127.0.0.1", 0), h)
    _SERVER.daemon_threads = True
    threading.Thread(target=_SERVER.serve_forever, daemon=True).start()
    return _SERVER.server_address[1]

def base_url():
    return "http://127.0.0.1:%d/index.html" % start_server()

KATEX_FAKE = "window.katex={renderToString:function(s,o){return '<span class=\"katex-mock\">'+String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>'}};"

def _route(route):
    url = route.request.url
    if url.startswith("http://127.0.0.1"):
        return route.continue_()
    if "katex" in url and url.endswith(".js"):
        return route.fulfill(status=200, content_type="application/javascript", body=KATEX_FAKE)
    if url.endswith(".css") or "fonts.googleapis" in url:
        return route.fulfill(status=200, content_type="text/css", body="")
    if url.endswith(".js"):
        return route.fulfill(status=200, content_type="application/javascript", body="")
    return route.fulfill(status=204, body="")

IGNORE = ("favicon", "net::ERR", "Failed to load resource")

class Page:
    """Bọc page Playwright + danh sách lỗi console."""
    def __init__(self, browser, width=1280, height=900, dark=False, storage=None):
        opts = {"viewport": {"width": width, "height": height}, "locale": "vi-VN"}
        if dark: opts["color_scheme"] = "dark"
        if storage: opts["storage_state"] = storage
        self.ctx = browser.new_context(**opts)
        self.ctx.route("**/*", _route)
        self.page = self.ctx.new_page()
        self.errors = []
        self.page.on("console", self._console)
        self.page.on("pageerror", lambda e: self.errors.append("pageerror: " + str(e)))
        self.page.on("dialog", lambda d: (self.errors.append("dialog: " + d.message), d.dismiss()))
    def _console(self, m):
        if m.type == "error" and not any(x in m.text for x in IGNORE):
            self.errors.append("console: " + m.text)
    def open(self):
        self.page.goto(base_url())
        self.page.wait_for_selector("#app > *")
        self.page.wait_for_load_state("load")
        self.page.wait_for_timeout(250)
        return self
    def close(self):
        try: self.ctx.close()
        except Exception: pass
    def ev(self, js, arg=None):
        return self.page.evaluate(js, arg) if arg is not None else self.page.evaluate(js)
    def click(self, sel, **kw):
        self.page.locator(sel).first.click(**kw)
        self.page.wait_for_timeout(30)
    def text(self):
        return self.page.inner_text("#app")
    def login(self, code, pw=None):
        p = self.page
        if p.locator('[data-act="logout"]').count():
            self.logout()
        for _ in range(5):
            p.wait_for_selector("#luser")
            p.fill("#luser", code)
            p.fill("#lpass", pw or pw_of(code))
            p.locator('form[data-form="login"] button[type=submit]').click()
            try:
                p.wait_for_function("()=>typeof S!=='undefined'&&S.who&&document.querySelector('#app header')", polling=100, timeout=4000)
                break
            except Exception:
                p.wait_for_timeout(200)
        p.wait_for_timeout(80)
        return self
    def logout(self):
        self.page.evaluate("()=>{const b=document.querySelector('[data-act=\"logout\"]');if(b)b.click()}")
        self.page.wait_for_selector("#luser")
    def tab(self, tid):
        self.page.evaluate("(t)=>{S.ptab=t;S.navMore=false;go('parent')}", tid)
        self.page.wait_for_timeout(40)
    def overflow(self):
        """Chiều rộng tràn ngang (px) của trang."""
        return self.page.evaluate("()=>Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)")
    def shot(self, name):
        d = os.path.join(OUT, os.path.dirname(name))
        os.makedirs(d, exist_ok=True)
        self.page.screenshot(path=os.path.join(OUT, name), full_page=True)

class Checker:
    """Đếm kiểm tra, in kết quả, ghi tóm tắt."""
    def __init__(self, name):
        self.name = name; self.ok = 0; self.fail = []; self.t0 = time.time()
    def check(self, cond, label, detail=""):
        if cond:
            self.ok += 1; print("  ✓", label, flush=True)
        else:
            self.fail.append(label + (": " + str(detail) if detail else "")); print("  ✗", label, detail, flush=True)
        return cond
    def section(self, t):
        print("\n==", t, flush=True)
    def done(self):
        dt = time.time() - self.t0
        total = self.ok + len(self.fail)
        print("\n%s: %d/%d đạt (%.1fs)" % (self.name, self.ok, total, dt))
        for f in self.fail: print("  LỖI:", f)
        with open(os.path.join(OUT, self.name + ".result.json"), "w", encoding="utf-8") as f:
            json.dump({"name": self.name, "ok": self.ok, "total": total, "fail": self.fail, "sec": round(dt, 1)}, f, ensure_ascii=False)
        sys.exit(0 if not self.fail else 1)

def launch(pw):
    return pw.chromium.launch(args=["--no-sandbox"])

# Đi hết bài đang mở (trình phát bài học) như học sinh: trắc nghiệm/tình huống/điền số làm thật, bước thực hành khác đánh dấu xong; cuối cùng câu đố + "Hoàn thành".
LEARN_JS = """async ()=>{const L=lesById(S.les);if(!L)return {err:'no lesson'};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const click=sel=>{const b=document.querySelector(sel);if(b&&!b.disabled){b.click();render();return true}return false};
 if(S.step===0){click('[data-act="step"][data-d="1"]');await sleep(20)}
 for(let g=0;g<400&&S.step>=1&&S.step<=L.steps.length;g++){const st=L.steps[S.step-1],key=S.les+'-'+S.step;
   if(st.mquiz){const Z=mqState(key,st);if(!Z.fin){const q=Z.order[Z.i];if(Z.ans[q]==null)click('[data-act="mq-ans"][data-o="'+st.mquiz.questions[q].a+'"]');else click('[data-act="mq-next"]');await sleep(5);continue}}
   else if(st.choice&&!S.simDone[key]){click('[data-act="choice"][data-i="'+st.choice.a+'"]');await sleep(5)}
   else if(st.mnum&&!S.simDone[key]){const i=document.getElementById('mnin');if(i){i.value=st.mnum.answers[0];i.dispatchEvent(new Event('input',{bubbles:true}));click('[data-act="mn-check"]');await sleep(5)}}
   const nb=document.getElementById('nextbtn');if(nb&&nb.disabled){S.simDone[key]=true;render()}
   click('[data-act="step"][data-d="1"]');await sleep(5)}
 if(S.step===L.steps.length+1){click('[data-act="ans"][data-i="'+L.check.a+'"]');await sleep(10);click('[data-act="finish"]');await sleep(30)}
 const k=S.who&&S.who.kid;return {step:S.step,done:!!(k&&progOf(k).done&&progOf(k).done[L.id]),mastery:k&&progOf(k).mastery?progOf(k).mastery[L.id]:null}}"""
