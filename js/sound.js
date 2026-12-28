// Музыка и звуки

// Звук: всё синтезируется на лету, мелодии свои
let AC = null,
  out,
  mBus,
  sBus,
  noise;
const opt = { mus: true, sfx: true };
try {
  Object.assign(opt, JSON.parse(localStorage.getItem('kapelka-sound') || '{}'));
} catch (e) {}
function initAudio(ctx) {
  AC = ctx;
  out = AC.createDynamicsCompressor();
  out.connect(AC.destination);
  mBus = AC.createGain();
  sBus = AC.createGain();
  mBus.connect(out);
  sBus.connect(out);
  noise = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
  const a = noise.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  vol();
}
function vol() {
  if (AC) {
    mBus.gain.value = opt.mus ? 0.5 : 0;
    sBus.gain.value = opt.sfx ? 0.8 : 0;
  }
  for (const k of ['mus', 'sfx']) $(k).setAttribute('aria-pressed', opt[k]);
  try {
    localStorage.setItem('kapelka-sound', JSON.stringify(opt));
  } catch (e) {}
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function tone(bus, f, t, len, type, g, to, cutf) {
  const o = AC.createOscillator(),
    e = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  e.gain.setValueAtTime(0.0001, t);
  e.gain.linearRampToValueAtTime(g, t + 0.008);
  e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  let n = o;
  if (cutf) {
    const l = AC.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.value = cutf;
    o.connect(l);
    n = l;
  }
  n.connect(e);
  e.connect(bus);
  o.start(t);
  o.stop(t + len + 0.03);
}
function hiss(bus, t, len, g, f, type = 'bandpass', to) {
  const s = AC.createBufferSource(),
    l = AC.createBiquadFilter(),
    e = AC.createGain();
  s.buffer = noise;
  s.loop = true;
  l.type = type;
  l.frequency.setValueAtTime(f, t);
  if (to) l.frequency.exponentialRampToValueAtTime(to, t + len);
  e.gain.setValueAtTime(g, t);
  e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(l);
  l.connect(e);
  e.connect(bus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + len + 0.02);
}
const T = (f, at, len, type, g, to, c) => tone(sBus, f, AC.currentTime + at, len, type, g, to, c),
  Z = (at, len, g, f, type, to) => hiss(sBus, AC.currentTime + at, len, g, f, type, to);
const sfx = Object.fromEntries(
  Object.entries({
    jump() {
      T(300, 0, 0.2, 'triangle', 0.4, 720);
    },
    land() {
      T(150, 0, 0.12, 'sine', 0.45, 60);
      Z(0, 0.07, 0.12, 500);
    },
    step() {
      Z(0, 0.045, 0.1, 900 + Math.random() * 500);
    },
    fish(n) {
      const b = 72 + [0, 2, 4, 7, 9, 12][n % 6];
      T(hz(b), 0, 0.14, 'square', 0.13);
      T(hz(b + 7), 0.08, 0.28, 'square', 0.13);
      T(hz(b + 12), 0.08, 0.3, 'sine', 0.2);
    },
    stomp() {
      T(420, 0, 0.2, 'square', 0.18, 70);
      Z(0, 0.12, 0.35, 1400);
    },
    hurt() {
      T(620, 0, 0.32, 'sawtooth', 0.2, 130, 1800);
      T(310, 0.05, 0.3, 'square', 0.1, 90);
    },
    splash() {
      Z(0, 0.55, 0.6, 1800, 'lowpass', 300);
      T(220, 0, 0.3, 'sine', 0.3, 70);
    },
    growl() {
      T(95, 0, 0.6, 'sawtooth', 0.4, 150, 600);
      T(101, 0, 0.6, 'sawtooth', 0.35, 158, 600);
    },
    dash() {
      Z(0, 0.7, 0.4, 400, 'bandpass', 1800);
    },
    boom() {
      T(110, 0, 0.5, 'sine', 0.9, 32);
      Z(0, 0.4, 0.6, 500, 'lowpass', 90);
    },
    leap() {
      T(110, 0.3, 0.6, 'triangle', 0.5, 420);
    },
    dizzy() {
      for (let i = 0; i < 6; i++) T(i % 2 ? 880 : 660, i * 0.13, 0.13, 'triangle', 0.22, i % 2 ? 700 : 820);
    },
    bonk() {
      T(240, 0, 0.3, 'square', 0.3, 60);
      T(900, 0, 0.12, 'triangle', 0.4, 1500);
      Z(0, 0.2, 0.5, 900);
    },
    water() {
      Z(0, 0.7, 0.35, 1500, 'bandpass', 3200);
      for (let i = 0; i < 6; i++) T(700 + Math.random() * 700, 0.1 + i * 0.09, 0.07, 'sine', 0.16, 1500);
    },
    refill(n) {
      T(240 + n * 50, 0, 0.16, 'sine', 0.4, 520 + n * 90);
    },
    empty() {
      T(260, 0, 0.18, 'triangle', 0.3, 200);
      T(200, 0.17, 0.28, 'triangle', 0.3, 140);
    },
    meow() {
      const b = 760 + Math.random() * 120;
      T(b, 0, 0.13, 'sawtooth', 0.1, b * 1.55, 1900);
      T(b * 1.55, 0.12, 0.32, 'sawtooth', 0.11, b * 0.8, 1700);
      T(b * 1.5, 0.12, 0.3, 'sine', 0.12, b * 0.8);
    },
    lamp() {
      [69, 76, 81, 85, 88].forEach((m, i) => {
        T(hz(m), i * 0.07, 1.1, 'sine', 0.2);
        T(hz(m + 12), i * 0.07, 0.5, 'triangle', 0.07);
      });
    },
    toss() {
      Z(0, 0.14, 0.18, 900, 'bandpass', 2400);
      T(420, 0, 0.12, 'triangle', 0.16, 700);
    },
    crack(n) {
      Z(0, 0.09, 0.45, 3600);
      T(1500 + n * 250, 0, 0.12, 'triangle', 0.22, 900);
      T(180, 0, 0.1, 'sine', 0.4, 80);
    },
    shatter() {
      for (let i = 0; i < 8; i++) T(1300 + Math.random() * 2400, i * 0.035, 0.22, 'sine', 0.1);
      Z(0, 0.3, 0.35, 5200, 'highpass');
    },
    pop() {
      Z(0, 0.35, 0.13, 700, 'lowpass', 160);
      T(120, 0, 0.25, 'sine', 0.16, 50);
    },
    boing() {
      T(170, 0, 0.4, 'triangle', 0.5, 760);
      T(340, 0.02, 0.3, 'sine', 0.25, 1300);
    },
    wade() {
      Z(0, 0.16, 0.16, 900, 'lowpass', 400);
    },
    win() {
      [60, 64, 67, 72, 67, 72, 76].forEach((m, i) => {
        T(hz(m + 12), i * 0.12, i === 6 ? 0.8 : 0.2, 'square', 0.14);
        T(hz(m), i * 0.12, i === 6 ? 0.8 : 0.2, 'triangle', 0.3);
      });
    },
    lose() {
      [67, 64, 60, 55].forEach((m, i) => T(hz(m), i * 0.2, 0.34, 'triangle', 0.4));
    },
  }).map(([k, f]) => [
    k,
    (...a) => {
      if (AC && AC.state === 'running' && opt.sfx) f(...a);
    },
  ]),
);
// спокойная мелодия прогулки: 8 восьмых в такте, 16 тактов; 0 — пауза
const SONG = [
  {
    bpm: 92,
    ch: [
      [48, 4, 7],
      [43, 4, 7],
      [45, 3, 7],
      [41, 4, 7],
    ],
    lead: 'triangle',
    soft: true,
    m: [
      76, 0, 79, 0, 84, 0, 83, 79, 74, 0, 0, 79, 83, 0, 0, 0, 72, 0, 76, 0, 81, 0, 79, 76, 77, 0, 76, 0, 72,
      0, 0, 0, 79, 0, 84, 0, 88, 0, 86, 84, 83, 0, 79, 0, 74, 0, 0, 0, 76, 0, 81, 0, 84, 0, 83, 81, 79, 0, 77,
      76, 74, 0, 0, 0,
    ],
  },
  {
    bpm: 74,
    ch: [
      [45, 3, 7],
      [41, 4, 7],
      [48, 4, 7],
      [40, 3, 7],
    ],
    lead: 'triangle',
    soft: true,
    m: [
      81, 0, 0, 0, 76, 0, 84, 0, 83, 0, 0, 81, 77, 0, 0, 0, 79, 0, 0, 76, 72, 0, 76, 0, 74, 0, 0, 0, 71, 0, 0,
      0, 69, 0, 72, 0, 76, 0, 81, 0, 84, 0, 83, 0, 81, 0, 77, 0, 79, 0, 76, 0, 72, 0, 79, 0, 76, 0, 0, 0, 0,
      0, 0, 0,
    ],
  },
  {
    bpm: 118,
    ch: [
      [43, 4, 7],
      [40, 3, 7],
      [36, 4, 7],
      [38, 4, 7],
    ],
    lead: 'triangle',
    bell: true,
    m: [
      79, 0, 83, 79, 86, 0, 83, 0, 79, 0, 76, 79, 83, 0, 0, 0, 84, 83, 84, 0, 79, 0, 76, 0, 78, 0, 81, 0, 86,
      0, 0, 0, 91, 0, 90, 88, 86, 0, 83, 0, 88, 0, 86, 83, 79, 0, 0, 0, 84, 0, 86, 88, 86, 84, 83, 84, 81, 0,
      78, 81, 79, 0, 0, 0,
    ],
  },
];
let beat = 0,
  nextT = 0,
  quiet = 0;
function note(S, i, t) {
  const e = 60 / S.bpm / 2,
    k = i % 8,
    c = S.ch[(i >> 3) % 4],
    loop = Math.floor(i / 64),
    m = S.m[i % 64];
  if (m) {
    tone(mBus, hz(m), t, e * (S.soft ? 2.6 : 1.5), S.lead, S.soft ? 0.3 : 0.13, 0, S.hard ? 2200 : 3200);
    if (S.soft) tone(mBus, hz(m), t + e * 1.5, e * 2, 'sine', 0.09);
  }
  if (S.hard || k % 2 === 0)
    tone(
      mBus,
      hz(c[0] + (k === 6 && !S.soft ? 7 : 0) - (S.hard ? 0 : 12)),
      t,
      e * (S.soft ? 3 : 0.95),
      S.soft ? 'triangle' : 'square',
      S.soft ? 0.4 : 0.26,
      0,
      520,
    );
  if (k % 2 || S.soft)
    tone(
      mBus,
      hz(c[0] + 12 + (S.soft ? [0, c[1], c[2], 12][k % 4] : k % 4 === 1 ? c[1] : c[2])),
      t,
      e * 0.9,
      'triangle',
      0.13,
    );
  if (k === 0 || k === 4 || (S.hard && k === 5)) tone(mBus, 130, t, 0.16, 'sine', S.soft ? 0.35 : 0.6, 42);
  if ((k === 2 || k === 6) && !S.soft) hiss(mBus, t, 0.12, 0.2, 1900);
  if (S.bell && k % 2 === 0) {
    tone(mBus, hz(98), t, 0.12, 'sine', 0.05);
    hiss(mBus, t, 0.09, 0.07, 6800, 'highpass');
  }
  if (!S.soft || k % 2) hiss(mBus, t, 0.035, loop % 2 ? 0.1 : 0.06, 8000, 'highpass');
}
setInterval(() => {
  if (!AC || AC.state !== 'running') return;
  const S = SONG[lvl];
  if (nextT < AC.currentTime) nextT = AC.currentTime + 0.06;
  while (nextT < AC.currentTime + 0.25) {
    if (nextT > quiet) note(S, beat++, nextT);
    nextT += 60 / S.bpm / 2;
  }
}, 60);
function wake() {
  if (!AC) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    initAudio(new C());
  }
  if (AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {});
}
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wake, true);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) AC?.suspend();
  else if (AC) AC.resume().catch(() => {});
});
for (const k of ['mus', 'sfx'])
  $(k).onclick = () => {
    opt[k] = !opt[k];
    vol();
  };
vol();
