import { useEffect, useMemo, useRef } from 'react';
import { switchTrack } from '../components/Track/trackSpline';
import { TRACK_CONFIGS } from '../components/Track/tracks';
import { runtime } from '../core/runtime';
import { useRace } from '../core/store';

export function Minimap({ menu = false }: { menu?: boolean }) {
  const dots = useRef<SVGGElement>(null);
  const track = useRace((s) => s.track);
  const trackInfo = TRACK_CONFIGS[track] || TRACK_CONFIGS.alpine;

  const { path, toMap } = useMemo(() => {
    const samples = switchTrack(track).samples;
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    samples.forEach((s) => {
      if (s.point.x < minX) minX = s.point.x;
      if (s.point.x > maxX) maxX = s.point.x;
      if (s.point.z < minZ) minZ = s.point.z;
      if (s.point.z > maxZ) maxZ = s.point.z;
    });
    const width = maxX - minX || 1;
    const height = maxZ - minZ || 1;
    const padding = 22;
    const availableW = 198 - padding * 2;
    const availableH = 160 - padding * 2;
    const scale = Math.min(availableW / width, availableH / height);

    const mapFn = (x: number, z: number) => ({
      x: 99 + (x - (minX + maxX) / 2) * scale,
      y: 80 + (z - (minZ + maxZ) / 2) * scale,
    });

    const d =
      samples
        .map((s, i) => {
          const pt = mapFn(s.point.x, s.point.z);
          return `${i ? 'L' : 'M'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        })
        .join(' ') + ' Z';

    return { path: d, toMap: mapFn };
  }, [track]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      dots.current?.childNodes.forEach((node, i) => {
        const el = node as SVGCircleElement;
        const r = runtime.racers[i];
        if (r && el) {
          const p = toMap(r.position.x, r.position.z);
          el.setAttribute('cx', String(p.x));
          el.setAttribute('cy', String(p.y));
        }
      });
    }, 100);
    return () => clearInterval(timer);
  }, [toMap]);

  return (
    <div className={menu ? 'minimap menu-map' : 'minimap'} aria-label={`Sơ đồ ${trackInfo.name}`}>
      <small>{trackInfo.name.toUpperCase()}</small>
      <svg viewBox="0 0 198 160" role="img" aria-label="Đường đua khép kín và vị trí 4 xe">
        <path d={path} fill="none" stroke="#00f0ff22" strokeWidth="11" />
        <path d={path} fill="none" stroke="#00f0ff" strokeWidth="2.5" strokeLinejoin="round" />
        {!menu && (
          <g ref={dots}>
            {runtime.racers.map((r) => (
              <circle
                key={r.id}
                r={r.id === 0 ? 4 : 2.8}
                fill={r.color}
                stroke="#080e18"
                strokeWidth="1.5"
              />
            ))}
          </g>
        )}
      </svg>
      <span>
        01 <i /> {menu ? `${trackInfo.lengthApprox} M · 03 VÒNG` : 'BẠN'}
      </span>
    </div>
  );
}
