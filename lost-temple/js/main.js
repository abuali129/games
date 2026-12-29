'use strict';
// Controls, sounds, menus, saving, and the loop.
const KEY = 'lost-temple-1', AT = [[], ['root'], ['root', 'frost'], ['root', 'frost', 'acid'], ['root', 'frost', 'acid'], ['root', 'frost', 'acid', 'wind'], ['root', 'frost', 'acid', 'wind', 'tree']];
let scene = 'title', best = null; const NOSAVE = params.has('nosave') || params.get('manual') === '1' || CHEAP;
const blank = () => ({ t: 0, time: 0, room: 0, max: 0, hp: tune.hearts, sword: false, tools: [], tool: null, learned: [], falls: 0, wrong: 0, seen: false, won: false, muted: false });
function save() { if (NOSAVE || S.demo) return; S.max = Math.max(S.max, S.room); try { localStorage.setItem(KEY, JSON.stringify({ time: S.time | 0, room: S.room, max: S.max, sword: S.sword, tools: S.tools, tool: S.tool, learned: S.learned, falls: S.falls, wrong: S.wrong, seen: S.seen, done: S.done || S.won })); } catch (e) { /* private window: play without saving */ } }
function saved() { if (NOSAVE) return null; try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }

// ---- controls ------------------------------------------------------------------------------
const down = new Set(), hit = new Set(), pressed = c => hit.has(c); let touch = false, stick = null, pad = { x: 0, z: 0 }, padWas = [];
addEventListener('keydown', e => { startAudio(); if (touch || byPad) { touch = byPad = false; document.body.classList.remove('touch'); hud(); } if (!e.repeat) { down.add(e.code); hit.add(e.code); } if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => { down.clear(); stick = null; if (scene === 'play' && !NOSAVE) setScene('pause'); }); addEventListener('contextmenu', e => e.preventDefault());
const k2 = (a, b) => down.has(a) || down.has(b);
function inp() { let x = (k2('ArrowRight', 'KeyD') ? 1 : 0) - (k2('ArrowLeft', 'KeyA') ? 1 : 0), z = (k2('ArrowDown', 'KeyS') ? 1 : 0) - (k2('ArrowUp', 'KeyW') ? 1 : 0); if (stick) { x += stick.dx; z += stick.dz; } x += pad.x; z += pad.z; const l = Math.hypot(x, z); return l > 1 ? { x: x / l, z: z / l } : { x, z }; }
function padStep() { const p = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find(q => q && q.connected); if (!p) { pad = { x: 0, z: 0 }; return; } const b = p.buttons.map(q => q.pressed), f = v => Math.abs(v) < .22 ? 0 : v; pad = { x: f(p.axes[0] || 0) + (b[15] ? 1 : 0) - (b[14] ? 1 : 0), z: f(p.axes[1] || 0) + (b[13] ? 1 : 0) - (b[12] ? 1 : 0) }; const m = { 0: 'KeyJ', 1: 'KeyK', 2: 'KeyL', 3: 'KeyL', 4: 'KeyQ', 5: 'KeyR', 9: 'KeyP' }; for (const i in m) if (b[i] && !padWas[i]) { hit.add(m[i]); if (scene !== 'play' && i === '0') hit.add('Enter'); } if (b.some((v, i) => v && !padWas[i]) || Math.hypot(pad.x, pad.z) > .4) if (!byPad || touch) { byPad = true; touch = false; document.body.classList.remove('touch'); hud(); } padWas = b; }
canvas.addEventListener('pointerdown', e => { startAudio(); if (e.pointerType !== 'mouse') useTouch(); if (cutS) { hit.add('Enter'); return; } if (e.pointerType === 'mouse') { if (scene === 'play') hit.add(e.button === 2 ? 'KeyL' : 'KeyJ'); return; } if (e.clientX < innerWidth * .55 && !stick) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dz: 0 }; const s = $('stick'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.className = 'on'; } });
addEventListener('pointermove', e => { if (!stick || e.pointerId !== stick.id) return; let x = e.clientX - stick.x, y = e.clientY - stick.y; const l = Math.hypot(x, y), m = 52; if (l > m) { x *= m / l; y *= m / l; } $('knob').style.transform = `translate(${x}px,${y}px)`; stick.dx = Math.abs(x) + Math.abs(y) < 9 ? 0 : x / m; stick.dz = Math.abs(x) + Math.abs(y) < 9 ? 0 : y / m; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (stick && e.pointerId === stick.id) { stick = null; $('stick').className = ''; $('knob').style.transform = ''; } });
function useTouch() { if (!touch) { touch = true; document.body.classList.add('touch'); } } if (matchMedia('(pointer:coarse)').matches) useTouch();
for (const [id, c] of [['bA', 'KeyJ'], ['bR', 'KeyK'], ['bT', 'KeyL']]) $(id).addEventListener('pointerdown', e => { e.preventDefault(); startAudio(); useTouch(); hit.add(c); });
$('bP').addEventListener('click', () => hit.add('KeyP'));

// ---- pictures for the buttons, drawn ----------------------------------------------------------
const svg = (p, v = 32) => `<svg viewBox="0 0 ${v} ${v}">${p}</svg>`, ICON = {
  root: svg('<path d="M16 4c5 0 7 4 7 8s-3 7-7 7-7-3-7-7 2-8 7-8z" fill="#c08a4a"/><path d="M16 18v5m0-3c-3 1-6 3-7 8m7-6c3 1 5 3 7 7m-7-6v7" stroke="#8a5a2c" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M16 6c0-3 3-5 6-5 0 3-2 5-6 5z" fill="#6cc04c"/>'),
  frost: svg('<path d="M12 3h8v6l6 12a6 6 0 0 1-5 8H11a6 6 0 0 1-5-8l6-12z" fill="#dff8ff"/><path d="M9 17h14l3 5a5 5 0 0 1-5 6H11a5 5 0 0 1-5-6z" fill="#4ab8ee"/><path d="M16 17v10m-4-7 8 4m0-4-8 4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'),
  acid: svg('<path d="M9 18a6 6 0 1 1 1-11 7 7 0 0 1 13 2 5 5 0 0 1 0 9z" fill="#c4d4c4"/><path d="M10 21l-2 5m8-5-2 7m8-7-2 5" stroke="#b6f03c" stroke-width="3" stroke-linecap="round"/>'),
  wind: svg('<path d="M4 12h15a4 4 0 1 0-4-4M4 17h21a4 4 0 1 1-4 5M4 22h9a3 3 0 1 1-3 4" stroke="#fff0c0" stroke-width="2.8" fill="none" stroke-linecap="round"/>'),
  tree: svg('<path d="M14 18h4v11h-4z" fill="#8a5a2c"/><path d="M16 2l9 12h-5l5 7H7l5-7H7z" fill="#6cc04c"/>'),
  sword: svg('<path d="M26 3l3 3L14 22l-4-4z" fill="#eef8f8"/><path d="M7 17l8 8M9 23l-5 5" stroke="#ffc94a" stroke-width="3.4" stroke-linecap="round"/>'),
  roll: svg('<path d="M25 11a10 10 0 1 0 1 8" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M27 4v9h-9z" fill="#fff"/>'),
  pause: svg('<path d="M9 6h5v20H9zM18 6h5v20h-5z" fill="#fff"/>'),
  heart: '<svg viewBox="0 0 32 32"><path d="M16 28C5 20 3 14 4 10c1-5 8-7 12-1 4-6 11-4 12 1 1 4-1 10-12 18z"/></svg>',
}; $('bA').innerHTML = ICON.sword; $('bR').innerHTML = ICON.roll; $('bP').innerHTML = ICON.pause;
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function hud() {
  $('hearts').innerHTML = Array.from({ length: tune.hearts }, (_, i) => `<i class="${i < S.hp ? 'full' : ''}">${ICON.heart}</i>`).join('');
  $('tools').innerHTML = S.tools.map((t, i) => `<button data-t="${t}" class="${t === S.tool ? 'on' : ''}" aria-label="${TOOL_NAME[t]}">${ICON[t]}<b>${i + 1}</b></button>`).join(''); $('bT').innerHTML = S.tool ? ICON[S.tool] : ''; $('bT').style.display = S.tool ? '' : 'none'; $('bA').style.display = S.sword ? '' : 'none'; keysHud();
}
$('tools').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { S.tool = b.dataset.t; sfx('tick'); hud(); toolSay(); } });
let toolT = 0; function toolSay() { $('tname').textContent = TOOL_NAME[S.tool]; $('tname').className = 'on'; toolT = 1.4; }
function boss(k) { $('boss').className = k === undefined ? '' : 'on'; if (k !== undefined) $('bossIn').style.width = clamp(k, 0, 1) * 100 + '%'; }

// ---- sound effects: made in code; music is in ost.js -----------------------------------------------------------------------
let audio = null, muted = false, noise = null;
function startAudio() { if (!audio) { try { const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)(), out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume; out.connect(ac.destination); audio = { ac, out }; for (const k in vol) { audio[k] = ac.createGain(); audio[k].connect(out); } soundApply(); fxLoad(ac); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { return; } } if (audio.ac.state === 'suspended') audio.ac.resume(); }
function tone(f, d, type = 'sine', v = .2, to = f, wait = 0) { if (!audio || muted) return; const t = audio.ac.currentTime + wait, o = audio.ac.createOscillator(), g = audio.ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(audio.sfx); o.start(t); o.stop(t + d + .02); }
function hiss(d, f0, f1, v = .3, q = 1, wait = 0, type = 'bandpass') { if (!audio || muted || !noise) return; const t = audio.ac.currentTime + wait, s = audio.ac.createBufferSource(), b = audio.ac.createBiquadFilter(), g = audio.ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.05, d * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(audio.sfx); s.start(t); s.stop(t + d + .02); }
const SFX = {
  swing: () => hiss(.16, 900, 3200, .22), hit: () => { hiss(.1, 1800, 500, .4); tone(190, .12, 'square', .12, 80); }, kill: () => { hiss(.45, 900, 120, .5, .7); tone(140, .35, 'triangle', .3, 45); }, pot: () => { hiss(.2, 3200, 900, .35); tone(620, .08, 'triangle', .12, 300); },
  hurt: () => { tone(300, .22, 'sawtooth', .16, 120); hiss(.12, 600, 200, .3); }, down: () => [330, 262, 196, 147].forEach((f, i) => tone(f, .3, 'triangle', .2, f, i * .16)), roll: () => hiss(.24, 500, 1200, .2), clang: () => { tone(1250, .22, 'square', .07, 1180); tone(1870, .16, 'square', .04, 1800); },
  get: () => [294, 370, 440, 587, 740].forEach((f, i) => tone(f, i > 3 ? .7 : .2, 'triangle', .2, f, i * .11)), learn: () => [587, 740, 880].forEach((f, i) => tone(f, .5, 'sine', .15, f, i * .09)), heart: () => [660, 880].forEach((f, i) => tone(f, .18, 'sine', .18, f, i * .08)), tick: () => tone(700, .05, 'triangle', .1), no: () => tone(170, .16, 'triangle', .2, 120), lever: () => { tone(240, .1, 'square', .1, 160); hiss(.08, 1500, 700, .25); }, pick: () => tone(320, .1, 'triangle', .18, 480), drop: () => hiss(.3, 500, 160, .5, .7),
  door: () => { hiss(1.3, 160, 240, .8, .8); tone(60, 1.2, 'triangle', .3, 74); }, slam: () => { tone(90, .4, 'sine', .5, 34); hiss(.25, 400, 90, .5, .7); }, break: () => { hiss(.6, 1500, 130, .7, .6); tone(110, .45, 'triangle', .35, 38); [0, .09, .2].forEach(w => hiss(.08, 2600, 900, .25, 1, w)); }, grow: () => { for (let i = 0; i < 6; i++) tone(180 + i * 46, .16, 'triangle', .09, 240 + i * 60, i * .1); hiss(1.1, 300, 900, .12); }, water: () => { hiss(.7, 700, 1600, .25, 2); for (let i = 0; i < 5; i++) tone(500 + (i * 137) % 400, .08, 'sine', .08, 900, i * .09); }, ice: () => { for (let i = 0; i < 5; i++) tone(1600 + (i * 331) % 1300, .2, 'sine', .07, 2600, i * .06); }, fizz: () => hiss(1.4, 5200, 2600, .2, .6), steam: () => hiss(1.3, 3200, 900, .6, .5), horn: () => { tone(196, .7, 'sawtooth', .08, 220); hiss(.8, 500, 1500, .35, .8); }, wind: () => hiss(1.1, 260, 900, .45, 1.4), lunge: () => hiss(.2, 300, 900, .25), roll2: () => hiss(.9, 180, 260, .5, 1), spit: () => tone(260, .12, 'square', .1, 520), growl: () => { tone(85, .55, 'sawtooth', .16, 62); tone(91, .55, 'sawtooth', .12, 66); }, calm: () => [294, 370, 440, 554, 587].forEach((f, i) => tone(f, 1.6, 'sine', .12, f, i * .3)),
}; const sfx = n => fxPlay(n) || (SFX[n] && SFX[n]());

// ---- screens -------------------------------------------------------------------------------------------
function setScene(n) {
  scene = n; document.body.dataset.scene = n; down.clear(); stick = null; $('stick').className = '';
  if (n === 'title') { const v = best = saved(); $('go2').style.display = v && v.room >= 0 && v.seen ? '' : 'none'; $('go2').textContent = v ? 'أكمل: ' + ROOMS[v.room].name : ''; $('go1').textContent = v && v.seen ? 'لعبة جديدة' : 'ابدأ'; const max = v ? (v.done ? 6 : v.max) : 0; $('rooms').innerHTML = max ? ROOMS.map((r, i) => `<button ${i > max ? 'disabled' : ''} data-r="${i}" title="${r.name}">${ar(i + 1)}</button>`).join('') : ''; }
  if (n === 'pause' || n === 'results') { const h = S.learned.map(i => `<li>${LESSON[i]}</li>`).join(''); $(n === 'pause' ? 'book' : 'book2').innerHTML = h || '<li>لا شيء بعد. جرّب قوى الطبيعة!</li>'; }
  if (n === 'results') { boss(); valleyShow(true); valleySet(1); treesSet(1); $('stats').innerHTML = `<span><b>${ar(Math.max(1, Math.round(S.time / 60)))}</b>دقيقة لعب</span><span><b>${ar(S.learned.length)}</b>من ${ar(Object.keys(LESSON).length)} أسرار</span><span><b>${ar(S.falls)}</b>مرات السقوط</span>`; S.done = true; save(); }
}
function begin(from, room) { startAudio(); valleyShow(false); S = blank(); const v = saved() || {}; if (from) { Object.assign(S, { time: v.time || 0, max: v.max || 0, sword: !!v.sword, tools: v.tools || [], tool: v.tool || null, learned: v.learned || [], falls: v.falls || 0, wrong: v.wrong || 0, seen: !!v.seen, done: !!v.done }); } else { S.max = 0; S.done = !!v.done; } if (room !== undefined) { S.seen = room > 0 || S.seen; S.sword = room > 0; S.tools = [...AT[room]]; S.tool = S.tools[S.tools.length - 1] || null; } boss(); $('goal').className = $('say').className = $('learn').className = ''; load(room !== undefined ? room : from ? v.room || 0 : 0); setScene('play'); }
$('go1').onclick = () => begin(false); $('go2').onclick = () => begin(true); $('again').onclick = () => { valleyShow(false); setScene('title'); }; $('back').onclick = () => setScene('play'); $('redo').onclick = () => { boss(); load(S.room); setScene('play'); }; $('home').onclick = () => { save(); setScene('title'); };
$('rooms').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) begin(true, +b.dataset.r); };

function figuresScene() { S = blank(); S.demo = true; ROOMS.push({ name: '', w: 26, d: 20, fog: 0x2a1c38, build() { shell(26, 20); H.f.g.visible = false; const l = [['crawler', 'حارس زاحف'], ['spitter', 'رامي الحجارة'], ['roller', 'الدحروج'], ['stomper', 'الدكّاك'], ['hot', 'الحارس الملتهب'], ['thief', 'الظل'], ['storm', 'العاصفة']]; l.forEach(([k, n], i) => { const f = FIG[k](), x = [-10.5, -7.8, -5, -1.6, 2.6, 6, 10][i]; f.g.position.set(x, 0, 0); f.g.rotation.y = .35; add(f.g); if (f.hotMat) f.hotMat.color.set(0xff6a20); const d = document.createElement('div'); d.className = 'nm'; d.textContent = n; $('names').append(d); d.dataset.x = x; }); const h = heroFig(); h.sword.visible = true; h.g.position.set(-3, 0, 4.2); add(h.g); } }); load(ROOMS.length - 1); cutS = { shots: [{ t: 1e9, eye: [0, 9, 17], at: [0, 1, 0] }], i: 0, t: 0 }; }

// The first press only opens the menu: browsers keep a page silent until then, and the menu has its own music.
let waiting = true; document.body.classList.add('wait'); function enter() { waiting = false; document.body.classList.remove('wait'); startAudio(); }
$('title').addEventListener('click', () => { startAudio(); if (waiting) enter(); });
// ---- the loop: fixed step ------------------------------------------------------------------------------------
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 }, STEP = 1 / 60;
function step() {
  padStep(); ostStep(STEP);
  if (pressed('KeyM')) setMuted(!muted);
  if (sndOpen) { soundStep(); hit.clear(); return; }
  if ((pressed('KeyE') || pressed('KeyL')) && (scene === 'pause' || (scene === 'title' && !waiting))) { soundShow(true); hit.clear(); return; }
  if (scene === 'title') { if (waiting && hit.size) { enter(); hit.clear(); } if (pressed('Enter') || pressed('Space')) begin(!!(best && best.seen)); else { S.t += STEP; sandstorm(1); bitsStep(STEP); const a = S.t * .06; cam.position.set(VX + Math.sin(a) * 13, 6.5, Math.cos(a) * 15); cam.lookAt(VX, 1.2, -1); sun.position.set(VX + 7, 18, 6); sun.target.position.set(VX, 0, 0); } }
  else if (scene === 'play' || scene === 'figures') {
    if (pressed('KeyP') || pressed('Escape')) setScene('pause');
    else { if (S.tools.length && !cutS) { const n = S.tools.length, i = S.tools.indexOf(S.tool); let j = i; if (pressed('KeyQ')) j = (i + n - 1) % n; if (pressed('KeyR')) j = (i + 1) % n; for (let q = 0; q < n; q++) if (pressed('Digit' + (q + 1))) j = q; if (j !== i) { S.tool = S.tools[j]; sfx('tick'); hud(); toolSay(); } } if ((toolT -= STEP) < 0) $('tname').className = ''; keysStep(STEP); playStep(STEP); nearStep(); if (scene === 'figures' && cam) [...$('names').children].forEach(d => { V1.set(+d.dataset.x, 0, 1.6).project(cam); d.style.left = (V1.x + 1) * 50 + '%'; d.style.top = (1 - V1.y) * 50 + '%'; }); }
  } else if (scene === 'pause') { if (pressed('KeyP') || pressed('Escape') || pressed('Enter')) setScene('play'); }
  else if (scene === 'results') { S.t += STEP; if (Math.random() < .3) stream(VX - 10 + Math.random() * 14, Math.random() * 8 - 4, 4, .5, 0xc8f0a0, 1.5); bitsStep(STEP); cam.position.set(VX + Math.sin(S.t * .08) * 6, 7, 18); cam.lookAt(VX, 1.4, -1); if (S.t > 0 && pressed('Enter')) $('again').onclick(); }
  hit.clear();
}
let last = clock.now(), acc = 0, slowN = 0, frames = 0; function draw() { gl.render(world, cam); }
function tick() { const now = clock.now(), dt = now - last; acc += Math.min(dt, .1); last = now; while (acc >= STEP) { step(); acc -= STEP; } draw(); if (scene === 'play' && !CHEAP) { frames++; if (dt > .03) slowN++; if (frames === 150) { if (slowN > 70 && quality > .5) { quality = quality === 1 ? .75 : .5; if (quality === .5) { gl.shadowMap.enabled = false; sun.castShadow = false; world.traverse(m => { if (m.material) m.material.needsUpdate = true; }); } fit(); } frames = slowN = 0; } } }
function loop() { tick(); requestAnimationFrame(loop); }
window.game = { get scene() { return scene; }, get state() { return S; }, press(c) { hit.add(c); }, hold(c, on) { on ? down.add(c) : down.delete(c); }, get events() { return events; }, step(n = 1, d = true) { for (let i = 0; i < n; i++) step(); if (d) draw(); }, get R() { return R; }, get H() { return H; }, get cut() { return cutS; }, begin, load, setScene, go };
S = blank(); soundLoad(); soundApply(); valleyShow(true); valleySet(.15); treesSet(0); hud(); document.fonts && document.fonts.load('800 20px Baloo');
if (params.get('scene') === 'figures') { valleyShow(false); figuresScene(); setScene('figures'); } else if (params.get('scene') === 'play') begin(false, +(params.get('room') || 0)); else setScene('title');
if (params.get('manual') === '1') { step(); draw(); } else { requestAnimationFrame(loop); setInterval(() => { if (document.visibilityState === 'visible' && clock.now() - last > .1) tick(); }, 50); }
