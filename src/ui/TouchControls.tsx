import { useEffect, useState } from 'react';
import { touchInput } from '../hooks/useInput';
import { useRace } from '../core/store';

export function TouchControls() {
  const [hasTouch, setHasTouch] = useState(false);
  const phase = useRace((s) => s.phase);

  useEffect(() => {
    const checkTouch = () => {
      if (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.matchMedia('(pointer: coarse)').matches
      ) {
        setHasTouch(true);
      }
    };
    checkTouch();
    window.addEventListener('touchstart', () => setHasTouch(true), { once: true });
  }, []);

  if (!hasTouch || phase !== 'racing') return null;

  return (
    <div className="touch-controls-container" pointer-events="auto">
      {/* Steering controls (bottom left) */}
      <div className="touch-steering-cluster">
        <button
          type="button"
          className="touch-btn touch-btn-steer"
          onTouchStart={() => {
            touchInput.active = true;
            touchInput.steer = 1;
          }}
          onTouchEnd={() => {
            touchInput.steer = 0;
          }}
        >
          ◀
        </button>
        <button
          type="button"
          className="touch-btn touch-btn-steer"
          onTouchStart={() => {
            touchInput.active = true;
            touchInput.steer = -1;
          }}
          onTouchEnd={() => {
            touchInput.steer = 0;
          }}
        >
          ▶
        </button>
      </div>

      {/* Action pedals cluster (bottom right) */}
      <div className="touch-actions-cluster">
        <div className="touch-actions-row">
          <button
            type="button"
            className="touch-btn touch-btn-drift"
            onTouchStart={() => {
              touchInput.active = true;
              touchInput.handbrake = true;
            }}
            onTouchEnd={() => {
              touchInput.handbrake = false;
            }}
          >
            DRIFT
          </button>
          <button
            type="button"
            className="touch-btn touch-btn-boost"
            onTouchStart={() => {
              touchInput.active = true;
              touchInput.boost = true;
            }}
            onTouchEnd={() => {
              touchInput.boost = false;
            }}
          >
            NITRO
          </button>
        </div>
        <div className="touch-actions-row">
          <button
            type="button"
            className="touch-btn touch-btn-brake"
            onTouchStart={() => {
              touchInput.active = true;
              touchInput.throttle = -1;
            }}
            onTouchEnd={() => {
              touchInput.throttle = 0;
            }}
          >
            PHANH
          </button>
          <button
            type="button"
            className="touch-btn touch-btn-gas"
            onTouchStart={() => {
              touchInput.active = true;
              touchInput.throttle = 1;
            }}
            onTouchEnd={() => {
              touchInput.throttle = 0;
            }}
          >
            GA
          </button>
        </div>
      </div>
    </div>
  );
}
