import { useRace } from '../core/store';
import { Menu } from './Menu';
import { HUD } from './HUD';
import { Countdown } from './Countdown';
import { Results } from './Results';
import { Minimap } from './Minimap';
import { TouchControls } from './TouchControls';

export function Interface() {
  const phase = useRace((s) => s.phase);
  const muted = useRace((s) => s.muted);
  const theme = useRace((s) => s.theme);
  const toggleTheme = useRace((s) => s.toggleTheme);
  const toggleMute = useRace((s) => s.toggleMute);

  return (
    <div className={`interface phase-${phase} theme-${theme}`}>
      <header className="header">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            useRace.getState().menu();
          }}
          aria-label="NEON RUSH — Về menu"
        >
          <svg width="29" height="28" viewBox="0 0 29 28" fill="none">
            <path
              d="M1 25L14.5 2L28 25H20L14.5 15L9 25Z"
              fill={theme === 'neon' ? '#00f0ff' : 'currentColor'}
            />
          </svg>
          <strong style={{ color: theme === 'neon' ? '#00f0ff' : undefined }}>NEON</strong>
          <span>
            RUSH
            <br />
            CIRCUIT
          </span>
        </a>
        <div className="header-right">
          <button
            className="theme-button"
            onClick={toggleTheme}
            aria-label="Đổi theme"
            title="Đổi phong cách Đêm Neon / Ngày Alpine"
          >
            {theme === 'neon' ? '🌙 NEON ĐÊM' : '☀ NGÀY ALPINE'}
          </button>
          <button
            className="sound-button"
            onClick={toggleMute}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            aria-pressed={!muted}
          >
            {muted ? '◖×' : '◖))'}
            <span>ÂM THANH</span>
          </button>
          <span className="session-label">
            <i /> CHẾ ĐỘ ĐƠN
          </span>
          {phase !== 'menu' && (
            <button
              className="utility"
              onClick={() => useRace.getState().menu()}
              aria-label="Thoát về menu"
            >
              ×
            </button>
          )}
        </div>
      </header>
      {phase === 'menu' && <Menu />}
      {(phase === 'countdown' || phase === 'racing') && <HUD />}
      {(phase === 'countdown' || phase === 'racing') && <Minimap />}
      {phase === 'menu' && <Minimap menu />}
      <Countdown />
      <TouchControls />
      {phase === 'finished' && <Results />}
      {phase === 'menu' && (
        <div className="scene-caption">
          <span className="caption-line" />
          <small>ĐỘNG CƠ SẴN SÀNG.</small>
          <strong>BẠN ĐÃ SẴN SÀNG?</strong>
          <div>
            CYBER ALPINE CIRCUIT <span>—</span> 03 LAPS
          </div>
        </div>
      )}
    </div>
  );
}
