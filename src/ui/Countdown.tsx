import { useEffect } from 'react';
import { useRace } from '../core/store';
export function Countdown() {
  const phase = useRace((s) => s.phase),
    count = useRace((s) => s.countdown);
  useEffect(() => {
    if (phase !== 'countdown') return;
    const timer = window.setInterval(() => useRace.getState().tickCountdown(), 1000);
    return () => clearInterval(timer);
  }, [phase]);
  if (phase === 'countdown')
    return (
      <div className="countdown" role="status" aria-label="Đếm ngược">
        <small>SẴN SÀNG XUẤT PHÁT</small>
        <strong key={count}>{count}</strong>
        <div className="start-lights">
          {[0, 1, 2].map((i) => (
            <i key={i} className={i >= 3 - count ? 'lit' : ''} />
          ))}
        </div>
      </div>
    );
  return phase === 'racing' ? (
    <div className="go-text" aria-hidden="true">
      GO!
    </div>
  ) : null;
}
