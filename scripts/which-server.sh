#!/usr/bin/env bash
# Read-only helper: identify which VEYRA project owns a development port.
# Prints PID, parent PID, working directory and command only. It never reads
# environment variables, so no keys or secrets are displayed.
#
# Usage:  bash scripts/which-server.sh [3000 3001 ...]
set -u

PORTS=("$@")
if [ "${#PORTS[@]}" -eq 0 ]; then PORTS=(3000 3001 3002 3003); fi

for port in "${PORTS[@]}"; do
  echo "===== port ${port} ====="
  pids=$(ss -ltnp 2>/dev/null | grep ":${port} " | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u)
  if [ -z "$pids" ]; then
    echo "no listener"
    continue
  fi
  for pid in $pids; do
    echo "PID:        ${pid}"
    echo "PPID:       $(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' ')"
    echo "Working dir: $(readlink -f "/proc/${pid}/cwd" 2>/dev/null)"
    echo "Command:    $(ps -o args= -p "$pid" 2>/dev/null | cut -c1-200)"
  done
done
