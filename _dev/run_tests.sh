#!/bin/bash
# usage: bash run_tests.sh <app folder with index.html, js/, css/, data/>  [test names…]
# needs: node + playwright (npm i playwright; npx playwright install chromium), python3
APP=$(cd "${1:?app folder}" && pwd); shift; K=$(cd "$(dirname "$0")" && pwd); export ITRACK_PORT=${ITRACK_PORT:-8772}
node "$K/chk.js" "$APP" || exit 1
(cd "$APP" && setsid nohup python3 -m http.server $ITRACK_PORT >/dev/null 2>&1 &); sleep 1
T=${@:-b62 b73 b75 b76 b78 b79 b80 b84 t86_slope_options t87_selwin_click t88_move_join_bed t89_bed_clip t90_hidden_coll t91_nocoll_multi t94_drag_assembly t95_lock_notation t96_scurve t98_lang_currency t100_bed_under t100_upgrades t102_strut_edit t102_strut_ui t102b_single_strut t104_dock_gap t105_ron_scale t_lang}
for t in $T; do out=$(cd "$K/tests" && NODE_PATH=${NODE_PATH:-$(npm root -g)} timeout 300 node $t.js 2>&1); rc=$?
  if [ $rc -ne 0 ]; then echo "== $t  CRASH (exit $rc)"; tail -n 6 <<<"$out" | grep -v '^\s*$' | head -4; continue; fi  # KROK 91: pád testu se už nehlásí jako FAIL: 0
  echo "== $t  FAIL: $(grep -c '^FAIL' <<<"$out")"; grep '^FAIL' <<<"$out" | head -3; done
pkill -f "http.server $ITRACK_PORT"
