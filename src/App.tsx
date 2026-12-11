import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { KeyboardControls } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { Perf } from 'r3f-perf';
import { Car } from './components/Car/Car';
import { FollowCamera } from './components/Camera/FollowCamera';
import { Track } from './components/Track/Track';
import { TrackDetails } from './components/Track/TrackDetails';
import { Scenery } from './components/Environment/Scenery';
import { DowntownScenery } from './components/Environment/DowntownScenery';
import { Lights } from './components/Environment/Lights';
import { Sky } from './components/Environment/Sky';
import { DrivingEffects } from './components/Car/DrivingEffects';
import { SensorProbe } from './components/Track/SensorProbe';
import { keyboardMap } from './hooks/useInput';
import { useAudio } from './hooks/useAudio';
import { DevPanel } from './ui/DevPanel';
import { Interface } from './ui/Interface';
import { RaceDirector } from './core/RaceDirector';
import { AICar } from './components/AI/AICar';
import { QAAccelerator } from './core/QAAccelerator';
import { useRace } from './core/store';
export default function App() {
  useAudio();
  const bloom = useRace((s) => s.bloom),
    shadows = useRace((s) => s.shadows),
    theme = useRace((s) => s.theme),
    track = useRace((s) => s.track);
  const debug = import.meta.env.DEV && new URLSearchParams(location.search).has('debug');
  const isNeon = theme === 'neon';
  const bgColor = isNeon ? '#060814' : '#c6d5c6';

  return (
    <KeyboardControls map={keyboardMap}>
      <Canvas
        shadows={shadows}
        dpr={1}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [-45, 85, -120], fov: 48 }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, isNeon ? 80 : 100, isNeon ? 280 : 310]} />
        <Lights />
        <Sky />
        <Suspense fallback={null}>
          <Physics timeStep={1 / 60}>
            <Track key={track} />
            <Car key={track} />
            {[1, 2, 3].map((slot) => (
              <AICar key={`${track}-${slot}`} slot={slot} />
            ))}
            <RaceDirector />
            {import.meta.env.DEV && <SensorProbe />}
            {import.meta.env.DEV && <QAAccelerator />}
          </Physics>
          <TrackDetails key={track} />
          {track === 'downtown' ? <DowntownScenery key="downtown" /> : <Scenery key="alpine" />}
          <DrivingEffects />
          <FollowCamera />
          {bloom && (
            <EffectComposer multisampling={0} enableNormalPass={false}>
              <Bloom
                mipmapBlur
                intensity={isNeon ? 0.75 : 0.35}
                luminanceThreshold={isNeon ? 0.45 : 0.75}
                luminanceSmoothing={0.25}
              />
            </EffectComposer>
          )}
        </Suspense>
        {debug && new URLSearchParams(location.search).has('perf') && (
          <Perf position="bottom-left" />
        )}
      </Canvas>
      <Interface />
      {debug && <DevPanel />}
    </KeyboardControls>
  );
}
