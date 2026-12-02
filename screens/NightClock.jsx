import { useState, useEffect } from 'react';

// Night clock: black screen, one dim red time readout. Red keeps the room dark (and keeps night
// vision). The panel backlight can't be dimmed, so keep everything else black.
const COLOR = '#7a0f0f';

export default function NightClock() {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const time = now
    ? now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/, '')
    : '';
  const ampm = now ? (now.getHours() < 12 ? 'AM' : 'PM') : '';
  const date = now
    ? now.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' +
      now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '';

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100, background: '#000', display: 'flex',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Arial, Helvetica, sans-serif',
    }}>
      <div style={{ color: COLOR, fontSize: 200, fontWeight: 700, lineHeight: 1 }}>
        {time}<span style={{ fontSize: 48, marginLeft: 16 }}>{ampm}</span>
      </div>
      <div style={{
        color: COLOR, fontSize: 96, fontWeight: 700, marginTop: 20, whiteSpace: 'nowrap',
        WebkitTextStroke: `2px ${COLOR}`, // thickens the glyphs so they read from across the room
      }}>{date}</div>
    </div>
  );
}
