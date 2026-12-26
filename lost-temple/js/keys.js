// Key labels on the game screen for keyboard, mouse and gamepad players; hidden while the screen is played by touch.
// A label glows until the child has used it once, and lights up on every press.
const KEYCAP = { key: { sword: 'مسافة', tool: 'L', roll: 'K', prev: 'Q', next: 'R', pause: 'P' }, pad: { sword: 'A', tool: 'X', roll: 'B', prev: 'LB', next: 'RB', pause: 'START' } };
const MOUSE = right => `<svg class="ms" viewBox="0 0 24 32"><rect x="2" y="2" width="20" height="28" rx="10" fill="#f3dcae"/><path d="${right ? 'M13 3h1a8 8 0 0 1 8 8v3h-9z' : 'M11 3h-1a8 8 0 0 0-8 8v3h9z'}" fill="#17807a"/><path d="M12 2v12M2 14h20" stroke="#2a1626" stroke-width="1.6"/><rect x="2" y="2" width="20" height="28" rx="10" fill="none" stroke="#2a1626" stroke-width="1.6"/></svg>`;
let byPad = false; const usedKey = {}, lit = {};
const kbd = k => `<kbd class="${k.length > 2 ? 'wide' : ''}">${k}</kbd>`;
function keysHud() {
  const c = KEYCAP[byPad ? 'pad' : 'key'], card = (id, icon, name, right) => `<div class="act" id="k-${id}">${icon}<span>${name}</span><div dir="ltr">${kbd(c[id])}${right === undefined || byPad ? '' : MOUSE(right)}</div></div>`;
  $('acts').innerHTML = (S.sword ? card('sword', ICON.sword, 'السيف', false) : '') + (S.tool ? card('tool', ICON[S.tool], 'الأداة', true) : '') + card('roll', ICON.roll, 'تدحرج');
  $('move').innerHTML = (byPad ? `<div class="stk"><i></i></div>` : `<div class="arrows" dir="ltr">${['↑', '←', '↓', '→'].map((a, i) => `<kbd id="k-m${i}">${a}</kbd>`).join('')}</div>`) + '<span>تحرّك</span>';
  $('swap').innerHTML = S.tools.length > 1 ? `${kbd(c.prev)}<span>تبديل</span>${kbd(c.next)}` : ''; $('pkey').textContent = c.pause;
  document.body.classList.toggle('bypad', byPad); litKeys();
}
function litKeys() { for (const id of ['sword', 'tool', 'roll']) { const e = $('k-' + id); if (e) { e.classList.toggle('dn', lit[id] > 0); e.classList.toggle('new', !usedKey[id]); } } $('move').classList.toggle('new', !usedKey.move); }
function keysStep(dt) { // before the keys are used up in this step
  let ch = false; const on = (id, p) => { const was = lit[id] > 0; lit[id] = p ? .16 : (lit[id] || 0) - dt; if (p && !usedKey[id]) { usedKey[id] = true; ch = true; } if (was !== lit[id] > 0) ch = true; };
  if (!cutS) { on('sword', S.sword && (pressed('KeyJ') || pressed('Space') || down.has('Space') || down.has('KeyJ'))); on('tool', !!S.tool && (pressed('KeyL') || pressed('KeyE') || down.has('KeyL'))); on('roll', pressed('KeyK') || pressed('ShiftLeft') || down.has('KeyK')); }
  const i = inp(); if (!cutS && Math.abs(i.x) + Math.abs(i.z) > .3 && !usedKey.move) { usedKey.move = true; ch = true; }
  if (!byPad) [['ArrowUp', 'KeyW'], ['ArrowLeft', 'KeyA'], ['ArrowDown', 'KeyS'], ['ArrowRight', 'KeyD']].forEach((k, n) => { const e = $('k-m' + n); if (e) e.classList.toggle('dn', k2(k[0], k[1])); });
  if (ch) litKeys();
}
let nearWas = '';
function nearStep() { // the key to press, shown over the thing beside the hero
  let t = null, id = ''; if (!cutS && !touch && H.st === 'go' && !R.foes.some(e => !e.dead && dist(e, H) < 4)) { t = actNear(); if (t && !(t.can && !t.can())) id = 'sword'; else { t = S.tool ? near(S.tool) : null; if (t && !t.busy) id = 'tool'; } }
  const e = $('near'), s = id + byPad; if (s !== nearWas) { nearWas = s; e.className = id ? 'on' : ''; if (id) e.innerHTML = kbd(KEYCAP[byPad ? 'pad' : 'key'][id]); }
  if (id) { V1.set(t.x, 2.1, t.z).project(cam); e.style.left = clamp((V1.x + 1) * 50, 6, 94) + '%'; e.style.top = clamp((1 - V1.y) * 50, 24, 78) + '%'; }
}
