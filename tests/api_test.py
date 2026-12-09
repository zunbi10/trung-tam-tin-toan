"""v9 · Kiểm thử API máy chủ (functions/api/[[path]].js) chạy thật trên shim D1 (node:sqlite) qua tools/dev-server.mjs.
Đăng nhập, quyền theo vai trò, batch, sync since, nộp bài chấm phía máy chủ, xuất/dọn/nhập lại năm học, giới hạn body, CORS."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Checker
from cloudlib import DevServer, seed

def ids(sync, col):
    return {d[1] for d in sync["docs"] if d[0] == col and d[2] is not None}

def main():
    C = Checker("api_test")
    S = DevServer()
    try:
        C.section("Cấu hình + khởi tạo")
        s, j = S.get("/api/config?seeded=1")
        C.check(s == 200 and j["backend"] == "cloud" and j["seeded"] is False, "/api/config: backend cloud, DB còn trống", j)
        s, j = S.post("/api/admin/seed", {"adminPassword": "123"})
        C.check(s == 400 and "6 ký tự" in j["error"]["message"], "khởi tạo: mật khẩu admin quá ngắn bị từ chối (lỗi tiếng Việt)", j)
        d = seed(S)
        s, j = S.post("/api/admin/seed", {"adminPassword": "admin123456"})
        C.check(s == 409, "khởi tạo lần 2 bị từ chối (DB đã có người dùng)", (s, j))
        pwrow = S.sql("SELECT data FROM docs WHERE collection='users' AND id='hs001'")[0]["data"]
        C.check("hs123" not in pwrow and '"pw"' in pwrow, "mật khẩu lưu dạng băm SHA-256 + muối (không có chữ thường)")

        C.section("Đăng nhập")
        s, j = S.post("/api/login", {"code": "hs001", "password": "sai"})
        C.check(s == 401 and j["error"]["code"] == "bad-credentials", "sai mật khẩu → 401", (s, j))
        s, j = S.post("/api/login", {"code": "khongco", "password": "x"})
        C.check(s == 401, "mã không tồn tại → 401")
        s, j = S.get("/api/sync?since=0")
        C.check(s == 401, "không có token → 401")
        s, j = S.get("/api/sync?since=0", token="abc")
        C.check(s == 401, "token giả → 401")
        hs1 = S.login("HS001", "hs123"); hs2 = S.login("hs002", "hs123"); gv1 = S.login("gv01", "gv123"); gv2 = S.login("gv02", "gv123")
        ad = S.login("admin", "admin123"); ph = S.login("ph001", "ph123"); ht = S.login("ht01", "ht123")
        C.check(all([hs1, hs2, gv1, gv2, ad, ph, ht]), "đăng nhập đúng (mã không phân biệt hoa thường) → token")
        tokrow = S.sql("SELECT token FROM sessions LIMIT 1")[0]["token"]
        C.check(tokrow not in (hs1, hs2, gv1, ad) and len(tokrow) == 64, "bảng sessions chỉ lưu SHA-256 của token")

        C.section("Quyền học sinh")
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "progress", "id": "hs001", "data": {"done": {"a": 1}}},
                                             {"op": "set", "col": "progress", "id": "hs002", "data": {"done": {"hack": 1}}}]}, hs1)
        C.check(s == 200 and j["results"][0].get("ok") and j["results"][1]["error"]["code"] == "permission-denied", "HS ghi tiến độ của mình được, của bạn khác bị chặn", j)
        C.check(not S.sql("SELECT 1 FROM docs WHERE collection='progress' AND id='hs002'"), "tiến độ hs002 không bị tạo")
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "users", "id": "hs001", "data": {"id": "hs001", "role": "admin"}}]}, hs1)
        C.check(j["results"][0].get("error"), "HS không tự nâng quyền (ghi users)")
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "submissions", "id": "quiz__hs001__qz-demo-kt15-luythua__1", "data": {"kind": "quiz", "uid": "hs001", "auto": 99}}]}, hs1)
        C.check(j["results"][0].get("error"), "HS không tự ghi bài nộp đề (chỉ qua /api/quiz/submit)")
        s, sy = S.get("/api/sync?since=0", hs1)
        C.check(s == 200 and sy["full"], "HS sync lần đầu (full)")
        C.check("qz-demo-kt15-luythua" in ids(sy, "quizzes") and "qz-demo-kt15-luythua" not in ids(sy, "quizKeys"), "HS thấy đề nhưng KHÔNG nhận đáp án (quizKeys) trước khi được phép")
        s, j = S.get("/api/doc/quizKeys/qz-demo-kt15-luythua", hs1)
        C.check(j["doc"] is None, "HS đọc trực tiếp quizKeys → không có")
        s, j = S.get("/api/list/quizKeys", hs1)
        C.check(not [x for x in j["docs"] if x[1] == "qz-demo-kt15-luythua"], "HS liệt kê quizKeys → không có đề kiểm tra")
        C.check("qz-demo-on-chia-het" in ids(sy, "quizKeys"), "bài ôn tập đã mở: HS nhận đáp án (đúng luật LocalStore)")
        C.check(ids(sy, "users") <= {u["id"] for u in d["users"] if "L6A" in (u.get("classIds") or [])} | {"hs001"}, "HS chỉ thấy tài khoản bạn cùng lớp", ids(sy, "users"))
        C.check(not [x for x in sy["docs"] if x[0] == "users" and x[2] and ("pw" in x[2] or "password" in x[2])], "dữ liệu users trả về không có mật khẩu/băm")
        C.check(not (ids(sy, "attendance") - {i for i in ids(sy, "attendance") if i.endswith("__hs001")}), "HS chỉ thấy điểm danh của mình")

        C.section("Quyền giáo viên / phụ huynh / hiệu trưởng / admin")
        s, j = S.post("/api/write", {"ops": [{"op": "merge", "col": "classes", "id": "L8A", "data": {"name": "Đổi tên lớp người khác"}},
                                             {"op": "merge", "col": "classes", "id": "L6A", "data": {"note": "lớp của tôi"}},
                                             {"op": "set", "col": "attendance", "id": "L8A__2026-01-05__hs006", "data": {"classId": "L8A", "uid": "hs006", "date": "2026-01-05", "s": "p"}},
                                             {"op": "set", "col": "attendance", "id": "L6A__2026-01-05__hs001", "data": {"classId": "L6A", "uid": "hs001", "date": "2026-01-05", "s": "p", "by": "gv01"}}]}, gv1)
        r = j["results"]
        C.check(r[0].get("error") and r[1].get("ok"), "GV không sửa lớp khác, sửa được lớp mình", r[:2])
        C.check(r[2].get("error") and r[3].get("ok"), "GV không điểm danh lớp khác, điểm danh lớp mình được", r[2:])
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "grades", "id": "exam__hs006__x__1", "data": {"uid": "hs006", "essayTotal": 5}}]}, gv1)
        C.check(j["results"][0].get("error"), "GV không chấm điểm học sinh lớp khác")
        s, j = S.get("/api/sync?since=0", gv1)
        C.check("qz-demo-kt15-luythua" in ids(j, "quizKeys"), "GV chủ đề đọc được đáp án đề của mình")
        s, j2 = S.get("/api/sync?since=0", gv2)
        C.check("qz-demo-kt15-luythua" not in ids(j2, "quizKeys") and "qz-demo-kt15-luythua" not in ids(j2, "quizzes"), "GV khác không thấy đề/đáp án của gv01")
        C.check(not [i for i in ids(j2, "progress") if i in ("hs001", "hs002")], "GV lớp 8A không thấy tiến độ học sinh 6A")
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "progress", "id": "hs001", "data": {"done": {}}}]}, ph)
        C.check(j["results"][0].get("ok"), "phụ huynh ph001 ghi được tiến độ của con (luật LocalStore)")
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "plan", "id": "current", "data": {"year": "x"}}, {"op": "set", "col": "users", "id": "x1", "data": {"id": "x1"}}]}, ht)
        C.check(j["results"][0].get("ok") and j["results"][1].get("error"), "hiệu trưởng ghi kế hoạch được, không ghi users trực tiếp")
        s, j = S.post("/api/write", {"ops": [{"op": "merge", "col": "classes", "id": "L8A", "data": {"name": "Lớp 8A (admin sửa)"}}, {"op": "set", "col": "settings", "id": "center", "data": {"name": "TT Thử"}}]}, ad)
        C.check(all(x.get("ok") for x in j["results"]), "admin sửa lớp bất kỳ + cài đặt")

        C.section("Quản trị người dùng")
        s, j = S.post("/api/admin/users", {"action": "create", "user": {"code": "hs900", "name": "Học sinh Mới", "role": "student", "password": "abcd", "classIds": ["L6A"]}}, ad)
        C.check(s == 200 and j["user"]["id"] == "hs900" and "L6A" in j["user"]["classIds"], "admin tạo học sinh", j)
        s, j = S.post("/api/admin/users", {"action": "create", "user": {"code": "hs900", "name": "Trùng", "role": "student", "password": "abcd"}}, ad)
        C.check(s == 400 and "đã có" in j["error"]["message"], "tạo trùng mã → lỗi tiếng Việt")
        s, j = S.post("/api/admin/users", {"action": "create", "user": {"code": "gv999", "name": "GV", "role": "teacher", "password": "abcd"}}, gv1)
        C.check(s == 403, "GV không tạo được tài khoản")
        s, j = S.post("/api/admin/users", {"action": "resetPassword", "id": "hs900", "password": "moi123"}, ad)
        s1, _ = S.post("/api/login", {"code": "hs900", "password": "abcd"}); s2, _ = S.post("/api/login", {"code": "hs900", "password": "moi123"})
        C.check(s1 == 401 and s2 == 200, "đặt lại mật khẩu: mật khẩu cũ hết hiệu lực, mới đăng nhập được")
        S.post("/api/admin/users", {"action": "setLocked", "id": "hs900", "locked": True}, ad)
        s, j = S.post("/api/login", {"code": "hs900", "password": "moi123"})
        C.check(s == 403 and j["error"]["code"] == "user-locked", "tài khoản bị khoá không đăng nhập được")
        s, j = S.post("/api/admin/users", {"action": "importCSV", "text": "code,name,role,password,class\nhs901,A,student,1234,L6A\nhs902,B,student,12,L6A\nhs903,C,student,1234,LXX"}, ad)
        C.check(s == 200 and len(j["created"]) == 1 and len(j["errors"]) == 2, "nhập CSV: 1 tạo, 2 lỗi (mật khẩu ngắn, lớp không có)", j)
        s, j = S.post("/api/password", {"password": "hs123x"}, hs2)
        C.check(s == 200 and S.post("/api/login", {"code": "hs002", "password": "hs123x"})[0] == 200, "học sinh tự đổi mật khẩu")

        C.section("Batch + sync since")
        s, base = S.get("/api/sync?since=0", hs1)
        since, ep = base["now"], base["epoch"]
        S.reset_stats()
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "comments", "id": "st__hs001__W:1__gv01", "data": {"kind": "student", "uid": "hs001", "by": "gv01", "text": "Tốt"}},
                                             {"op": "set", "col": "comments", "id": "st__hs002__W:1__gv01", "data": {"kind": "student", "uid": "hs002", "by": "gv01", "text": "Cố lên"}},
                                             {"op": "set", "col": "notices", "id": "n-test", "data": {"title": "Nhắc", "body": "x", "scope": {"type": "class", "classId": "L6A"}, "roles": [], "by": "gv01"}},
                                             {"op": "merge", "col": "notices", "id": "n-test", "data": {"body": "đã sửa"}}]}, gv1)
        st = S.stats()
        C.check(all(x.get("ok") for x in j["results"]) and st["batches"] >= 1 and st["apiRequests"] == 1, "4 thao tác (có set + merge cùng doc) trong 1 request", (j, st["apiRequests"]))
        s, inc = S.get("/api/sync?since=%d&epoch=%s" % (since, ep), hs1)
        C.check(not inc["full"] and "st__hs001__W:1__gv01" in ids(inc, "comments") and "st__hs002__W:1__gv01" not in ids(inc, "comments"), "sync since: HS nhận nhận xét của mình, không nhận của bạn", ids(inc, "comments"))
        n = [x for x in inc["docs"] if x[0] == "notices" and x[1] == "n-test"]
        C.check(n and n[0][2]["body"] == "đã sửa", "sync since: thông báo lớp (bản đã merge)")
        C.check(len(inc["docs"]) < 10, "sync since chỉ trả phần thay đổi (%d doc)" % len(inc["docs"]))
        s, j = S.post("/api/write", {"ops": [{"op": "delete", "col": "notices", "id": "n-test"}]}, gv1)
        s, inc2 = S.get("/api/sync?since=%d&epoch=%s" % (inc["now"] - 1, ep), hs1)
        C.check([x for x in inc2["docs"] if x[1] == "n-test" and x[2] is None], "xoá → sync trả bia mộ (data null)")
        s, inc3 = S.get("/api/sync?since=%d&epoch=cu" % inc["now"], hs1)
        C.check(inc3["full"], "epoch khác (đổi quyền/dọn năm) → máy chủ trả full")

        C.section("Nộp bài kiểm tra (chấm phía máy chủ)")
        q = [x for x in d["quizzes"] if x["id"] == "qz-demo-kt15-luythua"][0]
        ans = {}
        for i, x in enumerate(q["questions"]):
            if x["type"] == "mcq": ans[str(i)] = x["a"]
            elif x["type"] == "tf": ans[str(i)] = [bool(it["a"]) for it in x["items"]]
            elif x["type"] == "short": ans[str(i)] = x["answers"][0]
            else: ans[str(i)] = "Bài làm tự luận"
        s, r1 = S.post("/api/quiz/submit", {"qid": q["id"], "answers": ans, "startedAt": int(time.time() * 1000) - 60000}, hs1)
        C.check(s == 200 and r1["doc"]["auto"] == r1["doc"]["autoMax"] and r1["doc"]["autoMax"] > 0, "chấm đúng toàn bộ câu tự chấm (%s/%s)" % (r1.get("doc", {}).get("auto"), r1.get("doc", {}).get("autoMax")), r1)
        C.check(r1["doc"]["status"] == "pending" and r1["key"] is None, "có tự luận → chờ chấm; lần 1/2 chưa trả đáp án (showAnswers=ngay)")
        s, r2 = S.post("/api/quiz/submit", {"qid": q["id"], "answers": {}}, hs1)
        C.check(s == 200 and r2["doc"]["auto"] == 0 and r2["key"] is not None, "lần 2 (bỏ trống) 0 điểm; hết lượt → nhận đáp án")
        s, r3 = S.post("/api/quiz/submit", {"qid": q["id"], "answers": ans}, hs1)
        C.check(s == 409 and r3["error"]["code"] == "max-attempts", "lần 3 bị chặn (tối đa 2 lần)")
        s, r = S.post("/api/quiz/submit", {"qid": q["id"], "answers": ans}, gv2)
        C.check(s == 403, "giáo viên không nộp bài")
        s, r = S.post("/api/quiz/submit", {"qid": q["id"], "answers": ans}, S.login("hs006", "hs123"))
        C.check(s == 404, "học sinh lớp khác không thấy đề → 404")
        s, j = S.post("/api/write", {"ops": [{"op": "merge", "col": "quizzes", "id": q["id"], "data": {"questions": []}}]}, gv1)
        C.check(j["results"][0].get("error"), "đề đã có bài nộp: GV không sửa câu hỏi")
        s, j = S.post("/api/quiz/remove", {"qid": q["id"]}, gv1)
        C.check(s == 409, "xoá đề có bài nộp cần withSubs")

        C.section("Lưu trữ cuối năm")
        old = int(time.time() * 1000) - 400 * 864e5
        S.sql("UPDATE docs SET updated_at=? WHERE collection IN ('attendance','submissions','comments')", [old])
        n_att = S.sql("SELECT COUNT(*) AS n FROM docs WHERE collection='attendance' AND data IS NOT NULL")[0]["n"]
        cut = int(time.time() * 1000) - 300 * 864e5
        s, j = S.post("/api/admin/archive", {"action": "export", "before": cut, "year": "2024–2025"}, gv1)
        C.check(s == 403, "GV không xuất/dọn được")
        s, ex = S.post("/api/admin/archive", {"action": "export", "before": cut, "year": "2024–2025"}, ad)
        f = ex["file"]
        C.check(s == 200 and f["format"] == "trung-tam-archive" and len(f["collections"].get("attendance", {})) == n_att and len(f["collections"].get("submissions", {})) == 2,
                "xuất: file có đủ điểm danh (%d) + bài nộp + bản sao users/lớp/tiến độ" % n_att, list(f["collections"].keys()))
        s, j = S.post("/api/admin/archive", {"action": "purge", "before": cut, "year": "2024–2025"}, ad)
        C.check(s == 400 and j["error"]["code"] == "confirm-required", "dọn khi chưa xác nhận → từ chối")
        s, j = S.post("/api/admin/archive", {"action": "purge", "before": cut, "year": "2024–2025", "confirm": "XOA"}, ad)
        left = S.sql("SELECT COUNT(*) AS n FROM docs WHERE collection IN ('attendance','submissions','comments')")[0]["n"]
        C.check(s == 200 and j["deleted"] >= n_att and left == 0, "dọn: xoá %d bản ghi chi tiết, còn lại %d" % (j.get("deleted", 0), left))
        arch = S.sql("SELECT data FROM docs WHERE collection='archives'")
        C.check(arch and "hs001" in arch[0]["data"] and S.sql("SELECT 1 FROM docs WHERE collection='users' AND id='hs001' AND data IS NOT NULL"), "giữ điểm tổng kết (archives/<năm>) + tài khoản")
        s, j = S.get("/api/sync?since=0", hs1)
        C.check("archives" not in {x[0] for x in j["docs"]}, "học sinh không đọc archives")
        s, j = S.post("/api/admin/archive", {"action": "restore", "file": f}, ad)
        back = S.sql("SELECT COUNT(*) AS n FROM docs WHERE collection='attendance' AND data IS NOT NULL")[0]["n"]
        C.check(s == 200 and back == n_att, "nhập lại từ file: khôi phục %d điểm danh" % back, j)
        s, j = S.post("/api/admin/archive", {"action": "restore", "file": {"format": "khac"}}, ad)
        C.check(s == 400, "file sai định dạng → 400")

        C.section("Giới hạn + kiểm kiểu + CORS")
        big = json.dumps({"ops": [{"op": "set", "col": "progress", "id": "hs001", "data": {"x": "a" * (1100 * 1024)}}]}).encode()
        s, j = S.req("POST", "/api/write", raw=big, token=hs1)
        C.check(s == 413 and "quá lớn" in j["error"]["message"], "body > 1 MB → 413 (tiếng Việt)", (s, j))
        s, j = S.req("POST", "/api/write", raw=b"{khong phai json", token=hs1)
        C.check(s == 400 and j["error"]["code"] == "bad-json", "JSON hỏng → 400")
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "khongco", "id": "a", "data": {}}]}, ad)
        C.check(s == 400, "collection lạ → 400")
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "progress", "id": "a/b", "data": {}}]}, ad)
        C.check(s == 400, "id có dấu / → 400")
        s, j = S.post("/api/write", {"ops": [{"op": "set", "col": "progress", "id": "hs001", "data": [1, 2]}]}, hs1)
        C.check(s == 400, "data không phải đối tượng → 400")
        s, j = S.req("POST", "/api/write", {"ops": []}, token=hs1, headers={"origin": "https://evil.example"})
        C.check(s == 403 and j["error"]["code"] == "cross-origin", "Origin khác → 403")
        s, j = S.get("/api/khongco", hs1)
        C.check(s == 404, "đường dẫn lạ → 404")
        s, j = S.post("/api/logout", {}, hs1)
        s2, _ = S.get("/api/sync?since=0", hs1)
        C.check(s == 200 and s2 == 401, "đăng xuất: token hết hiệu lực")
    finally:
        S.stop()
    C.done()

if __name__ == "__main__":
    main()
