// Tiny WebAudio synth: no files, no network. Every sound is two oscillators and an envelope.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.10, 780),
  hit: () => { tone(180, 0.16, 'sawtooth', 0.10, 70); tone(90, 0.2, 'square', 0.06, 50); },
  block: () => tone(300, 0.14, 'sine', 0.12, 420),
  hurt: () => tone(140, 0.25, 'sawtooth', 0.12, 60),
  draw: () => tone(700, 0.07, 'triangle', 0.05, 900),
  gold: () => { tone(1180, 0.09, 'sine', 0.08); tone(1560, 0.14, 'sine', 0.08, null, 0.07); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.16)),
  turn: () => tone(440, 0.1, 'sine', 0.07, 440),
};
