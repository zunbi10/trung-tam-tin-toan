#!/usr/bin/env bash
# Chạy mọi bộ kiểm thử (hoặc các bộ chỉ định) và in bảng tổng hợp. Log: tests/out/run_all/<bộ>.log
# Dùng: bash tests/run_all.sh [walk_basic smoke_all walk_author walk_nav sql_v8 walk_mobile api_test walk_cloud]
cd "$(dirname "$0")/.." || exit 1
SUITES=("$@"); [ ${#SUITES[@]} -eq 0 ] && SUITES=(walk_basic smoke_all walk_author walk_nav sql_v8 walk_mobile api_test walk_cloud)
OUT=tests/out/run_all; mkdir -p "$OUT"; : > "$OUT/summary.txt"
FAIL=0
for s in "${SUITES[@]}"; do
  t0=$(date +%s)
  timeout 540 python3 "tests/$s.py" > "$OUT/$s.log" 2>&1; rc=$?
  dt=$(( $(date +%s) - t0 ))
  res=$(python3 -c "import json,sys;d=json.load(open('tests/out/$s.result.json'));print('%d/%d'%(d['ok'],d['total']))" 2>/dev/null || echo "?")
  st="ĐẠT"; [ $rc -ne 0 ] && { st="LỖI"; FAIL=1; }; [ $rc -eq 124 ] && st="QUÁ GIỜ"
  printf "%-14s %-8s %-10s %4ss\n" "$s" "$st" "$res" "$dt" | tee -a "$OUT/summary.txt"
done
echo "----"
[ $FAIL -eq 0 ] && echo "Tất cả bộ kiểm thử ĐẠT" || echo "Có bộ kiểm thử LỖI — xem $OUT/*.log"
exit $FAIL
