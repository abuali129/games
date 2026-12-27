// The sound panel: each kind of sound has its own volume, kept on this device apart from the game's progress.
// A game without spoken lines hides the speech row; set HAS_VOICE and send speech to audio.voice to use it.
const HAS_VOICE = true, SNDKEY = 'salsal-sound', KINDS = [['music', 'الموسيقى'], ['sfx', 'المؤثّرات'], ['voice', 'الكلام']].filter(k => k[0] !== 'voice' || HAS_VOICE);
const vol = { music: 1, sfx: 1, voice: 1 }; let sndOpen = false, sndRow = 0, sndPad = { x: 0, z: 0 };
function soundLoad() { if (NOSAVE) return; try { const v = JSON.parse(localStorage.getItem(SNDKEY)) || {}, old = saved() || {}; for (const k in vol) if (v[k] >= 0 && v[k] <= 1) vol[k] = v[k]; muted = v.muted === undefined ? !!old.muted : !!v.muted; } catch (e) { /* first visit */ } }
function soundSave() { if (NOSAVE) return; try { localStorage.setItem(SNDKEY, JSON.stringify({ ...vol, muted })); } catch (e) { /* private window */ } }
function soundApply() { // the volumes reach the speakers here, and the panel shows them
  if (audio) { audio.out.gain.value = muted ? 0 : tune.volume; for (const k in vol) audio[k].gain.value = vol[k] * vol[k]; } // squared: even steps to the ear
  for (const [k] of KINDS) { const i = $('v-' + k), n = Math.round(vol[k] * 100); i.value = n; i.style.setProperty('--v', n + '%'); $('n-' + k).textContent = ar(n) + '٪'; }
  $('mute').textContent = muted ? 'شغّل الصوت' : 'اكتم كل الأصوات'; $('sound').classList.toggle('off', muted);
}
function setMuted(m) { muted = m; soundApply(); soundSave(); }
function setVol(k, v) { vol[k] = clamp(Math.round(v * 20) / 20, 0, 1); muted = false; soundApply(); soundSave(); }
let tryT = 0; const trySfx = k => { if (k === 'voice' && clock.now() - tryT > 1) { tryT = clock.now(); speak('مَرْحَبًا', true); } if (k === 'sfx' && clock.now() - tryT > .18) { tryT = clock.now(); sfx('pick'); } }; // hear the change at once
function soundShow(on) { sndOpen = on; document.body.classList.toggle('snd', on); sndRow = 0; soundMark(); if (!on && document.activeElement) document.activeElement.blur(); }
function soundMark() { KINDS.forEach(([k], i) => $('r-' + k).classList.toggle('sel', !touch && i === sndRow)); }
function soundStep() { // keyboard and gamepad: up and down pick a row, left and right change it
  const px = Math.sign(Math.round(pad.x)), pz = Math.sign(Math.round(pad.z)), x = pressed('ArrowRight') || (px > 0 && sndPad.x <= 0) ? 1 : pressed('ArrowLeft') || (px < 0 && sndPad.x >= 0) ? -1 : 0, z = pressed('ArrowDown') || (pz > 0 && sndPad.z <= 0) ? 1 : pressed('ArrowUp') || (pz < 0 && sndPad.z >= 0) ? -1 : 0; sndPad = { x: px, z: pz };
  if (z) { sndRow = (sndRow + z + KINDS.length) % KINDS.length; sfx('tick'); soundMark(); }
  if (x) { const k = KINDS[sndRow][0]; setVol(k, vol[k] + x * .1); trySfx(k); }
  if (pressed('Enter') || pressed('Escape') || pressed('KeyP') || pressed('KeyE') || pressed('KeyL')) soundShow(false);
}
$('vols').innerHTML = KINDS.map(([k, n]) => `<div class="vol" id="r-${k}"><label for="v-${k}">${n}</label><input type="range" id="v-${k}" min="0" max="100" step="5" dir="ltr"><b id="n-${k}"></b></div>`).join('');
KINDS.forEach(([k], i) => { const e = $('v-' + k); e.addEventListener('input', () => { startAudio(); sndRow = i; soundMark(); setVol(k, e.value / 100); trySfx(k); }); e.addEventListener('keydown', q => { if (q.code.startsWith('Arrow')) e.blur(); }); });
for (const id of ['snd', 'snd2']) $(id).onclick = e => { e.stopPropagation(); startAudio(); soundShow(true); }; $('sndOk').onclick = () => soundShow(false); $('mute').onclick = () => { startAudio(); setMuted(!muted); }; addEventListener('tune', soundApply);
