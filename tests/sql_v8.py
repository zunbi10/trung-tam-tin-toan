"""Kiểm thử SQL mục v8 (RLS + RPC quiz_submit/quiz_remove + trigger) trên PostgreSQL cục bộ có giả lập auth của Supabase.
Không cần Supabase thật: tạo cụm PostgreSQL tạm (initdb) → nạp tests/sql/00-auth-stub.sql + supabase/schema.sql → chạy tests/sql/20-v8-check.sql.
Không có PostgreSQL (initdb/pg_ctl/psql) → bỏ qua (vẫn tính ĐẠT, có ghi chú)."""
import os, sys, glob, shutil, subprocess, tempfile, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Checker, ROOT

def find_bin(name):
    p = shutil.which(name)
    if p: return p
    c = sorted(glob.glob("/usr/lib/postgresql/*/bin/" + name))
    return c[-1] if c else None

def main():
    C = Checker("sql_v8")
    initdb, pgctl, psql = find_bin("initdb"), find_bin("pg_ctl"), find_bin("psql")
    if not (initdb and pgctl and psql):
        print("  (bỏ qua: không có PostgreSQL trên máy)"); C.check(True, "bỏ qua — không có PostgreSQL"); C.done()
    root = os.geteuid() == 0
    d = tempfile.mkdtemp(prefix="ttpg-"); os.chmod(d, 0o777)
    def run(cmd):
        if root: cmd = ["su", "postgres", "-c", " ".join("'%s'" % x for x in cmd)]
        return subprocess.run(cmd, capture_output=True, text=True)
    port = "55%03d" % (os.getpid() % 1000)
    try:
        r = run([initdb, "-D", d + "/data", "-A", "trust", "-E", "UTF8", "-U", "postgres"])
        C.check(r.returncode == 0, "initdb cụm PostgreSQL tạm", r.stderr[-300:])
        r = run([pgctl, "-D", d + "/data", "-o", "-p %s -k %s -c listen_addresses=" % (port, d), "-l", d + "/log", "-w", "start"])
        C.check(r.returncode == 0, "khởi động PostgreSQL", (r.stdout + r.stderr)[-300:])
        base = [psql, "-h", d, "-p", port, "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-q"]
        r = subprocess.run(base + ["-d", "postgres", "-c", "create database v8"], capture_output=True, text=True)
        r = subprocess.run(base + ["-d", "v8", "-f", os.path.join(ROOT, "tests/sql/00-auth-stub.sql"), "-f", os.path.join(ROOT, "supabase/schema.sql")], capture_output=True, text=True)
        C.check(r.returncode == 0, "supabase/schema.sql chạy trọn (idempotent, không lỗi)", r.stderr[-400:])
        r2 = subprocess.run(base + ["-d", "v8", "-f", os.path.join(ROOT, "supabase/schema.sql")], capture_output=True, text=True)
        C.check(r2.returncode == 0, "chạy lại schema.sql lần hai không lỗi", r2.stderr[-400:])
        r = subprocess.run(base + ["-d", "v8", "-f", os.path.join(ROOT, "tests/sql/20-v8-check.sql")], capture_output=True, text=True)
        oks = [l.split("OK ", 1)[1] for l in r.stderr.splitlines() if "NOTICE:  OK " in l]
        fails = [l for l in r.stderr.splitlines() if "FAIL" in l or "ERROR" in l]
        for o in oks: C.check(True, "SQL: " + o)
        C.check(r.returncode == 0 and not fails and "XONG v8" in r.stdout, "20-v8-check.sql chạy hết (%d kiểm tra)" % len(oks), fails[:3])
    finally:
        run([pgctl, "-D", d + "/data", "-m", "immediate", "stop"])
        shutil.rmtree(d, ignore_errors=True)
    C.done()

if __name__ == "__main__":
    main()
