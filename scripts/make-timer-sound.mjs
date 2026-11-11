// Zamanlayıcı bitiş sesini üretir: iki tonlu yumuşak zil, 22,05 kHz, 16 bit mono, 0,6 sn.
// Kullanım: node scripts/make-timer-sound.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RATE = 22050;
const DURATION = 0.6;
const PEAK = 0.5;
const ATTACK = 0.01;
// [frekans Hz, başlangıç sn, bitiş sn]
const TONES = [
  [880, 0, 0.25],
  [1320, 0.3, 0.6],
];

const total = Math.round(RATE * DURATION);
const samples = new Int16Array(total);
for (const [freq, from, to] of TONES) {
  const len = to - from;
  const first = Math.round(from * RATE);
  const last = Math.min(total, Math.round(to * RATE));
  for (let i = first; i < last; i++) {
    const t = (i - first) / RATE;
    const attack = Math.min(1, t / ATTACK);
    const decay = Math.exp((-5 * t) / len);
    const v = PEAK * attack * decay * Math.sin(2 * Math.PI * freq * t);
    samples[i] += Math.round(v * 32767);
  }
}

// Tepe genliği tam PEAK olacak biçimde ölçekle.
const top = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const scale = (PEAK * 32767) / top;
for (let i = 0; i < total; i++) samples[i] = Math.round(samples[i] * scale);

const data = Buffer.from(samples.buffer);
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(RATE, 24);
header.writeUInt32LE(RATE * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(data.length, 40);

const out = resolve(dirname(fileURLToPath(import.meta.url)), "../assets/sounds/timer-done.wav");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.concat([header, data]));
console.log(`yazıldı: ${out} (${44 + data.length} bayt)`);
