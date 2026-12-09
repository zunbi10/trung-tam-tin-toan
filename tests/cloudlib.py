"""Tiện ích kiểm thử chế độ cloud (v9): chạy tools/dev-server.mjs (Node 22 + node:sqlite = shim D1) với CSDL mới trong bộ nhớ,
gọi API, đọc số đếm /__dev/stats. Không cần Cloudflare, không cần mạng ngoài."""
import json, os, subprocess, sys, threading, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class DevServer:
    def __init__(self, db=":memory:"):
        self.p = subprocess.Popen(["node", "--no-warnings", os.path.join(ROOT, "tools", "dev-server.mjs"), "--port", "0", "--db", db],
                                  cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        self.port = None; t0 = time.time(); self.log = []
        while time.time() - t0 < 20:
            line = self.p.stdout.readline()
            if not line: time.sleep(0.05); continue
            self.log.append(line)
            if line.startswith("READY "): self.port = int(line.split()[1]); break
        if not self.port: raise RuntimeError("dev-server không khởi động được: " + "".join(self.log))
        threading.Thread(target=self._drain, daemon=True).start()
        self.base = "http://127.0.0.1:%d" % self.port
    def _drain(self):
        for line in self.p.stdout: self.log.append(line)
    def stop(self):
        try: self.p.terminate(); self.p.wait(5)
        except Exception: pass

    def req(self, method, path, body=None, token=None, raw=None, headers=None):
        h = {"content-type": "application/json"}
        if token: h["authorization"] = "Bearer " + token
        if headers: h.update(headers)
        data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
        r = urllib.request.Request(self.base + path, data=data, method=method, headers=h)
        try:
            with urllib.request.urlopen(r, timeout=30) as resp:
                return resp.status, json.loads(resp.read() or b"null")
        except urllib.error.HTTPError as e:
            try: return e.code, json.loads(e.read() or b"null")
            except Exception: return e.code, None
    def get(self, path, token=None): return self.req("GET", path, token=token)
    def post(self, path, body, token=None): return self.req("POST", path, body, token=token)
    def login(self, code, pw):
        s, j = self.post("/api/login", {"code": code, "password": pw})
        if s != 200: raise RuntimeError("đăng nhập %s lỗi: %s %s" % (code, s, j))
        return j["token"]
    def stats(self, size=False):
        return json.loads(urllib.request.urlopen(self.base + "/__dev/stats" + ("?size=1" if size else "")).read())
    def reset_stats(self): urllib.request.urlopen(self.base + "/__dev/reset-stats").read()
    def sql(self, sql, params=None):
        r = urllib.request.Request(self.base + "/__dev/sql", data=json.dumps({"sql": sql, "params": params or []}).encode(), method="POST")
        return json.loads(urllib.request.urlopen(r).read())["rows"]

def seed_data():
    """Đọc data/seed-users.js + data/seed-v8.js bằng Node (vm) → dict JSON."""
    js = r'''const vm=require("vm"),fs=require("fs");const ctx={window:{}};vm.createContext(ctx);
for(const f of ["data/seed-users.js","data/seed-v8.js","js/store/rules.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
const w=ctx.window,SR=ctx.StoreRules||w.StoreRules,T0=Date.now(),D=864e5,docs=[];
(w.SEED_V8.lessons||[]).forEach(l=>docs.push({c:"lessons",i:l.id,d:Object.assign({},l,{createdAt:T0,updatedAt:T0})}));
(w.SEED_V8.quizzes||[]).forEach(q=>{const sp=SR.splitQuiz(Object.assign(JSON.parse(JSON.stringify(q)),{openAt:T0-D,closeAt:T0+30*D}));docs.push({c:"quizzes",i:q.id,d:sp.pub},{c:"quizKeys",i:q.id,d:sp.key})});
process.stdout.write(JSON.stringify({users:w.SEED_USERS.filter(u=>u.id!=="admin"),classes:w.SEED_CLASSES,docs,quizzes:w.SEED_V8.quizzes}))'''
    out = subprocess.check_output(["node", "-e", js], cwd=ROOT)
    return json.loads(out)

def seed(srv, admin_pw="admin123"):
    d = seed_data()
    s, j = srv.post("/api/admin/seed", {"adminPassword": admin_pw, "users": d["users"], "classes": d["classes"], "docs": d["docs"]})
    if s != 200: raise RuntimeError("seed lỗi %s %s" % (s, j))
    return d
