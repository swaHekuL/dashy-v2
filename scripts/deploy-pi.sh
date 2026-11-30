#!/bin/bash
# Update Dashy on the Pi without rebooting. Run ON the Pi:
#   ssh -i ~/.ssh/dashy_pi swahekul@192.168.68.62 'bash ~/dashy-v2/scripts/deploy-pi.sh'
#
# Never use `pkill -f "node.*next"` over ssh: the pattern also matches the ssh shell's own
# command line, so the shell kills itself before it restarts anything. That is why deploys used
# to need a reboot. Here we match anchored command-line patterns (^next-server) that cannot match the shell itself.
set -euo pipefail
export PATH=/home/swahekul/.nvm/versions/node/v20.20.2/bin:$PATH
cd ~/dashy-v2

git pull --ff-only
# Only reinstall when the lockfile changed.
if ! git diff --quiet 'HEAD@{1}' HEAD -- package-lock.json 2>/dev/null; then npm ci; fi
npm run build

# Stop the old server: `next-server` is the real process, `sh -c next start` its wrapper.
pkill -f '^next-server' || true
pkill -f '^sh -c next start' || true
for _ in 1 2 3 4 5; do pgrep -f '^next-server' >/dev/null || break; sleep 1; done

# Start the new one detached so it survives the ssh session closing.
setsid nohup npm start >> ~/dashy.log 2>&1 < /dev/null &

# Wait until it answers, then reload the kiosk browser.
for _ in $(seq 1 30); do
  curl -sf -o /dev/null http://localhost:3000/ && break
  sleep 1
done
curl -sf -o /dev/null http://localhost:3000/ || { echo "server did not come back" >&2; exit 1; }
# Ctrl+R, not F5: the dashboard treats F5 / Shift+F5 as the remote's camera toggle.
W=$(DISPLAY=:0 xdotool search --name 'localhost:3000 - Chromium' 2>/dev/null | head -1 || true)
if [ -n "$W" ]; then
  DISPLAY=:0 xdotool windowfocus --sync "$W" && sleep 1 && DISPLAY=:0 xdotool key --clearmodifiers ctrl+r || true
fi
echo "deployed $(git rev-parse --short HEAD)"
