import { mkdirSync, writeFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';

const rate = 22050;
let seed = 981;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
};

function wav(name, seconds, sample) {
  const count = Math.floor(rate * seconds),
    out = Buffer.alloc(44 + count * 2);
  out.write('RIFF');
  out.writeUInt32LE(36 + count * 2, 4);
  out.write('WAVEfmt ', 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20); // PCM
  out.writeUInt16LE(1, 22); // mono
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36);
  out.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) {
    const val = sample(i / rate);
    out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, val)) * 32767), 44 + i * 2);
  }
  writeFileSync(`public/audio/${name}.wav`, out);
}

mkdirSync('public/audio', { recursive: true });

// Richer racing engine sound with turbo harmonics
wav('engine', 0.6, (t) => {
  const f0 = 75;
  const sub = Math.sin(t * Math.PI * 2 * f0 * 0.5) * 0.18;
  const h1 = Math.sin(t * Math.PI * 2 * f0) * 0.22;
  const h2 = Math.sin(t * Math.PI * 2 * f0 * 2) * 0.12;
  const h3 = Math.sin(t * Math.PI * 2 * f0 * 3) * 0.05;
  const turbo = Math.sin(t * Math.PI * 2 * 1450) * 0.025;
  const grit = noise() * 0.035;
  return sub + h1 + h2 + h3 + turbo + grit;
});

// Realistic drift tire screech
wav('drift', 1.0, (t) => {
  const mod = 1 + Math.sin(t * 35) * 0.3;
  const s = noise() * 0.28 * mod;
  const squeal = Math.sin(t * Math.PI * 2 * 820 * mod) * 0.08;
  const env = Math.min(1, t * 50, (1 - t) * 30);
  return (s + squeal) * env;
});

// Impact crash
wav('impact', 0.35, (t) => {
  const crack = (noise() * 0.75 + Math.sin(t * 440) * 0.3) * Math.exp(-t * 22);
  const lowBoom = Math.sin(t * Math.PI * 2 * 65) * 0.4 * Math.exp(-t * 12);
  return crack + lowBoom;
});

// Countdown beep
wav('beep', 0.18, (t) => {
  const tone = Math.sin(t * Math.PI * 2 * 880) * 0.22;
  const env = Math.min(1, t * 120, (0.18 - t) * 70);
  return tone * env;
});

// Nitro Boost rocket ignite / whoosh
wav('boost', 1.2, (t) => {
  const roar = noise() * 0.45 * Math.exp(-t * 1.5);
  const jet = Math.sin(t * Math.PI * 2 * (160 + t * 380)) * 0.2 * Math.exp(-t * 2);
  const whoosh = Math.sin(t * Math.PI * 2 * 60) * 0.25 * Math.exp(-t * 1.8);
  return (roar + jet + whoosh) * Math.min(1, t * 40, (1.2 - t) * 20);
});

// Boost Pad chime (cyber ascending triad)
wav('pad', 0.45, (t) => {
  const noteIndex = Math.min(2, Math.floor(t / 0.12));
  const freqs = [587.33, 880, 1174.66]; // D5, A5, D6
  const tone = Math.sin(t * Math.PI * 2 * freqs[noteIndex]) * 0.24 * Math.exp(-(t % 0.12) * 16);
  const sparkle = Math.sin(t * Math.PI * 2 * 2349.32) * 0.08 * Math.exp(-t * 14);
  return (tone + sparkle) * Math.min(1, (0.45 - t) * 15);
});

// Synthwave / Cyberpunk music track
const chords = [
  [220, 261.63, 329.63], // Am
  [174.61, 220, 261.63], // F
  [130.81, 164.81, 196.0], // C
  [196.0, 246.94, 293.66], // G
];

wav('music', 10.0, (t) => {
  const chordIdx = Math.floor(t / 2.5) % 4;
  const chord = chords[chordIdx];
  const beat = t % 0.3125; // 192 BPM synthwave 16th notes
  const kickBeat = t % 0.625; // 4-on-the-floor kick

  // Punchy electro kick drum
  const kick =
    Math.sin(2 * Math.PI * (62 * kickBeat + 40 * kickBeat * Math.exp(-kickBeat * 36))) *
    Math.exp(-kickBeat * 32) *
    0.14;

  // Snare on 2 and 4
  const isSnare = (Math.floor(t / 0.625) % 2 === 1) && kickBeat < 0.15;
  const snare = isSnare ? noise() * 0.09 * Math.exp(-kickBeat * 30) : 0;

  // Hi-hat groove
  const hat = noise() * (beat < 0.04 ? 0.025 : 0) * Math.exp(-beat * 40);

  // Arpeggiated synth bassline
  const arpNote = chord[Math.floor((t * 8) % 3)];
  const bass = Math.sin(t * Math.PI * 2 * (arpNote * 0.5)) * 0.035 * Math.exp(-beat * 6);

  // Pad chord harmony
  const pad = chord.reduce((sum, n) => sum + Math.sin(t * Math.PI * 2 * n) * 0.015, 0);

  return (kick + snare + hat + bass + pad) * Math.min(1, t * 15, (10 - t) * 15);
});
