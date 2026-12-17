// Renders Kamatis's two end-of-timer tunes from sound.js into WAV files for the Android notification
// channels. Run after changing the tunes: node scripts/make-alert-sounds.js
const fs = require('node:fs');
const path = require('node:path');
const { TUNES } = require('../sound.js');

const RATE = 22050;
const OUT = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res', 'raw');

const wave = {
  triangle: (p) => 2 * Math.abs(2 * (p - Math.floor(p + 0.5))) - 1,
  sine: (p) => Math.sin(2 * Math.PI * p),
};

function render(tune) {
  const end = Math.max(...tune.notes.map(([, s, l]) => s + l)) + 0.1;
  const samples = new Float32Array(Math.ceil(end * RATE));
  for (const [freq, start, len] of tune.notes) {
    const from = Math.floor(start * RATE);
    const n = Math.floor(len * RATE);
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      // Same envelope as the browser: quick ramp up, then fade out over the note.
      const env = t < 0.02 ? t / 0.02 : Math.pow(0.0001 / 1, (t - 0.02) / Math.max(len - 0.02, 0.001));
      const p = (freq * t) % 1;
      samples[from + i] += wave[tune.wave](p) * env;
    }
  }
  const peak = Math.max(...samples.map(Math.abs)) || 1;
  const pcm = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => pcm.writeInt16LE(Math.round((v / peak) * 0.9 * 32767), i * 2));
  const head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write('data', 36); head.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([head, pcm]);
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'kamatis_focus_done.wav'), render(TUNES.focusDone));
fs.writeFileSync(path.join(OUT, 'kamatis_break_done.wav'), render(TUNES.breakDone));
console.log('wrote kamatis_focus_done.wav and kamatis_break_done.wav');
