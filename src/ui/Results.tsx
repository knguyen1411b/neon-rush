import { useRace } from '../core/store';
import { runtime } from '../core/runtime';
import { bestLap } from '../core/raceMachine';
import { TRACK_CONFIGS } from '../components/Track/tracks';
import { CARS } from '../core/cars';
import { formatTime } from './format';
import { Standings } from './Standings';

export function Results() {
  const rank = useRace((s) => s.rank);
  const records = useRace((s) => s.records);
  const theme = useRace((s) => s.theme);
  const track = useRace((s) => s.track);
  const car = useRace((s) => s.car);

  const trackConfig = TRACK_CONFIGS[track] || TRACK_CONFIGS.alpine;
  const carSpec = CARS[car] || CARS['apex-gt'];
  const thisBest = bestLap(runtime.lap);
  const trackPb = records.bestLapByTrack?.[track] || (track === 'alpine' ? records.bestLap : null);
  const isNewRecord = thisBest !== null && trackPb !== null && thisBest <= trackPb;

  return (
    <section className="results-panel" aria-label="Kết quả cuộc đua">
      <div className="eyebrow">{isNewRecord ? '⭐ THIẾT LẬP KỶ LỤC MỚI!' : 'CỜ CA RÔ ĐÃ PHẤT'}</div>
      <h1>
        HOÀN THÀNH<span className={theme === 'neon' ? 'cyan-glow' : 'lime'}>.</span>
      </h1>
      <p>
        Bạn đã chinh phục <strong>{trackConfig.name}</strong> cùng chiến mã{' '}
        <strong style={{ color: '#00f0ff' }}>{carSpec.name}</strong>.
      </p>
      <div className="result-rank">
        P{rank}
        <small>VỊ TRÍ CỦA BẠN</small>
      </div>
      <div className="result-times">
        <div>
          <small>TỔNG THỜI GIAN</small>
          <strong>{formatTime(runtime.lap.finishedAt)}</strong>
        </div>
        <div>
          <small>VÒNG TỐT NHẤT</small>
          <strong>{formatTime(thisBest)}</strong>
        </div>
        {trackPb !== null && (
          <div>
            <small>KỶ LỤC ĐƯỜNG ĐUA</small>
            <strong className="record-highlight">{formatTime(trackPb)}</strong>
          </div>
        )}
      </div>
      <Standings results />
      <div className="lap-results">
        {runtime.lap.lapTimes.map((time, i) => (
          <div key={i}>
            <span>Vòng 0{i + 1}</span>
            <b>{formatTime(time)}</b>
          </div>
        ))}
      </div>
      <button className="primary" onClick={() => useRace.getState().start()}>
        CHƠI LẠI <span>↻</span>
      </button>
      <button className="text-button" onClick={() => useRace.getState().menu()}>
        Về menu
      </button>
    </section>
  );
}
