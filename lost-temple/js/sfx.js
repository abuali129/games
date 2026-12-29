// Recorded-like effects (Earshot). The rest stay made in code in main.js, which also steps in while these are being unpacked.
// g loudness beside the music, at where in the sound to begin (so the blow falls with the picture), len how long, r pitch, v how much the pitch wanders so repeats differ
const FXSET = {
  door: { g: .75, at: .3, len: 3.2, r: 1, v: 0 }, swing: { g: .3, r: 1, v: .07 }, hit: { g: .55, r: .94, v: .05 }, clang: { g: .4, r: 1.35, v: .05 }, pot: { g: .6, r: 1, v: .06 },
  break: { g: .9, at: .15, len: 3.2, r: 1, v: .04 }, slam: { g: .85, at: .1, r: 1, v: .05 }, lever: { g: .45, len: 1, r: 1, v: .04 }, water: { g: .6, r: 1, v: .06 }, wind: { g: 1.2, at: .4, len: 2, r: 1, v: .05 },
  ice: { g: .55, r: 1, v: .05 }, steam: { g: .9, at: .9, len: 2.6, r: 1, v: .03 }, growl: { g: .5, at: .06, len: 1.9, r: 1, v: .06 } };
const FX = { buf: {}, last: {}, on: {}, played: {}, ac: null };
function fxLoad(ac) { if (FX.ac === ac) return; FX.ac = ac; for (const k in window.FXDATA) { const s = atob(FXDATA[k]), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); const q = ac.decodeAudioData(a.buffer, b => { FX.buf[k] = b; }, () => { /* the code-made sound stays */ }); if (q && q.catch) q.catch(() => {}); } }
function fxPlay(n) { // true when the sound was taken care of here
  const b = FX.buf[n], o = FXSET[n]; if (!b || !o || !audio) return false; if (muted) return true;
  const t = audio.ac.currentTime; if (t - (FX.last[n] ?? -9) < .06 || (FX.on[n] || 0) >= 3) return true; FX.last[n] = t; FX.on[n] = (FX.on[n] || 0) + 1; FX.played[n] = (FX.played[n] || 0) + 1;
  const s = audio.ac.createBufferSource(), g = audio.ac.createGain(), at = o.at || 0, r = o.r * (1 + (Math.random() * 2 - 1) * o.v), d = Math.min(o.len || 9, (b.duration - at) / r), f = Math.min(.5, d * .3);
  s.buffer = b; s.playbackRate.value = r; g.gain.setValueAtTime(at ? 0 : o.g, t); if (at) g.gain.linearRampToValueAtTime(o.g, t + .015); g.gain.setValueAtTime(o.g, t + d - f); g.gain.linearRampToValueAtTime(0, t + d);
  s.connect(g).connect(audio.sfx); s.onended = () => { FX.on[n]--; g.disconnect(); }; s.start(t, at); s.stop(t + d); return true;
}
