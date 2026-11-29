// Every sound is synthesised in WebAudio: short oscillator blips and
// filtered noise bursts. Nothing is loaded, nothing is a file. Audio only
// starts after the first key or click, so the browser never complains.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freqFrom, freqTo, seconds, type, gain) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t + seconds);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

function noiseBurst(seconds, cutoff, gain) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  punch() { noiseBurst(0.09, 900, 0.5); blip(180, 70, 0.1, 'sine', 0.4); },
  kick() { noiseBurst(0.13, 600, 0.6); blip(140, 45, 0.15, 'sine', 0.5); },
  block() { blip(900, 700, 0.06, 'square', 0.12); noiseBurst(0.05, 3000, 0.18); },
  whiff() { noiseBurst(0.07, 1600, 0.12); },
  jump() { blip(280, 520, 0.09, 'sine', 0.12); },
  land() { noiseBurst(0.06, 500, 0.2); },
  bell() { blip(880, 880, 0.5, 'sine', 0.25); blip(1320, 1320, 0.4, 'sine', 0.12); },
  ko() { blip(220, 30, 0.7, 'sawtooth', 0.4); noiseBurst(0.5, 400, 0.5); },
  select() { blip(520, 780, 0.08, 'sine', 0.2); },
};
