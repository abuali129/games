// The soundtrack: one track at a time from music/, made with VoiceStudio (ACE Music, AI-generated).
// Which track plays is decided here every step; a change fades the old one out and the new one in.
const OST = { gain: { menu: .6, explore: .55, bull: .7, storm: .7, valley: .65 }, cur: null, old: [], raw: {}, want: '', busy: '', bad: 0 };
function ostWant() {
  if (scene === 'figures') return '';
  if (scene === 'title') return 'menu';
  if (scene === 'results' || S.won) return 'valley';
  const alive = k => R && R.foes.some(f => f.k === k && !f.dead);
  return S.room === 6 ? 'storm' : alive('hot') ? 'bull' : 'explore';
}
const ostNext = () => scene === 'title' ? 'explore' : S.won ? null : S.room === 1 ? 'bull' : S.room === 2 ? 'explore' : S.room === 5 ? 'storm' : S.room === 6 ? 'valley' : null; // fetched early, so it starts on time
function ostRaw(n) { return OST.raw[n] || (OST.raw[n] = fetch(`music/temple-${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete OST.raw[n]; throw e; })); }
function ostPlay(n) {
  OST.busy = n; const fail = () => { OST.busy = ''; OST.bad = 15; };
  const ready = v => { OST.busy = ''; if (OST.want !== n) { v.stop(); return; } if (OST.cur) OST.old.push(OST.cur); OST.cur = { ...v, n, v: 0 }; };
  if (location.protocol === 'file:') { // opened as a file on a PC: the browser hides the bytes, a plain player still works
    const a = new Audio(`music/temple-${n}.mp3`); a.loop = true; a.volume = 0;
    a.play().then(() => ready({ a, set: x => { a.volume = clamp(x * tune.volume, 0, 1); a.muted = muted; }, stop() { a.pause(); a.removeAttribute('src'); a.load(); } })).catch(fail); return;
  }
  const ac = audio.ac; ostRaw(n).then(b => new Promise((ok, no) => ac.decodeAudioData(b.slice(0), ok, no))).then(b => {
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(audio.out); s.start();
    ready({ set: x => g.gain.setTargetAtTime(x, ac.currentTime, .04), stop() { try { s.stop(); } catch (e) { /* already stopped */ } s.disconnect(); g.disconnect(); } });
    const x = ostNext(); for (const k in OST.raw) if (k !== n && k !== x) delete OST.raw[k];
  }).catch(fail);
}
function ostStep(dt) {
  if (!audio || (muted && !OST.cur)) return;
  OST.want = ostWant(); OST.bad = Math.max(0, OST.bad - dt);
  if (OST.cur && !OST.want) { OST.old.push(OST.cur); OST.cur = null; }
  if (OST.want && !OST.busy && !OST.bad && (!OST.cur || OST.cur.n !== OST.want)) ostPlay(OST.want);
  const x = ostNext(); if (x && OST.cur && !OST.busy && !OST.bad && !OST.raw[x] && location.protocol !== 'file:') ostRaw(x).catch(() => { OST.bad = 15; });
  const k = 1 - Math.exp(-dt * 2.2), c = OST.cur;
  if (c) { c.v += (OST.gain[c.n] * (scene === 'pause' ? .5 : 1) - c.v) * k; c.set(c.v); }
  OST.old = OST.old.filter(o => { o.v -= o.v * k + dt * .01; if (o.v < .004) { o.stop(); return false; } o.set(o.v); return true; });
}
document.addEventListener('visibilitychange', () => { if (!audio) return; const off = document.hidden; // silent when the child leaves the page
  if (audio.ac.suspend) (off ? audio.ac.suspend() : audio.ac.resume()).catch(() => {}); for (const o of [OST.cur, ...OST.old]) if (o && o.a) off ? o.a.pause() : o.a.play().catch(() => {}); });
