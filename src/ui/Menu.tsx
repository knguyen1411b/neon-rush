import { useRace } from '../core/store';
import { trackLength } from '../components/Track/trackSpline';
import { TRACK_CONFIGS, type TrackId } from '../components/Track/tracks';
import { CARS, type CarId } from '../core/cars';
import { formatTime } from './format';

export function Menu() {
  const records = useRace((s) => s.records);
  const theme = useRace((s) => s.theme);
  const track = useRace((s) => s.track);
  const setTrack = useRace((s) => s.setTrack);
  const car = useRace((s) => s.car);
  const setCar = useRace((s) => s.setCar);
  const carColor = useRace((s) => s.carColor);
  const setCarColor = useRace((s) => s.setCarColor);
  const menuTab = useRace((s) => s.menuTab);
  const setMenuTab = useRace((s) => s.setMenuTab);
  const aiDifficulty = useRace((s) => s.aiDifficulty);
  const setAiDifficulty = useRace((s) => s.setAiDifficulty);
  const isNeon = theme === 'neon';

  const currentTrackConfig = TRACK_CONFIGS[track] || TRACK_CONFIGS.alpine;
  const currentCarSpec = CARS[car] || CARS['apex-gt'];
  const trackPb = records.bestLapByTrack?.[track] || (track === 'alpine' ? records.bestLap : null);

  return (
    <section className="menu-panel">
      {/* Navigation Tabs */}
      <div className="menu-tabs">
        <button
          className={`menu-tab ${menuTab === 'race' ? 'active' : ''}`}
          onClick={() => setMenuTab('race')}
        >
          🏁 CUỘC ĐUA
        </button>
        <button
          className={`menu-tab ${menuTab === 'garage' ? 'active' : ''}`}
          onClick={() => setMenuTab('garage')}
        >
          🚗 GARA XE
        </button>
        <button
          className={`menu-tab ${menuTab === 'tracks' ? 'active' : ''}`}
          onClick={() => setMenuTab('tracks')}
        >
          🗺️ ĐƯỜNG ĐUA
        </button>
      </div>

      {/* --- TAB 1: CUỘC ĐUA (RACE) --- */}
      {menuTab === 'race' && (
        <div className="menu-tab-content">
          <div className="eyebrow">
            <span className="live-dot" /> {isNeon ? 'NEON CYBER CIRCUIT' : 'ALPINE RACING'}
          </div>
          <h1>
            {isNeon ? 'NEON' : 'ĐÁNH THỨC'}
            <br />
            <span className="glow-text">{isNeon ? 'RUSH.' : 'TAY ĐUA.'}</span>
          </h1>
          <p className="intro">
            Tốc độ xé gió. Khúc cua rực sáng ánh đèn neon. Bứt tốc với Nitro Boost.
            <br />
            Một cuộc đua arcade đỉnh cao — ngay trên trình duyệt của bạn.
          </p>

          {/* Quick Info Cards */}
          <div className="quick-summary">
            <div className="summary-pill" onClick={() => setMenuTab('tracks')}>
              <small>ĐƯỜNG ĐUA</small>
              <strong>{currentTrackConfig.name}</strong>
              <span>{Math.round(trackLength)}m · 3 Vòng ↗</span>
            </div>
            <div className="summary-pill" onClick={() => setMenuTab('garage')}>
              <small>XE ĐANG CHỌN</small>
              <div className="car-summary-row">
                <i className="color-dot" style={{ background: carColor }} />
                <strong>{currentCarSpec.name}</strong>
              </div>
              <span>{currentCarSpec.category} ↗</span>
            </div>
          </div>

          <div className="race-stats">
            <div>
              <strong>03</strong>
              <small>VÒNG ĐUA</small>
            </div>
            <div>
              <strong>04</strong>
              <small>TAY ĐUA</small>
            </div>
            <div>
              <strong>
                {Math.round(trackLength)}
                <em>m</em>
              </strong>
              <small>CHIỀU DÀI</small>
            </div>
            <div>
              <strong>{trackPb ? formatTime(trackPb) : '—:——'}</strong>
              <small>KỶ LỤC CỦA BẠN</small>
            </div>
          </div>

          <div className="difficulty-row">
            <small>ĐỘ KHÓ AI</small>
            <div className="difficulty-pills">
              {(['easy', 'medium', 'hard'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`diff-btn ${aiDifficulty === d ? 'active' : ''}`}
                  onClick={() => setAiDifficulty(d)}
                >
                  {d === 'easy' ? 'DỄ' : d === 'medium' ? 'VỪA' : 'KHÓ'}
                </button>
              ))}
            </div>
          </div>

          <button className="primary start-button" onClick={() => useRace.getState().start()}>
            BẮT ĐẦU ĐUA <span>↗</span>
          </button>

          <div className="keyboard-hint">
            <span>🎮/⌨</span> <strong>WASD / Gamepad</strong>: Lái · <strong>SPACE / B</strong>:
            Drift · <strong>SHIFT / A</strong>: Nitro · <strong>C / Y</strong>: Đổi Camera
          </div>
        </div>
      )}

      {/* --- TAB 2: GARA XE (GARAGE) --- */}
      {menuTab === 'garage' && (
        <div className="menu-tab-content garage-tab">
          <div className="eyebrow">CHỌN VÀ TÙY BIẾN CHIẾN MÃ</div>
          <h2>GARA XE ĐUA</h2>

          {/* Car Cards Selector */}
          <div className="car-cards-grid">
            {(Object.keys(CARS) as CarId[]).map((id) => {
              const spec = CARS[id];
              const isSelected = car === id;
              return (
                <div
                  key={id}
                  className={`car-select-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setCar(id)}
                >
                  <small>{spec.category}</small>
                  <h3>{spec.name}</h3>
                  <span className="car-tagline">{spec.tagline}</span>
                  {isSelected && <div className="selected-badge">ĐANG CHỌN</div>}
                </div>
              );
            })}
          </div>

          {/* Selected Car Details */}
          <div className="car-detail-panel">
            <p className="car-desc">{currentCarSpec.description}</p>

            {/* Stat Bars */}
            <div className="stat-bars-container">
              <div className="stat-row">
                <small>TỐC ĐỘ TỐI ĐA ({currentCarSpec.maxSpeed * 3.6} km/h)</small>
                <div className="stat-bar-track">
                  <div
                    className="stat-bar-fill speed"
                    style={{ width: `${(currentCarSpec.stats.speed / 10) * 100}%` }}
                  />
                </div>
              </div>
              <div className="stat-row">
                <small>GIA TỐC</small>
                <div className="stat-bar-track">
                  <div
                    className="stat-bar-fill accel"
                    style={{ width: `${(currentCarSpec.stats.acceleration / 10) * 100}%` }}
                  />
                </div>
              </div>
              <div className="stat-row">
                <small>
                  KỸ NĂNG DRIFT & NẠP NITRO (+
                  {Math.round((currentCarSpec.nitroChargeRate / 0.28 - 1) * 100)}%)
                </small>
                <div className="stat-bar-track">
                  <div
                    className="stat-bar-fill drift"
                    style={{ width: `${(currentCarSpec.stats.drift / 10) * 100}%` }}
                  />
                </div>
              </div>
              <div className="stat-row">
                <small>ĐỘ NHẠY LÁI</small>
                <div className="stat-bar-track">
                  <div
                    className="stat-bar-fill handling"
                    style={{ width: `${(currentCarSpec.stats.handling / 10) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Color Palette */}
            <div className="color-selector">
              <small>MÀU SƠN & ĐÈN NEON GẦM XE:</small>
              <div className="color-swatches">
                {currentCarSpec.colors.map((c) => (
                  <button
                    key={c}
                    className={`color-swatch ${carColor === c ? 'active' : ''}`}
                    style={{ background: c }}
                    onClick={() => setCarColor(c)}
                    aria-label={`Chọn màu ${c}`}
                  />
                ))}
              </div>
            </div>

            <button className="primary" onClick={() => setMenuTab('race')}>
              XÁC NHẬN CHỌN XE <span>✓</span>
            </button>
          </div>
        </div>
      )}

      {/* --- TAB 3: ĐƯỜNG ĐUA (TRACKS) --- */}
      {menuTab === 'tracks' && (
        <div className="menu-tab-content tracks-tab">
          <div className="eyebrow">LỰA CHỌN ĐƯỜNG ĐUA</div>
          <h2>BẢN ĐỒ THI ĐẤU</h2>

          <div className="tracks-list">
            {(Object.keys(TRACK_CONFIGS) as TrackId[]).map((id) => {
              const cfg = TRACK_CONFIGS[id];
              const isSelected = track === id;
              const pb = records.bestLapByTrack?.[id] || (id === 'alpine' ? records.bestLap : null);

              return (
                <div
                  key={id}
                  className={`track-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setTrack(id)}
                >
                  <div className="track-header">
                    <div>
                      <small>{cfg.type}</small>
                      <h3>{cfg.name}</h3>
                      <p>{cfg.subtitle}</p>
                    </div>
                    <span className="difficulty-tag">{cfg.difficulty}</span>
                  </div>

                  <div className="track-meta">
                    <div>
                      <small>CHIỀU DÀI</small>
                      <strong>~{cfg.lengthApprox}m</strong>
                    </div>
                    <div>
                      <small>VÒNG ĐUA</small>
                      <strong>03 Vòng</strong>
                    </div>
                    <div>
                      <small>KỶ LỤC CỦA BẠN</small>
                      <strong className="pb-highlight">{pb ? formatTime(pb) : 'Chưa có'}</strong>
                    </div>
                  </div>

                  <button
                    className={isSelected ? 'track-btn active' : 'track-btn'}
                    onClick={(e) => {
                      e.stopPropagation();
                      setTrack(id);
                      setMenuTab('race');
                    }}
                  >
                    {isSelected ? 'ĐANG CHỌN (BẤM ĐỂ ĐUA)' : 'CHỌN ĐƯỜNG ĐUA NÀY'}
                  </button>
                </div>
              );
            })}
          </div>

          <button className="text-button" onClick={() => setMenuTab('race')}>
            ← Quay lại màn hình chính
          </button>
        </div>
      )}

      <div className="menu-foot">
        <span>03 / NEON RUSH GARA & TRACKS</span>
        <span>ĐUA THEO CÁCH CỦA BẠN.</span>
      </div>
    </section>
  );
}
