import { useEffect, useRef } from 'react';
import { useRace } from '../core/store';
import { runtime } from '../core/runtime';
import { bestLap } from '../core/raceMachine';
import { CARS } from '../core/cars';
import { formatTime } from './format';
import { Standings } from './Standings';

export function HUD() {
  const lap = useRace((s) => s.lap),
    rank = useRace((s) => s.rank),
    cameraMode = useRace((s) => s.cameraMode),
    cycleCamera = useRace((s) => s.cycleCamera),
    records = useRace((s) => s.records),
    track = useRace((s) => s.track),
    car = useRace((s) => s.car);

  const currentCarSpec = CARS[car] || CARS['apex-gt'];
  const trackPb = records.bestLapByTrack?.[track] || (track === 'alpine' ? records.bestLap : null);

  const speed = useRef<HTMLSpanElement>(null),
    time = useRef<HTMLElement>(null),
    best = useRef<HTMLElement>(null),
    arc = useRef<HTMLDivElement>(null),
    drift = useRef<HTMLSpanElement>(null),
    nitroFill = useRef<HTMLDivElement>(null),
    nitroVal = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastArc = '';
    const write = (element: HTMLElement | null, value: string) => {
      if (element && element.textContent !== value) element.textContent = value;
    };

    function update() {
      const kph = Math.abs(runtime.speed) * 3.6;
      write(speed.current, Math.round(kph).toString().padStart(3, '0'));
      write(time.current, formatTime(runtime.elapsed));
      write(best.current, formatTime(bestLap(runtime.lap)));

      const angle = `${Math.round(Math.min(kph / 175, 1) * 240)}deg`;
      if (arc.current && angle !== lastArc) {
        arc.current.style.setProperty('--speed', angle);
        lastArc = angle;
      }

      write(
        drift.current,
        runtime.offroad
          ? 'NGOÀI ĐƯỜNG'
          : runtime.boosting
            ? 'NITRO BOOST!'
            : runtime.drift
              ? 'DRIFT (+NITRO)'
              : 'SẴN SÀNG',
      );

      // Nitro bar update
      const pct = Math.round(Math.max(0, Math.min(1, runtime.boost)) * 100);
      write(nitroVal.current, runtime.boosting ? 'BOOST!' : `${pct}%`);
      if (nitroFill.current) {
        nitroFill.current.style.width = `${pct}%`;
        if (runtime.boosting) {
          nitroFill.current.className = 'nitro-fill boosting';
        } else if (pct >= 95) {
          nitroFill.current.className = 'nitro-fill full';
        } else {
          nitroFill.current.className = 'nitro-fill';
        }
      }
    }

    const timer = window.setInterval(update, 1000 / 30);
    update();
    return () => clearInterval(timer);
  }, []);

  const cameraLabels: Record<string, string> = {
    chase: 'ĐUÔI XE',
    hood: 'NẮP CAPO',
    close: 'CẬN CẢNH',
  };

  return (
    <div className="hud">
      <div className="lap-card">
        <small>VÒNG ĐUA</small>
        <strong>
          {String(lap).padStart(2, '0')}
          <span> / 03</span>
        </strong>
      </div>

      <div className="time-card">
        <div>
          <small>THỜI GIAN</small>
          <b ref={time}>00:00.00</b>
        </div>
        <div>
          <small>VÒNG NÀY</small>
          <b ref={best}>—:——.——</b>
        </div>
        {trackPb !== null && (
          <div className="pb-row">
            <small>KỶ LỤC CỦA BẠN</small>
            <span className="pb-time">{formatTime(trackPb)}</span>
          </div>
        )}
      </div>

      <div className="position-card">
        <small>VỊ TRÍ</small>
        <strong>
          {rank}
          <span> / 4</span>
        </strong>
        <div>
          <i /> BẠN · {currentCarSpec.name.toUpperCase()}
        </div>
        <button
          className="camera-pill"
          onClick={cycleCamera}
          title="Bấm hoặc nhấn phím C để đổi góc nhìn"
        >
          📷 {cameraLabels[cameraMode] || cameraMode}
        </button>
      </div>

      <Standings />

      <div className="speed-cluster">
        <div ref={arc} className="speedometer">
          <div className="speed-arc" />
          <small>KM/H</small>
          <span ref={speed}>000</span>
          <b ref={drift}>SẴN SÀNG</b>
        </div>

        {/* Nitro Meter */}
        <div className="nitro-gauge">
          <div className="nitro-label-row">
            <small>NITRO ENERGY</small>
            <span ref={nitroVal} className="nitro-val">
              60%
            </span>
          </div>
          <div className="nitro-track">
            <div ref={nitroFill} className="nitro-fill" style={{ width: '60%' }} />
          </div>
        </div>
      </div>

      <div className="drive-hint">
        <kbd>W</kbd> GA <kbd>S</kbd> PHANH <kbd>A/D</kbd> LÁI <kbd>SPACE</kbd> DRIFT{' '}
        <kbd>SHIFT</kbd> NITRO <kbd>C</kbd> CAMERA <kbd>R</kbd> RESET
      </div>
    </div>
  );
}
