#!/bin/bash
set -e
Xvfb $DISPLAY -screen 0 ${SCREEN_W}x${SCREEN_H}x24 &
sleep 1
fluxbox >/dev/null 2>&1 &
sleep 1
x11vnc -display $DISPLAY -nopw -forever -shared -rfbport $VNC_PORT -quiet &
sleep 1
websockify --web=/usr/share/novnc $WS_PORT localhost:$VNC_PORT &
exec node server.js