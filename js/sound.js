'use strict';
// ===================== LE SON : tout est fabriqué par le navigateur, sans aucun fichier =====================
const AU = {c: null, m: null, an: null, nb: null, mus: true, fx: true}, LOOP = {on: null, tm: null, step: 0, at: 0};
try { AU.mus = localStorage.getItem('empire-sape-mus') !== '0'; AU.fx = localStorage.getItem('empire-sape-fx') !== '0'; } catch (e) {}
// à appeler pendant un geste : les téléphones refusent le son avant
function auGo(music) {
  if (typeof window === 'undefined') return null; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  try {
    if (navigator.audioSession) navigator.audioSession.type = music || LOOP.on ? 'playback' : 'ambient';
    if (!AU.c) {
      const c = AU.c = new A(), k = c.createDynamicsCompressor(); k.threshold.value = -10; k.ratio.value = 5; k.attack.value = 0.004; k.release.value = 0.16;
      AU.m = c.createGain(); AU.m.gain.value = 0.9; AU.an = c.createAnalyser(); AU.an.fftSize = 256; AU.an.smoothingTimeConstant = 0.72; AU.m.connect(k); k.connect(AU.an); AU.an.connect(c.destination);
      AU.nb = noiseBuf(c, 1.5);
    }
    if (AU.c.state !== 'running') AU.c.resume();
    return AU.c;
  } catch (e) { AU.c = null; return null; }
}
function noiseBuf(c, s, seed) { const b = c.createBuffer(1, Math.ceil(c.sampleRate * s), c.sampleRate), d = b.getChannelData(0), r = seed ? rng(seed) : Math.random; for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return b; }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(c, o, t, f, d, v, type, a, to) { if (f > 17500) return; const x = c.createOscillator(), g = c.createGain(); x.type = type || 'sine'; x.frequency.setValueAtTime(f, t); if (to) x.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); x.connect(g); g.connect(o); x.start(t); x.stop(t + d + 0.02); return x; }
function hiss(c, o, t, d, v, type, f, q) { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = c._nb || AU.nb; s.loop = true; l.type = type || 'highpass'; l.frequency.value = f || 3000; l.Q.value = q || 0.7; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(l); l.connect(g); g.connect(o); s.start(t, (t * 7.31) % 1); s.stop(t + d + 0.02); }
const DR = {
  kick: (c, o, t, v, k) => { tone(c, o, t, k || 165, 0.28, 0.95 * v, 'sine', 0.002, 46); hiss(c, o, t, 0.012, 0.22 * v, 'highpass', 2200); },
  snare: (c, o, t, v) => { hiss(c, o, t, 0.18, 0.5 * v, 'highpass', 1700); tone(c, o, t, 210, 0.11, 0.42 * v, 'triangle', 0.002, 150); },
  clap: (c, o, t, v) => { for (const a of [0, 0.011, 0.023]) hiss(c, o, t + a, 0.03, 0.34 * v, 'bandpass', 1500, 1.1); hiss(c, o, t + 0.032, 0.17, 0.36 * v, 'bandpass', 1500, 0.7); hiss(c, o, t + 0.02, 0.1, 0.16 * v, 'highpass', 5200); },
  rim: (c, o, t, v) => { tone(c, o, t, 1720, 0.03, 0.3 * v, 'triangle', 0.001); tone(c, o, t, 860, 0.045, 0.24 * v, 'square', 0.001); },
  snap: (c, o, t, v) => { hiss(c, o, t, 0.022, 0.4 * v, 'bandpass', 2700, 3); hiss(c, o, t + 0.009, 0.1, 0.2 * v, 'bandpass', 2100, 2.4); },
  hat: (c, o, t, v) => hiss(c, o, t, 0.04, 0.4 * v, 'highpass', 7600), ohat: (c, o, t, v) => hiss(c, o, t, 0.22, 0.29 * v, 'highpass', 6900), shk: (c, o, t, v) => hiss(c, o, t, 0.06, 0.25 * v, 'bandpass', 7000, 0.9),
  conga: (c, o, t, v) => tone(c, o, t, 330, 0.17, 0.42 * v, 'sine', 0.002, 205), congb: (c, o, t, v) => tone(c, o, t, 235, 0.22, 0.45 * v, 'sine', 0.002, 150), tom: (c, o, t, v) => tone(c, o, t, 150, 0.26, 0.5 * v, 'sine', 0.002, 82),
  spr: (c, o, t, v) => { tone(c, o, t, 620, 0.07, 0.13 * v, 'triangle', 0.004, 980); tone(c, o, t + 0.08, 940, 0.06, 0.11 * v, 'triangle', 0.004, 600); }
};
const crowdS = (d, v, hi) => { const c = AU.c, t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.18); g.gain.setValueAtTime(v, t + d * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(AU.m); for (const [f, q, a] of [[900, 0.7, 0.5], [1700, 1.4, 0.5], [hi ? 3100 : 420, 1.2, 0.35]]) { const s = c.createBufferSource(), b = c.createBiquadFilter(), h = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.buffer = AU.nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; h.gain.value = a; l.frequency.value = 3 + f / 700; lg.gain.value = a * 0.4; l.connect(lg); lg.connect(h.gain); s.connect(b); b.connect(h); h.connect(g); s.start(t, Math.random()); s.stop(t + d); l.start(t); l.stop(t + d); } };
const SFX = {
  tap: () => { tone(AU.c, AU.m, AU.c.currentTime, 1900, 0.03, 0.07, 'triangle', 0.001); hiss(AU.c, AU.m, AU.c.currentTime, 0.012, 0.06, 'highpass', 5000); },
  ok: () => { const t = AU.c.currentTime; tone(AU.c, AU.m, t, 660, 0.12, 0.13, 'triangle'); tone(AU.c, AU.m, t + 0.06, 990, 0.18, 0.12, 'triangle'); },
  bad: () => { const t = AU.c.currentTime; tone(AU.c, AU.m, t, 190, 0.22, 0.16, 'sawtooth', 0.004, 105); },
  cash: () => { const t = AU.c.currentTime; hiss(AU.c, AU.m, t, 0.06, 0.12, 'highpass', 2500); tone(AU.c, AU.m, t + 0.05, 1568, 0.3, 0.1, 'triangle'); tone(AU.c, AU.m, t + 0.12, 2093, 0.42, 0.1, 'triangle'); },
  metal: () => { const t = AU.c.currentTime; for (const [f, a] of [[1244, 0.1], [2489 * 1.01, 0.07], [3729 * 0.99, 0.05], [5200, 0.03]]) tone(AU.c, AU.m, t, f, 1.5, a, 'sine', 0.002); },
  fan: () => { const t = AU.c.currentTime; [[392, 0], [523, 0.13], [659, 0.26], [784, 0.39], [1047, 0.56]].forEach(([f, a], i) => { for (const d of [-7, 6]) { const x = tone(AU.c, AU.m, t + a, f, i === 4 ? 1.1 : 0.2, 0.055, 'sawtooth', 0.02); x.detune.value = d; } tone(AU.c, AU.m, t + a, f / 2, i === 4 ? 1 : 0.2, 0.07, 'triangle', 0.02); }); },
  scr: () => { const t = AU.c.currentTime; hiss(AU.c, AU.m, t, 0.09, 0.2, 'bandpass', 900, 2.4); hiss(AU.c, AU.m, t + 0.1, 0.13, 0.2, 'bandpass', 2100, 2.4); tone(AU.c, AU.m, t, 340, 0.22, 0.09, 'sawtooth', 0.004, 80); },
  cheer: () => crowdS(2.2, 0.26, 1), boo: () => crowdS(1.7, 0.2, 0), clap: () => { const t = AU.c.currentTime; for (let i = 0; i < 26; i++) hiss(AU.c, AU.m, t + Math.random() * 1.5, 0.02, 0.05, 'bandpass', 1100 + Math.random() * 1500, 1.2); },
  tape: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 170, 0.09, 0.3, 'sine', 0.002, 70); hiss(c, AU.m, t, 0.035, 0.24, 'bandpass', 1900, 0.9); },
  pied: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 130, 0.13, 0.36, 'sine', 0.002, 52); hiss(c, AU.m, t, 0.06, 0.34, 'bandpass', 1200, 0.8); },
  cogne: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 150, 0.2, 0.5, 'sine', 0.002, 38); hiss(c, AU.m, t, 0.07, 0.42, 'bandpass', 900, 0.7); hiss(c, AU.m, t + 0.01, 0.05, 0.2, 'highpass', 4200); },
  bloc: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 220, 0.05, 0.14, 'triangle', 0.002, 120); hiss(c, AU.m, t, 0.03, 0.14, 'bandpass', 700, 1); },
  woosh: () => { const c = AU.c, t = c.currentTime, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.nb; l.type = 'bandpass'; l.Q.value = 1.200; l.frequency.setValueAtTime(400, t); l.frequency.exponentialRampToValueAtTime(2600, t + 0.16); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); s.connect(l); l.connect(g); g.connect(AU.m); s.start(t, Math.random()); s.stop(t + 0.24); },
  chute: () => { const c = AU.c, t = c.currentTime; tone(c, AU.m, t, 95, 0.3, 0.55, 'sine', 0.002, 34); hiss(c, AU.m, t, 0.12, 0.26, 'lowpass', 520); },
  serre: () => { const c = AU.c, t = c.currentTime; for (let i = 0; i < 4; i++) hiss(c, AU.m, t + i * 0.07, 0.06, 0.08, 'bandpass', 320 + i * 60, 3); },
  gong: () => { const c = AU.c, t = c.currentTime; for (const k of [0, 0.28, 0.56]) for (const [f, a] of [[820, 0.16], [1238, 0.1], [2010, 0.06], [2790, 0.03]]) tone(c, AU.m, t + k, f, 0.9, a, 'sine', 0.002); },
  cnt: () => tone(AU.c, AU.m, AU.c.currentTime, 520, 0.09, 0.13, 'square'), go: () => tone(AU.c, AU.m, AU.c.currentTime, 1040, 0.24, 0.13, 'square'), hit: () => { const t = AU.c.currentTime; hiss(AU.c, AU.m, t, 0.03, 0.1, 'bandpass', 2400, 1.2); }
};
Object.assign(SFX, {
  // la machine à coudre, la caisse, la clochette, le flash, le bip du portique
  sew: () => { const c = AU.c, t = c.currentTime; for (let i = 0; i < 14; i++) { hiss(c, AU.m, t + i * 0.055, 0.022, 0.16, 'bandpass', 2600, 2); tone(c, AU.m, t + i * 0.055, 190, 0.03, 0.05, 'square', 0.002); } },
  bip: () => tone(AU.c, AU.m, AU.c.currentTime, 1760, 0.09, 0.12, 'square', 0.002), bell: () => { const c = AU.c, t = c.currentTime; for (const [f, a, d] of [[2093, 0.1, 0.9], [3136, 0.06, 0.7], [2217, 0.05, 0.6]]) tone(c, AU.m, t, f, d, a, 'sine', 0.002); tone(c, AU.m, t + 0.14, 1760, 0.8, 0.07, 'sine', 0.002); },
  flash: () => { const c = AU.c, t = c.currentTime; hiss(c, AU.m, t, 0.05, 0.3, 'highpass', 3800); hiss(c, AU.m, t + 0.06, 0.16, 0.08, 'bandpass', 5200, 1.5); }, alarm: () => { const c = AU.c, t = c.currentTime; for (let i = 0; i < 4; i++) tone(c, AU.m, t + i * 0.16, i % 2 ? 1320 : 1760, 0.12, 0.12, 'square', 0.003); }
});
function sfx(k) { if (!AU.fx || !AU.c || AU.c.state !== 'running' || !SFX[k]) return; try { SFX[k](); } catch (e) {} }
function auSet(k, v) { AU[k] = v; try { localStorage.setItem('empire-sape-' + k, v ? '1' : '0'); } catch (e) {} if (k === 'mus' && !v) loopStop(); if (v) { auGo(); setTimeout(() => sfx('ok'), 100); } }

// ---------- Les boucles : le rush, et trois musiques de défilé ----------
// n = numéro de double croche ; chaque boucle décide ce qu'elle joue à cet instant
const LPS = {
  rush: {bpm: 138, f: (c, o, t, n) => { const b = n % 16, r = [45, 45, 48, 43][Math.floor(n / 16) % 4]; if (b % 4 === 0) DR.kick(c, o, t, 0.5); if (b % 8 === 4) DR.clap(c, o, t, 0.5); if (b % 2 === 0) DR.hat(c, o, t, 0.28); if ([0, 3, 6, 10, 12, 14].includes(b)) tone(c, o, t, mtof(r - 12 + (b === 10 ? 7 : 0)), 0.14, 0.24, 'sawtooth', 0.004); if ([2, 7, 11].includes(b)) for (const k of [0, 3, 7]) tone(c, o, t, mtof(r + 24 + k), 0.09, 0.035, 'square', 0.003); }},
  show0: {bpm: 121, f: (c, o, t, n) => { const b = n % 16, r = [41, 41, 44, 39][Math.floor(n / 32) % 4]; if (b % 4 === 0) DR.kick(c, o, t, 0.72); if (b % 8 === 4) DR.clap(c, o, t, 0.34); if (b % 4 === 2) DR.ohat(c, o, t, 0.4); if ([2, 5, 7, 10, 13].includes(b)) tone(c, o, t, mtof(r - 5 + (b === 13 ? 3 : 0)), 0.17, 0.34, 'triangle', 0.005); if (n % 32 === 6 || n % 32 === 9 || n % 32 === 22) for (const k of [0, 3, 7, 10]) tone(c, o, t, mtof(r + 24 + k), 0.36, 0.034, 'sawtooth', 0.01); if (n % 64 > 47 && b % 2) DR.shk(c, o, t, 0.4); }},
  show1: {bpm: 92, f: (c, o, t, n) => { const b = n % 12, r = [50, 46, 41, 48][Math.floor(n / 24) % 4]; if (b === 0) { tone(c, o, t, mtof(r - 12), 1.2, 0.2, 'triangle', 0.02); for (const k of [0, 3, 7]) tone(c, o, t, mtof(r + 12 + (r === 50 ? k : k === 3 ? 4 : k)), 1.7, 0.035, 'sawtooth', 0.22); } if (b === 4 || b === 8) for (const k of [7, 12]) tone(c, o, t, mtof(r + 12 + k), 0.3, 0.05, 'triangle', 0.01); if (n % 6 === 3) tone(c, o, t, mtof(r + 24 + [7, 10, 12, 15][(n / 3 | 0) % 4]), 0.5, 0.06, 'sine', 0.01); }},
  show2: {bpm: 60, f: (c, o, t, n) => { const b = n % 16; if (b === 0) tone(c, o, t, 58, 0.24, 0.6, 'sine', 0.004, 40); if (b === 3) tone(c, o, t, 52, 0.2, 0.4, 'sine', 0.004, 38); if (b === 8) hiss(c, o, t, 0.03, 0.05, 'bandpass', 3200, 3); }}
};
function loopGo(k) {
  loopStop(); if (!AU.mus || !auGo(true) || !LPS[k]) return; const c = AU.c, L = LPS[k], g = c.createGain(); g.gain.value = 0.0001; g.gain.linearRampToValueAtTime(0.55, c.currentTime + 0.6); g.connect(AU.m); LOOP.on = k; LOOP.g = g; LOOP.step = 0; LOOP.at = c.currentTime + 0.08; const d = 60 / L.bpm / 4;
  const go = () => { if (!LOOP.on) return; if (c.state !== 'running') { LOOP.at = c.currentTime + 0.1; return; } if (LOOP.at < c.currentTime - 0.3) LOOP.at = c.currentTime + 0.05; while (LOOP.at < c.currentTime + 0.24) { try { L.f(c, g, LOOP.at, LOOP.step); } catch (e) {} LOOP.step++; LOOP.at += d; } }; LOOP.tm = setInterval(go, 70); go();
}
function loopStop() { clearInterval(LOOP.tm); LOOP.tm = null; const g = LOOP.g; LOOP.on = null; LOOP.g = null; if (g && AU.c) { try { g.gain.cancelScheduledValues(AU.c.currentTime); g.gain.setTargetAtTime(0, AU.c.currentTime, 0.12); setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 900); } catch (e) {} } }
