// Key labels on the game screen for keyboard, mouse and gamepad players; hidden while the screen is played by touch.
// A label glows until the child has used it once, and lights up on every press.
const KEYCAP = { key: { acid: 'J', base: 'K', use: 'E', roll: 'مسافة', prev: 'Q', next: 'R', pause: 'P' }, pad: { acid: 'X', base: 'B', use: 'Y', roll: 'A', prev: 'LB', next: 'RB', pause: 'START' } };
const MOUSE = right => `<svg class="ms" viewBox="0 0 24 32"><rect x="2" y="2" width="20" height="28" rx="10" fill="#dfe8f8"/><path d="${right ? 'M13 3h1a8 8 0 0 1 8 8v3h-9z' : 'M11 3h-1a8 8 0 0 0-8 8v3h9z'}" fill="#17807a"/><path d="M12 2v12M2 14h20" stroke="#141c30" stroke-width="1.6"/><rect x="2" y="2" width="20" height="28" rx="10" fill="none" stroke="#141c30" stroke-width="1.6"/></svg>`;
let byPad = false; const usedKey = {}, lit = {};
const kbd = k => `<kbd class="${k.length > 2 ? 'wide' : ''}">${k}</kbd>`;
function keysHud() {
  const c = KEYCAP[byPad ? 'pad' : 'key'], card = (id, icon, name, right) => `<div class="act" id="k-${id}">${icon}<span>${name}</span><div dir="ltr">${kbd(c[id])}${right === undefined || byPad ? '' : MOUSE(right)}</div></div>`;
  $('acts').innerHTML = (S.acid ? card('acid', ICON.acid, 'حمض', false) : '') + (S.base ? card('base', ICON.base, 'قاعدة', true) : '') + card('use', S.tool ? ICON[S.tool] : ICON.use, S.tool ? TOOL_NAME[S.tool].split(' ')[0] : 'استعمال') + card('roll', ICON.roll, 'اندفاع');
  $('move').innerHTML = (byPad ? `<div class="stk"><i></i></div>` : `<div class="arrows" dir="ltr">${['↑', '←', '↓', '→'].map((a, i) => `<kbd id="k-m${i}">${a}</kbd>`).join('')}</div>`) + '<span>تحرّك</span>';
  $('swap').innerHTML = S.tools.length > 1 ? `${kbd(c.prev)}<span>تبديل</span>${kbd(c.next)}` : ''; $('pkey').textContent = c.pause;
  document.body.classList.toggle('bypad', byPad); litKeys();
}
function litKeys() { for (const id of ['acid', 'base', 'use', 'roll']) { const e = $('k-' + id); if (e) { e.classList.toggle('dn', lit[id] > 0); e.classList.toggle('new', !usedKey[id]); } } $('move').classList.toggle('new', !usedKey.move); }
function keysStep(dt) { // before the keys are used up in this step
  let ch = false; const on = (id, p) => { const was = lit[id] > 0; lit[id] = p ? .16 : (lit[id] || 0) - dt; if (p && !usedKey[id]) { usedKey[id] = true; ch = true; } if (was !== lit[id] > 0) ch = true; };
  if (!cutS) { on('acid', S.acid && (pressed('KeyJ') || down.has('KeyJ'))); on('base', S.base && (pressed('KeyK') || down.has('KeyK'))); on('use', pressed('KeyE') || pressed('KeyL') || down.has('KeyE') || down.has('KeyL')); on('roll', pressed('Space') || pressed('ShiftLeft') || down.has('Space')); }
  const i = inp(); if (!cutS && Math.abs(i.x) + Math.abs(i.z) > .3 && !usedKey.move) { usedKey.move = true; ch = true; }
  if (!byPad) [['ArrowUp', 'KeyW'], ['ArrowLeft', 'KeyA'], ['ArrowDown', 'KeyS'], ['ArrowRight', 'KeyD']].forEach((k, n) => { const e = $('k-m' + n); if (e) e.classList.toggle('dn', k2(k[0], k[1])); });
  if (ch) litKeys();
}
let ways = []; // arrows at the edge of the screen: where the open jobs are
function waysStep() {
  const L = cutS ? [] : [...R.goals, ...(R.arrow ? [R.arrow] : [])].filter(g => !(g.done ? g.done() : g.dead)); let n = 0; const mx = touch ? 60 : 34;
  for (const g of L) { V1.set(g.x, .6, g.z).project(cam); let x = V1.x, y = V1.y; if (V1.z > 1) { x = -x; y = -1; } if (Math.abs(x) < .96 && y < .82 && y > -.92) continue; const m = Math.max(Math.abs(x), Math.abs(y)); x = x / m * innerWidth / 2; y = -y / m * innerHeight / 2; let e = ways[n]; if (!e) { e = ways[n] = document.createElement('div'); e.className = 'way'; e.innerHTML = '<svg viewBox="0 0 32 32"><path d="M30 16 5 7l7 9-7 9z" fill="#3fe0d0" stroke="#141c30" stroke-width="2.5" stroke-linejoin="round"/></svg>'; $('hud').append(e); } n++; e.style.display = 'block'; e.style.left = clamp(innerWidth / 2 + x, mx, innerWidth - mx) + 'px'; e.style.top = clamp(innerHeight / 2 + y, 74, innerHeight - (touch ? 60 : 150)) + 'px'; e.style.transform = `translate(-50%,-50%) rotate(${Math.atan2(y, x)}rad)`; }
  for (; n < ways.length; n++) ways[n].style.display = 'none';
}
let nearWas = '';
function nearStep() { waysStep(); // the key to press, shown over the thing beside the hero
  let t = null; if (!cutS && H.st === 'go') { t = actNear() || (R.hereAt && R.hereAt()); if (!t && S.tool) { t = near(S.tool); if (t && (t.busy || !t.want || (t.can && !t.can()))) t = null; } } const id = t ? 'use' : '';
  const e = $('near'), s = id + byPad + touch; if (s !== nearWas) { nearWas = s; e.className = id ? 'on' : ''; if (id) e.innerHTML = touch ? `<i>${ICON.use}</i>` : kbd(KEYCAP[byPad ? 'pad' : 'key'][id]); $('bT').classList.toggle('go', !!id); }
  if (id) { V1.set(t.x, 2.1, t.z).project(cam); e.style.left = clamp((V1.x + 1) * 50, 6, 94) + '%'; e.style.top = clamp((1 - V1.y) * 50, 24, 78) + '%'; }
}
