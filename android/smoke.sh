#!/usr/bin/env bash
# 가상 폰에서 앱을 켜고, 놀이로 들어갔다가 뒤로 단추로 돌아오는지 본다
set -euo pipefail
P=io.github.leskhe0520.sudoku
adb install -r "$1"
adb shell am start -W -n $P/.MainActivity
see() { for _ in $(seq 25); do adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1 || true; adb shell cat /sdcard/u.xml > u.xml 2>/dev/null || true; if grep -q "$1" u.xml; then echo "보임: $1"; return 0; fi; sleep 2; done; echo "안 보임: $1"; tr '>' '\n' < u.xml | grep -o 'text="[^"]\+"' | head -40; adb logcat -d | grep -iE "chromium|AndroidRuntime" | tail -30; return 1; }
tap() { local b; b=$(tr '>' '\n' < u.xml | grep "text=\"$1\"" | head -1 | grep -o 'bounds="[^"]*"' | grep -o '[0-9]\+' | xargs); set -- $b; adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); }
see 'Have you played sudoku'
tap 'A little'
see 'text="Hint"'
adb shell input keyevent 4
see 'text="Choose a puzzle"'
adb shell am start -W -a android.intent.action.VIEW -d 'https://leskhe0520.github.io/sudoku/#p95-530070000600195000098000060800060003400803001700020006060000280000419005000080079' $P
see 'text="Hint"'
adb shell pidof $P
