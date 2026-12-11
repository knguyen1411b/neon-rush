import { useRace } from '../core/store';
import { runtime } from '../core/runtime';
import { formatTime } from './format';
export function Standings({ results = false }: { results?: boolean }) {
  const order = useRace((s) => s.order);
  useRace((s) => s.finishedCount);
  return (
    <ol className={results ? 'results-standings' : 'standings'} aria-label="Bảng xếp hạng">
      {order.map((id, index) => {
        const r = runtime.racers[id];
        return (
          <li key={id} className={id === 0 ? 'you' : ''}>
            <span>{index + 1}</span>
            <i style={{ background: r.color }} />
            <b>{r.name}</b>
            {results ? (
              <em>{r.lap.finishedAt === null ? 'Đang đua' : formatTime(r.lap.finishedAt)}</em>
            ) : (
              <em>{id === 0 ? 'APEX 01' : `AI 0${id}`}</em>
            )}
          </li>
        );
      })}
    </ol>
  );
}
