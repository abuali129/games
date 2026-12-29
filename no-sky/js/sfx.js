// Recorded-like effects (Earshot). The rest stay made in code in main.js, which also steps in while these are being unpacked.
// g loudness beside the music, at where in the sound to begin (so the blow falls with the picture), len how long, r pitch, v how much the pitch wanders so repeats differ
const FXSET = {
  acid: { g: 0.28, len: 0.5, r: 1, v: 0.05 },
  base: { g: 0.14, r: 1, v: 0.05 },
  strong: { g: 0.51, len: 1, r: 1, v: 0.05 },
  hit: { g: 0.6, at: 0.06, r: 1, v: 0.05 },
  clang: { g: 0.22, r: 1, v: 0.05 },
  swing: { g: 0.16, r: 1, v: 0.05 },
  kill: { g: 0.4, at: 5.3, len: 0.9, r: 1, v: 0 },
  hurt: { g: 0.35, r: 1, v: 0.05 },
  roll: { g: 0.22, at: 0.05, r: 1, v: 0.05 },
  shield: { g: 0.45, at: 0.12, r: 1, v: 0 },
  growl: { g: 0.36, at: 0.06, len: 1.9, r: 1, v: 0.05 },
  lunge: { g: 0.27, r: 1, v: 0.05 },
  spit: { g: 0.2, r: 1, v: 0.05 },
  slam: { g: 0.51, at: 0.1, r: 1, v: 0.05 },
  roll2: { g: 0.51, at: 1.4, len: 1.5, r: 1, v: 0.05 },
  door: { g: 0.51, at: 5.95, len: 2.1, r: 1, v: 0 },
  lever: { g: 0.31, len: 1, r: 1, v: 0.05 },
  break: { g: 0.59, at: 0.15, len: 3.2, r: 1, v: 0.05 },
  pot: { g: 0.29, r: 1, v: 0.05 },
  water: { g: 0.67, at: 0.3, len: 1.8, r: 1, v: 0.05 },
  ice: { g: 0.44, r: 1, v: 0.05 },
  fizz: { g: 1.23, at: 0.03, len: 1.7, r: 1, v: 0.05 },
  steam: { g: 1.03, at: 0.1, len: 2, r: 1, v: 0.05 },
  zap: { g: 0.24, r: 1, v: 0.05 },
  horn: { g: 0.51, at: 0.1, r: 1, v: 0 },
  paper: { g: 0.42, at: 0.15, len: 0.6, r: 1, v: 0.05 },
  salt: { g: 0.33, len: 0.4, r: 1, v: 0.05 },
  pick: { g: 0.29, at: 0.05, r: 1, v: 0.05 },
  drop: { g: 0.23, r: 1, v: 0.05 } };
const FX = { buf: {}, last: {}, on: {}, played: {}, ac: null };
function fxLoad(ac) { if (FX.ac === ac) return; FX.ac = ac; for (const k in window.FXDATA) { const s = atob(FXDATA[k]), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); const q = ac.decodeAudioData(a.buffer, b => { FX.buf[k] = b; }, () => { /* the code-made sound stays */ }); if (q && q.catch) q.catch(() => {}); } }
function fxPlay(n) { // true when the sound was taken care of here
  const b = FX.buf[n], o = FXSET[n]; if (!b || !o || !audio) return false; if (muted) return true;
  const t = audio.ac.currentTime; if (t - (FX.last[n] ?? -9) < .06 || (FX.on[n] || 0) >= 3) return true; FX.last[n] = t; FX.on[n] = (FX.on[n] || 0) + 1; FX.played[n] = (FX.played[n] || 0) + 1;
  const s = audio.ac.createBufferSource(), g = audio.ac.createGain(), at = o.at || 0, r = o.r * (1 + (Math.random() * 2 - 1) * o.v), d = Math.min(o.len || 9, (b.duration - at) / r), f = Math.min(.5, d * .3);
  s.buffer = b; s.playbackRate.value = r; g.gain.setValueAtTime(at ? 0 : o.g, t); if (at) g.gain.linearRampToValueAtTime(o.g, t + .015); g.gain.setValueAtTime(o.g, t + d - f); g.gain.linearRampToValueAtTime(0, t + d);
  s.connect(g).connect(audio.sfx); s.onended = () => { FX.on[n]--; g.disconnect(); }; s.start(t, at); s.stop(t + d); return true;
}
