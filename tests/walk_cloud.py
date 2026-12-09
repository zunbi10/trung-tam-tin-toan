"""v9 · Đi luồng chế độ cloud trên trình duyệt thật (Playwright) + máy chủ thật (functions/api trên shim D1, tools/dev-server.mjs).
- "Máy A" (học sinh) và "máy B" (giáo viên) là hai context trình duyệt khác nhau (không chung localStorage/IndexedDB).
- Học sinh làm bài → giáo viên thấy sau sync; giáo viên soạn đề → học sinh làm → điểm vào sổ; rớt mạng (chặn /api) → làm tiếp → có mạng lại dữ liệu lên;
  tải lại trang giữ phiên; đếm request + lượt ghi cho 1 buổi học mẫu; đo dung lượng D1 cho 1 học sinh × (200 phần bài + 40 bài kiểm tra).
Mọi request ra ngoài 127.0.0.1 bị chặn (common._route)."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Checker, Page, launch, LEARN_JS, pw_of, OUT
from cloudlib import DevServer, seed
from playwright.sync_api import sync_playwright

POLL_MS = 3000

class CPage(Page):
    def __init__(self, browser, srv, query="", **kw):
        super().__init__(browser, **kw)
        self.srv = srv; self.query = query
        self.ctx.add_init_script("window.__TT_POLL_MS=%d" % POLL_MS)
        self.api = []
        self.page.on("request", lambda r: self.api.append((r.method, r.url.split("/api/")[1].split("?")[0])) if "/api/" in r.url else None)
    def open(self):
        self.page.goto(self.srv.base + "/index.html" + self.query)
        self.page.wait_for_selector("#app > *"); self.page.wait_for_load_state("load"); self.page.wait_for_timeout(300)
        return self
    def flush(self):
        self.page.evaluate("()=>STORE.flush&&STORE.flush()"); self.page.wait_for_timeout(100)
    def learn(self, lid):
        self.ev("(i)=>{S.les=i;S.step=0;go('lesson')}", lid); self.page.wait_for_timeout(60)
        return self.ev(LEARN_JS)

def wait_for(P, js, arg=None, timeout=15000):
    try:
        P.page.wait_for_function(js, arg=arg, polling=200, timeout=timeout); return True
    except Exception:
        return False

def main():
    C = Checker("walk_cloud")
    S = DevServer(); M = {}
    try:
        d = seed(S)
        with sync_playwright() as pw:
            b = launch(pw)
            C.section("Máy A: học sinh hs001 (tự nhận chế độ cloud qua /api/config)")
            A = CPage(b, S).open()
            C.check(A.ev("()=>STORE.kind") == "cloud", "không cần sửa mã: trang hỏi /api/config → dùng CloudStore")
            A.login("hs001")
            C.check(A.ev("()=>S.who&&S.who.kid") == "hs001", "đăng nhập học sinh qua máy chủ")
            ids = A.ev("()=>Object.values(EXT.ldocs).filter(l=>l.seed&&/^x-toan6-/.test(l.id)).slice(0,12).map(l=>l.id)")
            C.check(len(ids) >= 10 and A.ev("()=>Object.keys(EXT.ldocs).length") > 300, "bài gốc đọc từ data/*.js trong bộ nhớ (không qua máy chủ)")
            seed_rows = S.sql("SELECT COUNT(*) AS n FROM docs WHERE collection='lessons'")[0]["n"]
            C.check(seed_rows == 1, "D1 chỉ chứa bài tự soạn (%d), không chứa bài gốc" % seed_rows)
            A.flush(); A.page.wait_for_timeout(300)

            C.section("Buổi học mẫu: 3 phần bài + 1 bài kiểm tra (đếm request / lượt ghi)")
            S.reset_stats(); A.api.clear()
            for lid in ids[:3]:
                r = A.learn(lid)
                C.check(r.get("done"), "học sinh xong phần " + lid, r)
            q = [x for x in d["quizzes"] if x["id"] == "qz-demo-kt15-luythua"][0]
            ans = {}
            for i, x in enumerate(q["questions"]):
                ans[str(i)] = x["a"] if x["type"] == "mcq" else [bool(it["a"]) for it in x["items"]] if x["type"] == "tf" else x["answers"][0] if x["type"] == "short" else "Em trình bày lời giải."
            res = A.ev("(a)=>STORE.quiz.submit('qz-demo-kt15-luythua',{answers:a,startedAt:Date.now()-300000}).then(r=>({auto:r.doc.auto,max:r.doc.autoMax}))", ans)
            C.check(res["auto"] == res["max"] > 0, "nộp bài kiểm tra: máy chủ chấm %s/%s" % (res["auto"], res["max"]))
            A.page.wait_for_timeout(2500); A.flush(); A.page.wait_for_timeout(500)
            st = S.stats()
            M["session_requests"] = st["apiRequests"]; M["session_docs_written"] = st["docsWritten"]; M["session_rows_written_all"] = st["rowsWritten"]
            M["session_rows_read"] = st["rowsRead"]; M["session_paths"] = st["byPath"]
            M["session_d1_rows_written_est"] = st["docsWritten"] * 4 + st["metaWritten"] * 2 + st["sessionsWritten"] * 3
            C.check(st["apiRequests"] <= 8, "buổi học mẫu: %d request API (%s)" % (st["apiRequests"], st["byPath"]))
            C.check(st["docsWritten"] <= 6, "buổi học mẫu: %d lượt ghi doc (tiến độ gộp + 1 bài nộp)" % st["docsWritten"])
            srv_prog = json.loads(S.sql("SELECT data FROM docs WHERE collection='progress' AND id='hs001'")[0]["data"])
            C.check(all(l in srv_prog.get("done", {}) for l in ids[:3]), "máy chủ có tiến độ 3 phần bài")

            C.section("Máy B: giáo viên gv01 (context khác, ?backend=cloud) thấy kết quả sau sync")
            B = CPage(b, S, "?backend=cloud").open()
            B.login("gv01")
            ok = wait_for(B, "(ids)=>ids.every(i=>(progOf('hs001').done||{})[i])", ids[:3])
            C.check(ok, "giáo viên thấy 3 phần bài học sinh vừa học")
            ok = wait_for(B, "()=>Object.values(SUBS).some(s=>s.kind==='quiz'&&s.uid==='hs001')")
            C.check(ok, "giáo viên thấy bài kiểm tra học sinh vừa nộp (chờ chấm tự luận)")
            C.check(B.ev("()=>!!progOf('hs001').mastery") and B.ev("(i)=>!!progOf('hs001').mastery[i]", ids[0]), "mức thành thạo hiện ở máy giáo viên")
            r = A.learn(ids[3]); A.flush()
            ok = wait_for(B, "(i)=>!!(progOf('hs001').done||{})[i]", ids[3], timeout=POLL_MS * 4)
            C.check(ok, "thăm dò sync tự động (%d ms trong test; mặc định 120 s): phần học mới tự hiện ở máy giáo viên" % POLL_MS)

            C.section("Giáo viên soạn đề → học sinh thấy, làm → điểm vào sổ")
            B.ev("""()=>{const now=Date.now();const d={id:'qz-cloud-1',kind:'test',title:'Kiểm tra nhanh (cloud)',owner:'gv01',ownerName:'GV',classIds:['L6A'],grade:6,subj:'toan',status:'published',
              minutes:15,maxAttempts:1,openAt:now-60000,closeAt:now+864e5,showAnswers:'ngay',thangDiem:10,
              questions:[{id:'a',type:'mcq',text:'1+1=?',opts:['1','2','3','4'],a:1,points:1},{id:'b',type:'short',text:'2·3=?',answers:['6'],points:1}]};
              const sp=qzSplit(d);delete sp.pub.id;return STORE.db.doc('quizzes/'+d.id).set(sp.pub).then(()=>STORE.db.doc('quizKeys/'+d.id).set(sp.key))}""")
            B.flush(); B.page.wait_for_timeout(300)
            C.check(S.sql("SELECT 1 FROM docs WHERE collection='quizKeys' AND id='qz-cloud-1'"), "đề + đáp án lên máy chủ")
            A.ev("()=>STORE.sync()")
            ok = wait_for(A, "()=>!!QZ['qz-cloud-1']&&!QZK['qz-cloud-1']")
            C.check(ok, "học sinh thấy đề mới, chưa có đáp án")
            r = A.ev("()=>STORE.quiz.submit('qz-cloud-1',{answers:{0:1,1:'6'},startedAt:Date.now()-60000}).then(r=>({s:r.doc.score10,key:!!r.key}))")
            C.check(r["s"] == 10 and r["key"], "học sinh nộp: 10 điểm; hết lượt → nhận đáp án")
            ok = wait_for(B, "()=>{const c=CLASSES.L6A;const g=gbCols(c,'toan',classStudents(c));const col=g.cols.find(x=>String(x.id).includes('qz-cloud-1')||x.title==='Kiểm tra nhanh (cloud)'||x.name==='Kiểm tra nhanh (cloud)');return !!col&&g.val[col.id]&&g.val[col.id].hs001===10}", timeout=POLL_MS * 4)
            C.check(ok, "điểm 10 vào cột bài kiểm tra trong sổ điểm của giáo viên")

            C.section("Rớt mạng giữa chừng → làm tiếp → có mạng lại")
            A.page.route("**/api/**", lambda route: route.abort())
            r = A.learn(ids[4])
            C.check(r.get("done"), "mất mạng: học sinh vẫn học xong phần " + ids[4])
            A.page.wait_for_timeout(2500)
            q_len = A.ev("()=>JSON.parse(localStorage.getItem('tt.cloud.queue')||'[]').length")
            C.check(q_len >= 1, "bài làm nằm trong hàng đợi ghi localStorage (%d)" % q_len)
            C.check("Chưa có mạng" in (A.ev("()=>syncText()") or ""), "báo trạng thái: chưa có mạng, đã lưu tạm", A.ev("()=>syncText()"))
            C.check(not json.loads(S.sql("SELECT data FROM docs WHERE collection='progress' AND id='hs001'")[0]["data"])["done"].get(ids[4]), "(máy chủ chưa nhận khi còn mất mạng)")
            A.page.reload(); A.page.wait_for_selector("#app > *"); A.page.wait_for_timeout(500)
            C.check(A.ev("()=>STORE.kind") == "cloud" and A.ev("()=>S.who&&S.who.kid") == "hs001", "tải lại khi mất mạng: vẫn chế độ cloud, vẫn đăng nhập")
            r = A.learn(ids[5])
            C.check(r.get("done"), "mất mạng sau khi tải lại: học tiếp phần " + ids[5])
            A.page.wait_for_timeout(2000)
            A.page.unroute("**/api/**")
            A.ev("()=>window.dispatchEvent(new Event('online'))")
            ok = False
            for _ in range(40):
                done = json.loads(S.sql("SELECT data FROM docs WHERE collection='progress' AND id='hs001'")[0]["data"])["done"]
                if done.get(ids[4]) and done.get(ids[5]): ok = True; break
                A.page.wait_for_timeout(250)  # (không dùng time.sleep: Playwright sync cần vòng lặp sự kiện để xử lý route)
            C.check(ok, "có mạng lại: cả 2 phần học lúc mất mạng đã lên máy chủ", A.ev("()=>[STORE.offline(),STORE.pending(),JSON.stringify(STORE._stats)]"))
            C.check(A.ev("()=>JSON.parse(localStorage.getItem('tt.cloud.queue')||'[]').length") == 0, "hàng đợi trống sau khi gửi")

            C.section("Tải lại trang giữ phiên (1 lượt đồng bộ)")
            A.api.clear(); S.reset_stats()
            A.page.reload(); A.page.wait_for_selector("#app > *"); A.page.wait_for_timeout(1200)
            C.check(A.ev("()=>S.who&&S.who.kid") == "hs001" and not A.page.locator("#luser").count(), "tải lại: vẫn đăng nhập, không hỏi lại mật khẩu")
            M["reload_requests"] = len(A.api); M["reload_paths"] = A.api[:]
            C.check(len(A.api) <= 2, "tải lại chỉ tốn %d request API từ máy A (%s)" % (len(A.api), A.api))
            C.check(A.ev("(i)=>!!(progOf('hs001').done||{})[i]", ids[5]), "dữ liệu sau tải lại đủ (từ đệm IndexedDB + sync since)")
            C.check(not A.errors and not B.errors, "không lỗi console (A, B)", (A.errors + B.errors)[:4])

            C.section("Admin: cài đặt + lưu trữ năm học trên giao diện (cloud)")
            Ad = CPage(b, S).open(); Ad.login("admin")
            Ad.tab("settings"); Ad.page.wait_for_timeout(200)
            C.check("cloud (máy chủ Cloudflare D1" in Ad.text() and "Lưu trữ năm học" in Ad.text(), "trang Cài đặt: chế độ cloud + mục Lưu trữ năm học")
            S.sql("UPDATE docs SET updated_at=? WHERE collection='submissions'", [int(time.time() * 1000) - 400 * 864e5])
            n_sub = S.sql("SELECT COUNT(*) AS n FROM docs WHERE collection='submissions' AND data IS NOT NULL")[0]["n"]
            Ad.page.fill("#v9-cut", time.strftime("%Y-%m-%d", time.localtime(time.time() - 300 * 86400)))
            with Ad.page.expect_download() as dl:
                Ad.click('[data-act="v9-export"]')
            path = os.path.join(OUT, "walk_cloud_archive.json"); dl.value.save_as(path)
            fj = json.load(open(path, encoding="utf-8"))
            C.check(fj["format"] == "trung-tam-archive" and len(fj["collections"].get("submissions", {})) == n_sub >= 2, "Xuất: tải file JSON có %d bài nộp cũ" % n_sub, len(fj["collections"].get("submissions", {})))
            Ad.page.fill("#v9-confirm", "XOA"); Ad.click('[data-act="v9-purge"]'); Ad.page.wait_for_timeout(800)
            left = S.sql("SELECT COUNT(*) AS n FROM docs WHERE collection='submissions' AND data IS NOT NULL")[0]["n"]
            C.check(left == 0 and "Đã dọn" in Ad.text(), "xác nhận XOA → bài nộp cũ đã xoá khỏi máy chủ", Ad.text()[-300:])
            Ad.page.set_input_files("#v9-import", path)
            try:
                Ad.page.wait_for_selector('[data-act="v9-restore"]', timeout=8000)
            except Exception:
                pass
            C.check("File lưu trữ năm học" in Ad.text(), "Nhập lại từ file: xem tóm tắt", Ad.text()[-200:])
            Ad.click('[data-act="v9-restore"]'); Ad.page.wait_for_timeout(800)
            C.check(S.sql("SELECT COUNT(*) AS n FROM docs WHERE collection='submissions' AND data IS NOT NULL")[0]["n"] == n_sub, "Khôi phục vào kho: %d bài nộp trở lại" % n_sub)
            C.check(not Ad.errors, "không lỗi console (admin)", Ad.errors[:3])
            Ad.close(); B.close(); A.close()

            C.section("Đo dung lượng: 1 học sinh × 200 phần bài + 40 bài kiểm tra")
            T0 = time.time()
            size0 = S.stats(size=True)
            P = CPage(b, S).open(); P.login("hs003")
            all_ids = P.ev("()=>Object.values(EXT.ldocs).filter(l=>l.seed&&/^x-toan[67]-/.test(l.id)&&!/-de-on-tap|-dang-/.test(l.id)).slice(0,200).map(l=>l.id)")
            S.reset_stats(); n_ok = 0
            for i, lid in enumerate(all_ids):
                r = P.learn(lid)
                if r.get("done"): n_ok += 1
                if i % 25 == 24: P.flush()
            P.page.wait_for_timeout(2000); P.flush(); P.page.wait_for_timeout(500)
            st200 = S.stats()
            C.check(n_ok >= 195, "học sinh mô phỏng xong %d/200 phần bài" % n_ok)
            # 40 bài kiểm tra 10 câu (giáo viên tạo qua API, học sinh nộp qua giao diện kho → máy chủ chấm)
            gv = S.login("gv01", "gv123"); now = int(time.time() * 1000); ops = []
            for k in range(40):
                qs = [{"id": "q%d" % j, "type": "mcq", "text": "Câu %d của đề %d: chọn đáp án đúng" % (j, k), "opts": ["A", "B", "C", "D"], "a": j % 4, "points": 1} for j in range(8)]
                qs += [{"id": "s1", "type": "short", "text": "Tính 12 + %d" % k, "answers": [str(12 + k)], "points": 1}, {"id": "t1", "type": "tf", "text": "Đúng/sai", "items": [{"s": "ý %d" % j, "a": j % 2 == 0} for j in range(4)], "points": 1}]
                full = {"id": "qz-sz-%d" % k, "kind": "test", "title": "Kiểm tra %d" % k, "owner": "gv01", "classIds": ["L6A"], "grade": 6, "subj": "toan", "status": "published", "minutes": 15, "maxAttempts": 1,
                        "openAt": now - 60000, "closeAt": now + 864e5, "showAnswers": "sau", "questions": qs}
                sp = P.ev("(f)=>StoreRules.splitQuiz(f)", full)
                ops += [{"op": "set", "col": "quizzes", "id": full["id"], "data": sp["pub"]}, {"op": "set", "col": "quizKeys", "id": full["id"], "data": sp["key"]}]
            S.post("/api/write", {"ops": ops}, gv)
            P.ev("()=>STORE.sync()"); P.page.wait_for_timeout(500)
            S.reset_stats()
            got = P.ev("""async()=>{let n=0;for(let k=0;k<40;k++){const a={};for(let j=0;j<8;j++)a[j]=(j+k)%4;a[8]=String(12+k);a[9]=[true,false,true,true];
                try{await STORE.quiz.submit('qz-sz-'+k,{answers:a,startedAt:Date.now()-60000});n++}catch(e){}}return n}""")
            st40 = S.stats()
            C.check(got == 40, "nộp 40 bài kiểm tra (%d)" % got)
            size1 = S.stats(size=True)
            own = {r["owner"]: r for r in size1["byOwner"]}.get("hs003", {"bytes": 0, "n": 0})
            prog = json.loads(S.sql("SELECT data FROM docs WHERE collection='progress' AND id='hs003'")[0]["data"])
            subs = S.sql("SELECT SUM(LENGTH(data)) AS b, COUNT(*) AS n FROM docs WHERE collection='submissions' AND owner='hs003'")[0]
            idx_overhead = 3 * (own["n"]) * 60  # ước: 3 chỉ mục × ~60 B/khoá
            M["kb_progress"] = round(len(json.dumps(prog, ensure_ascii=False).encode()) / 1024, 1)
            M["kb_submissions_40"] = round((subs["b"] or 0) / 1024, 1)
            M["kb_student_data"] = round(own["bytes"] / 1024, 1)
            M["kb_student_with_overhead"] = round((own["bytes"] + idx_overhead + own["n"] * 40) / 1024, 1)
            M["db_growth_kb"] = round((size1["dbBytes"] - size0["dbBytes"]) / 1024, 1)
            M["writes_200_parts_docs"] = st200["docsWritten"]; M["writes_200_parts_requests"] = st200["apiRequests"]
            M["writes_40_tests_docs"] = st40["docsWritten"]
            C.check(M["kb_student_with_overhead"] <= 150, "dung lượng 1 học sinh/năm: %.1f KB (mục tiêu ≤ 150 KB)" % M["kb_student_with_overhead"])
            M["kb_progress_after_45d_compaction"] = round(len(json.dumps(P.ev("(p)=>StoreRules.compactProgress(p,Date.now()+60*864e5)", prog), ensure_ascii=False).encode()) / 1024, 1)
            P.close()

            C.section("Chế độ local: bài gốc không còn nhân bản vào localStorage + migration + lưu trữ năm học")
            L = Page(b)
            L.open()
            sid = L.ev("()=>Object.values(EXT.ldocs).find(l=>l.seed).id")
            # giả lập kho cũ (v3): bài gốc nằm trong tt.db.lessons, 1 bài bị admin tắt; tiến độ còn câu sai dạng văn bản dài
            L.ev("""(sid)=>{const all={};[].concat(SEED_LESSONS_MATH,SEED_LESSONS_TIN,SEED_LESSONS_KN).forEach(o=>all[o.id]=Object.assign({},o,{enabled:o.id!==sid,seed:true}));
              localStorage.setItem('tt.db.lessons',JSON.stringify(all));const m=JSON.parse(localStorage.getItem('tt.db'));m.v=3;delete m.v9;localStorage.setItem('tt.db',JSON.stringify(m));
              localStorage.removeItem('tt.db.lessonsOff');
              const p=JSON.parse(localStorage.getItem('tt.db.progress')||'{}');p.hs001={done:{a:1},mastery:{a:{best:.5,level:'familiar',at:1,wrong:['x'.repeat(300),'y'.repeat(300)]}},log:[{t:1,s:5,k:'quiz'},{t:2,s:5,k:'quiz'},{t:Date.now(),s:10,k:'room'}]};
              localStorage.setItem('tt.db.progress',JSON.stringify(p))}""", sid)
            big = L.ev("()=>localStorage.getItem('tt.db.lessons').length")
            L.page.reload(); L.page.wait_for_selector("#app > *"); L.page.wait_for_timeout(300)
            small = L.ev("()=>localStorage.getItem('tt.db.lessons').length")
            C.check(big > 3_000_000 and small < 50_000, "migration: tt.db.lessons %d → %d byte (bài gốc đọc từ data/*.js)" % (big, small))
            C.check(L.ev("(sid)=>JSON.parse(localStorage.getItem('tt.db.lessonsOff')).includes(sid)&&EXT.ldocs[sid]&&EXT.ldocs[sid].enabled===false", sid), "giữ cờ tắt bài gốc của admin (tt.db.lessonsOff)")
            pg = L.ev("()=>JSON.parse(localStorage.getItem('tt.db.progress')).hs001")
            C.check(all(len(w) <= 60 for w in pg["mastery"]["a"]["wrong"]) and len(pg["log"]) == 2 and sum(e["s"] for e in pg["log"]) == 20, "migration lưu gọn tiến độ: câu sai cắt ngắn, nhật ký cũ gộp (tổng sao giữ nguyên)", pg)
            L.login("admin"); L.tab("settings"); L.page.wait_for_timeout(200)
            C.check("local (dữ liệu trong trình duyệt" in L.text() and "Lưu trữ năm học" in L.text(), "local: trang Cài đặt có Lưu trữ năm học")
            n_att = L.ev("()=>Object.keys(JSON.parse(localStorage.getItem('tt.db.attendance'))).length")
            L.page.fill("#v9-cut", time.strftime("%Y-%m-%d", time.localtime(time.time() + 2 * 86400)))
            with L.page.expect_download() as dl:
                L.click('[data-act="v9-export"]')
            lp = os.path.join(OUT, "walk_cloud_archive_local.json"); dl.value.save_as(lp)
            lf = json.load(open(lp, encoding="utf-8"))
            C.check(len(lf["collections"].get("attendance", {})) == n_att > 0, "local: xuất file có %d điểm danh" % n_att)
            L.page.fill("#v9-confirm", "XOA"); L.click('[data-act="v9-purge"]'); L.page.wait_for_timeout(300)
            C.check(L.ev("()=>Object.keys(JSON.parse(localStorage.getItem('tt.db.attendance'))).length") == 0, "local: đã dọn điểm danh")
            L.page.set_input_files("#v9-import", lp); L.page.wait_for_selector('[data-act="v9-restore"]', timeout=8000); L.click('[data-act="v9-restore"]'); L.page.wait_for_timeout(300)
            C.check(L.ev("()=>Object.keys(JSON.parse(localStorage.getItem('tt.db.attendance'))).length") == n_att, "local: nhập lại từ file khôi phục điểm danh")
            C.check(not L.errors, "local: không lỗi console", L.errors[:3])
            L.close(); b.close()
    finally:
        S.stop()
    print("\n== SỐ ĐO (chế độ cloud, shim D1 trên node:sqlite) ==")
    for k, v in M.items(): print("  %-28s %s" % (k, v))
    json.dump(M, open(os.path.join(OUT, "walk_cloud.metrics.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    C.done()

if __name__ == "__main__":
    main()
