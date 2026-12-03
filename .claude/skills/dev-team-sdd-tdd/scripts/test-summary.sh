#!/usr/bin/env bash
# Usage: test-summary.sh <command...>
# Runs a build or test command, keeps the full log on disk, prints only the verdict and failures.
set -u
[ $# -gt 0 ] || { echo "usage: test-summary.sh <command...>" >&2; exit 2; }
TMP="${TMPDIR:-/tmp}"
LOG="$(mktemp "${TMP%/}/test-summary.XXXXXX")"
"$@" >"$LOG" 2>&1
CODE=$?
echo "exit=$CODE log=$LOG lines=$(wc -l <"$LOG" | tr -d ' ')"
grep -E "\[build\] [0-9]+ page\(s\) built|\[build\] Complete!|✓ built in|Test Files|Tests +[0-9]+|Running [0-9]+ tests|^ +[0-9]+ (passed|failed|flaky|skipped|did not run)|Found [0-9]+ errors?" "$LOG" | tail -20
if [ "$CODE" -ne 0 ]; then
  echo "--- failures ---"
  grep -nE "error TS[0-9]+|\[ERROR\]|^error|Error:|✘|×|FAIL |AssertionError|Expected|Received" -A3 "$LOG" | head -80
fi
exit "$CODE"
