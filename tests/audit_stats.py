"""So sánh số liệu rà soát di động trước/sau: python3 tests/audit_stats.py DIR_TRUOC DIR_SAU
Đếm trên mọi bản đo (màn × vai trò): số màn tràn ngang, tổng vùng chạm <40px, số ô nhập <16px, số chữ <12px (HTML / SVG), bảng cuộn không dấu hiệu."""
import json, glob, os, sys
def stats(d):
    r = dict(screens=0, overflowX=0, tapSmall=0, tapScreens=0, inputSmall=0, inputScreens=0, smallHtml=0, smallSvg=0, smallScreens=0, tableNoHint=0)
    for fn in glob.glob(os.path.join(d, "results", "*.json")):
        for s in json.load(open(fn))["screens"]:
            m = s["m"]; r["screens"] += 1
            r["overflowX"] += bool(m.get("overflowX"))
            r["tapSmall"] += m.get("tapSmallCount", 0); r["tapScreens"] += bool(m.get("tapSmallCount"))
            n = sum(x.get("n", 1) for x in m.get("inputSmall", [])); r["inputSmall"] += n; r["inputScreens"] += bool(n)
            h = sum(x.get("n", 1) for x in m.get("smallText", []) if x.get("kind") != "svg"); v = sum(x.get("n", 1) for x in m.get("smallText", []) if x.get("kind") == "svg")
            r["smallHtml"] += h; r["smallSvg"] += v; r["smallScreens"] += bool(h)
            r["tableNoHint"] += sum(1 for t in m.get("tables", []) if t["kind"] in ("scroll-nohint", "overflow-noscroll"))
    return r
a, b = stats(sys.argv[1]), stats(sys.argv[2])
print("%-14s %10s %10s" % ("chỉ số", "trước", "sau"))
for k in a: print("%-14s %10d %10d" % (k, a[k], b[k]))
