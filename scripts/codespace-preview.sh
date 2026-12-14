#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DISPLAY_NUM="${DISPLAY_NUM:-99}"
VNC_PORT="${VNC_PORT:-5900}"
WEB_PORT="${WEB_PORT:-6080}"
WEB_ROOT="${WEB_ROOT:-/tmp/amine-novnc}"
GEOMETRY="${GEOMETRY:-1280x800x24}"

export DISPLAY=":${DISPLAY_NUM}"

if ! command -v Xvfb >/dev/null 2>&1 || ! command -v x11vnc >/dev/null 2>&1; then
  echo "Missing Xvfb/x11vnc. Install them first:" >&2
  echo "  sudo apt-get install -y --no-install-recommends xvfb x11vnc fluxbox novnc websockify" >&2
  exit 1
fi

if ! pgrep -f "Xvfb ${DISPLAY}" >/dev/null 2>&1; then
  nohup Xvfb "${DISPLAY}" -screen 0 "${GEOMETRY}" -nolisten tcp >/tmp/amine-xvfb.log 2>&1 &
  sleep 1
fi

if ! pgrep -x fluxbox >/dev/null 2>&1; then
  nohup fluxbox >/tmp/amine-fluxbox.log 2>&1 &
fi

if ! pgrep -f "x11vnc.*-rfbport ${VNC_PORT}" >/dev/null 2>&1; then
  nohup x11vnc -display "${DISPLAY}" -forever -shared -rfbport "${VNC_PORT}" -nopw -localhost \
    >/tmp/amine-x11vnc.log 2>&1 &
  sleep 1
fi

mkdir -p "${WEB_ROOT}"
for item in /usr/share/novnc/*; do
  name="$(basename "${item}")"
  [ -e "${WEB_ROOT}/${name}" ] || ln -s "${item}" "${WEB_ROOT}/${name}"
done
cat >"${WEB_ROOT}/index.html" <<'HTML'
<!doctype html>
<meta charset="utf-8" />
<title>Amine VNC</title>
<meta http-equiv="refresh" content="0; url=vnc.html?autoconnect=1&resize=scale" />
<a href="vnc.html?autoconnect=1&resize=scale">Open Amine</a>
HTML

WEBSOCKIFY_PID="$(pgrep -f "websockify.*${WEB_PORT}" | head -1 || true)"
if [ -n "${WEBSOCKIFY_PID}" ] && ! tr '\0' ' ' <"/proc/${WEBSOCKIFY_PID}/cmdline" | grep -q -- "${WEB_ROOT}"; then
  kill "${WEBSOCKIFY_PID}" 2>/dev/null || true
  sleep 1
  WEBSOCKIFY_PID=""
fi
if [ -z "${WEBSOCKIFY_PID}" ]; then
  nohup websockify --web="${WEB_ROOT}" "${WEB_PORT}" "localhost:${VNC_PORT}" \
    >/tmp/amine-novnc.log 2>&1 &
  sleep 1
fi

if [ "$#" -gt 0 ]; then
  APP=("$@")
else
  APP=("${ROOT_DIR}/dist/linux-unpacked/amine-launcher")
fi

if [ ! -x "${APP[0]}" ]; then
  echo "Launcher binary not found: ${APP[0]}" >&2
  echo "Build it first with: npm run build:unpack" >&2
  exit 1
fi

APP_NAME="$(basename "${APP[0]}")"
if ! pgrep -x "${APP_NAME}" >/dev/null 2>&1; then
  nohup "${APP[@]}" --no-sandbox >/tmp/amine-app.log 2>&1 &
  sleep 2
fi

if command -v gh >/dev/null 2>&1 && [ -n "${CODESPACE_NAME:-}" ]; then
  gh codespace ports visibility "${WEB_PORT}:private" -c "${CODESPACE_NAME}" >/dev/null 2>&1 || true
fi

if [ -n "${CODESPACE_NAME:-}" ] && [ -n "${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-}" ]; then
  echo "Open: https://${CODESPACE_NAME}-${WEB_PORT}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}/vnc.html?autoconnect=1&resize=scale"
else
  echo "Open: http://localhost:${WEB_PORT}/vnc.html?autoconnect=1&resize=scale"
fi
