import { useEffect, useRef } from 'react';
import { useControls, Leva } from 'leva';
import { CAR } from '../core/constants';
import { runtime } from '../core/runtime';
import { createLapState } from '../core/raceMachine';
import { useRace } from '../core/store';
import { audioStatus } from '../hooks/useAudio';
export function DevPanel() {
  const output = useRef<HTMLOutputElement>(null);
  useControls(
    'Arcade controller',
    () =>
      Object.fromEntries(
        Object.entries(CAR).map(([key, value]) => [
          key,
          {
            value,
            min: 0.05,
            max: key === 'maxSpeed' ? 70 : 40,
            step: 0.05,
            onChange: (v: number) => {
              CAR[key as keyof typeof CAR] = v;
            },
          },
        ]),
      ),
    [],
  );
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (output.current)
        output.current.textContent = JSON.stringify({
          speed: +(runtime.speed * 3.6).toFixed(1),
          fps: runtime.fps,
          bloom: useRace.getState().bloom,
          shadows: useRace.getState().shadows,
          roadReady: runtime.roadReady,
          audio: audioStatus,
          fx: runtime.fx,
          drift: runtime.drift,
          racers: runtime.racers.map((r) => ({
            id: r.id,
            lap: r.lap.completedLaps,
            next: r.lap.nextCheckpoint,
            speed: +r.speed.toFixed(1),
            resets: r.resets,
            maxDistance: +r.maxDistance.toFixed(2),
            finish: r.lap.finishedAt,
            u: +r.u.toFixed(3),
            bodyEnabled: runtime.bodies.get(r.id === 0 ? 'player' : `ai-${r.id}`)?.isEnabled(),
            bodyPosition: runtime.bodies.get(r.id === 0 ? 'player' : `ai-${r.id}`)?.translation(),
          })),
          rank: useRace.getState().rank,
          side: +runtime.lateralSpeed.toFixed(2),
          ticks: runtime.ticks,
          carRenders: runtime.carRenders,
          probe: runtime.probe,
          lap: runtime.lap.completedLaps,
          next: runtime.lap.nextCheckpoint,
          offroad: runtime.offroad,
          crash: runtime.crash,
          sensorProbe: runtime.sensorProbe,
          phase: useRace.getState().phase,
          elapsed: runtime.elapsed,
        });
    }, 200);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <Leva collapsed hidden={!new URLSearchParams(location.search).has('controls')} />
      <aside className="diagnostics">
        <button
          onClick={() => {
            if (useRace.getState().phase === 'racing')
              Object.assign(runtime.probe, {
                active: true,
                elapsed: 7.01,
                maxSpeed: 0,
                maxLateral: 0,
                maxTilt: 0,
                done: false,
              });
          }}
        >
          Kiểm tra drift khi đang đua
        </button>
        <button onClick={() => useRace.setState({ bloom: !useRace.getState().bloom })}>
          Bật/tắt Bloom đo FPS
        </button>
        <button onClick={() => useRace.setState({ shadows: !useRace.getState().shadows })}>
          Bật/tắt Shadow đo FPS
        </button>
        <button
          onClick={() => {
            useRace.getState().menu();
            runtime.autoDrive = true;
            runtime.autoSpeed = 22;
            useRace.getState().start();
          }}
        >
          Chạy thử 1x đo FPS
        </button>
        <button
          onClick={() => {
            useRace.getState().menu();
            runtime.autoDrive = true;
            runtime.autoSpeed = 22;
            useRace.getState().start();
            runtime.qaSpeed = 32;
          }}
        >
          Kiểm tra 4 xe nhanh
        </button>
        <button
          onClick={() => {
            useRace.getState().menu();
            runtime.autoDrive = true;
            runtime.autoSpeed = 10;
            useRace.getState().start();
            runtime.qaSpeed = 32;
          }}
        >
          Kiểm tra 4 xe chậm
        </button>
        <button onClick={() => document.body.classList.toggle('hide-hud')}>
          Ẩn/hiện HUD đo FPS
        </button>
        <button
          onClick={() => {
            useRace.getState().menu();
            useRace.getState().start();
            runtime.sensorProbe = {
              active: true,
              elapsed: 0,
              lap: createLapState(),
              asPlayer: true,
            };
          }}
        >
          Kiểm tra UI 3 vòng
        </button>
        <button
          onClick={() => {
            runtime.crash.pending = true;
          }}
        >
          Kiểm tra CCD 42 m/s
        </button>
        <button
          onClick={() => {
            runtime.sensorProbe = {
              active: true,
              elapsed: 0,
              lap: createLapState(),
              asPlayer: false,
            };
          }}
        >
          Kiểm tra sensor một vòng
        </button>
        <button
          onClick={() => {
            runtime.reset++;
            Object.assign(runtime.probe, {
              active: true,
              elapsed: 0,
              maxSpeed: 0,
              maxLateral: 0,
              maxTilt: 0,
              done: false,
            });
          }}
        >
          Chạy kiểm tra M1 (10 giây)
        </button>
        <button onClick={() => runtime.reset++}>Reset xe</button>
        <output ref={output} aria-label="Chẩn đoán vật lý" />
      </aside>
    </>
  );
}
