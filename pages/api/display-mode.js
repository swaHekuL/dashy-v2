// Display mode for the Pi screen, so a smart home app / shortcut can change it over the LAN:
//   normal  the rotating dashboard
//   clock   dim red night clock (screens/NightClock.jsx)
//   off     screen blanked (HDMI signal off, the panel's backlight goes dark)
//
// Read:   GET  /api/display-mode                 -> { mode }
// Change: POST /api/display-mode  {"mode":"clock"}   (or GET /api/display-mode?mode=clock)
//
// The mode is saved in data/display-mode.json so it survives a restart. No secrets in this file
// (public repo). Only reachable on the home network: the Cloudflare tunnel routes just
// /api/claude-notify.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const MODES = ['normal', 'clock', 'off'];
const FILE = path.join(process.cwd(), 'data', 'display-mode.json');

function readMode() {
  try {
    const m = JSON.parse(fs.readFileSync(FILE, 'utf8')).mode;
    return MODES.includes(m) ? m : 'normal';
  } catch {
    return 'normal';
  }
}

function writeMode(mode) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify({ mode, at: new Date().toISOString() }));
}

// Turn the HDMI signal off or on. Best effort: this only works on the Pi, which has an X display.
// `xset dpms force ...` also ENABLES DPMS, whose idle timeout (10 min) then blanks the screen on
// its own. The kiosk runs with DPMS disabled, so switch it back off after waking the screen.
function setScreenPower(on) {
  const xset = (args, next) => execFile('xset', args, {
    timeout: 2000, env: { ...process.env, DISPLAY: ':0' },
  }, () => next?.());
  if (on) xset(['dpms', 'force', 'on'], () => xset(['-dpms']));
  else xset(['+dpms'], () => xset(['dpms', 'force', 'off']));
}

export default function handler(req, res) {
  const asked = req.body?.mode ?? req.query.mode;
  if (asked !== undefined) {
    if (!MODES.includes(asked)) return res.status(400).json({ error: `mode must be one of ${MODES.join(', ')}` });
    writeMode(asked);
    setScreenPower(asked !== 'off');
    return res.status(200).json({ mode: asked });
  }
  const mode = readMode();
  // The dashboard polls this; if the screen was woken (remote key, etc.) while in "off", blank it again.
  if (mode === 'off') setScreenPower(false);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ mode });
}
