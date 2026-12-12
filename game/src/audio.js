// Tiny WebAudio synth — no audio files, everything is oscillators.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  play() { tone(520, 0.12, 'triangle', 0.1, 240); },
  hit() { tone(180, 0.16, 'sawtooth', 0.14, -110); },
  block() { tone(320, 0.14, 'square', 0.07); },
  hurt() { tone(140, 0.22, 'sawtooth', 0.15, -70); },
  draw() { tone(700, 0.07, 'sine', 0.05, 200); },
  gold() { tone(990, 0.1, 'sine', 0.09); setTimeout(() => tone(1320, 0.14, 'sine', 0.09), 70); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.12), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.12), i * 160)); },
  turn() { tone(440, 0.1, 'triangle', 0.08); },
};
