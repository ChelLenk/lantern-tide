// Lantern Tide — generated sound: no audio files, everything is WebAudio.
// Sounds stay silent until the first click or key press (browser autoplay rules).

let ctx = null;
let master = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}

function tone(freq, dur, type = "sine", vol = 0.5, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  castWhoosh() { noiseBurst(0.28, 0.25, 2400); tone(320, 0.25, "sine", 0.08, 720); },
  splash(big = false) { noiseBurst(big ? 0.5 : 0.3, big ? 0.6 : 0.35, 900); tone(180, 0.3, "sine", 0.18, 70); },
  nibble() { tone(880, 0.07, "triangle", 0.22); tone(1174, 0.07, "triangle", 0.18, null, 0.09); },
  biteAlarm() { tone(1318, 0.12, "square", 0.16); tone(1318, 0.12, "square", 0.16, null, 0.15); tone(1760, 0.2, "square", 0.16, null, 0.3); },
  hookSet() { tone(240, 0.16, "sawtooth", 0.14, 520); noiseBurst(0.18, 0.3, 1400); },
  reelClick() { tone(1560, 0.03, "square", 0.07); },
  lineCreak() { tone(140, 0.22, "sawtooth", 0.1, 210); },
  snap() { noiseBurst(0.12, 0.7, 4000); tone(900, 0.3, "sawtooth", 0.2, 180); },
  catchJingle(rarity = 1) {
    const base = [523, 659, 784, 1046, 1318];
    base.slice(0, 2 + rarity).forEach((f, i) => tone(f, 0.34, "triangle", 0.3, null, i * 0.11));
    if (rarity >= 4) [1568, 2093].forEach((f, i) => tone(f, 0.5, "sine", 0.24, null, 0.55 + i * 0.14));
  },
  coin() { tone(1975, 0.09, "square", 0.12); tone(2637, 0.16, "square", 0.12, null, 0.07); },
  buy() { sfx.coin(); tone(784, 0.2, "triangle", 0.25, null, 0.12); },
  denied() { tone(196, 0.18, "square", 0.14); tone(165, 0.24, "square", 0.14, null, 0.14); },
  dayEnd(win) { (win ? [523, 659, 784, 1046] : [392, 330, 262]).forEach((f, i) => tone(f, 0.45, "triangle", 0.28, null, i * 0.17)); },
};
