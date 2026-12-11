import { useEffect } from 'react';
import { Howl, Howler } from 'howler';
import { runtime } from '../core/runtime';
import { useRace } from '../core/store';
import { vibrateGamepad } from './useInput';
export const audioStatus = { armed: false, loaded: 0, playing: false, error: false };
export function useAudio() {
  useEffect(() => {
    let bank: {
        engine: Howl;
        drift: Howl;
        impact: Howl;
        beep: Howl;
        music: Howl;
        boost: Howl;
        pad: Howl;
      } | null = null,
      lastImpact = 0,
      lastCount = -1,
      lastPad = 0,
      wasBoosting = false;
    const unlock = () => {
      if (bank) return;
      const make = (name: string, loop = false) =>
        new Howl({
          src: [`/audio/${name}.wav`],
          loop,
          volume: 0,
          onload: () => {
            audioStatus.loaded++;
          },
          onloaderror: () => {
            audioStatus.error = true;
          },
        });
      bank = {
        engine: make('engine', true),
        drift: make('drift', true),
        impact: make('impact'),
        beep: make('beep'),
        music: make('music', true),
        boost: make('boost'),
        pad: make('pad'),
      };
      bank.engine.play();
      bank.drift.play();
      bank.music.play();
      audioStatus.armed = true;
      Howler.mute(useRace.getState().muted);
    };
    document.addEventListener('pointerdown', unlock, { once: true });
    document.addEventListener('keydown', unlock, { once: true });
    const timer = window.setInterval(() => {
      if (!bank) return;
      const state = useRace.getState(),
        racing = state.phase === 'racing',
        speed = Math.min(1.4, Math.abs(runtime.speed) / 42);
      Howler.mute(state.muted);
      const enginePitch = runtime.boosting ? 1.8 + speed * 0.8 : 0.55 + speed * 1.5;
      bank.engine.rate(enginePitch);
      bank.engine.volume(racing ? 0.14 + speed * 0.22 : 0);
      bank.drift.volume(racing && runtime.drift ? 0.28 : 0);
      bank.music.volume(state.phase === 'menu' ? 0.35 : 0.18);
      audioStatus.playing = bank.music.playing();

      // Trigger Boost sound on boost start
      if (racing && runtime.boosting && !wasBoosting) {
        bank.boost.volume(0.65);
        bank.boost.play();
        vibrateGamepad(200, 0.4, 0.6);
      }
      wasBoosting = runtime.boosting;

      // Trigger Boost Pad sound
      if (lastPad !== runtime.boostPadSerial) {
        lastPad = runtime.boostPadSerial;
        if (lastPad > 0) {
          bank.pad.volume(0.7);
          bank.pad.play();
          vibrateGamepad(180, 0.6, 0.8);
        }
      }

      if (state.phase === 'countdown' && lastCount !== state.countdown) {
        lastCount = state.countdown;
        bank.beep.volume(0.65);
        bank.beep.play();
      }
      if (state.phase === 'menu') lastCount = -1;
      if (lastImpact !== runtime.impactSerial) {
        lastImpact = runtime.impactSerial;
        if (lastImpact > 0) {
          bank.impact.volume(0.55);
          bank.impact.play();
          vibrateGamepad(220, 0.8, 0.9);
        }
      }
    }, 50);
    return () => {
      clearInterval(timer);
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
      if (bank) Object.values(bank).forEach((sound) => sound.unload());
      audioStatus.armed = false;
      audioStatus.playing = false;
      audioStatus.loaded = 0;
    };
  }, []);
}
