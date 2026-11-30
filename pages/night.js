import { useState, useEffect } from 'react';

// Night clock test page: black screen, one dim red time readout. Red keeps the room dark
// (and keeps night vision). The panel backlight can't be dimmed, so keep everything else black.
const COLOR = '#7a0f0f';
const DATE_COLOR = '#6a0d0d';

export default function Night() {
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
    ? now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : '';

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, Helvetica, sans-serif',
    }}>
      <div style={{ color: COLOR, fontSize: 200, fontWeight: 700, lineHeight: 1 }}>
        {time}<span style={{ fontSize: 48, marginLeft: 16 }}>{ampm}</span>
      </div>
      <div style={{ color: DATE_COLOR, fontSize: 64, fontWeight: 700, marginTop: 20 }}>{date}</div>
    </div>
  );
}
