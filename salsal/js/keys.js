// Key labels on the game screen for keyboard, mouse and gamepad players; hidden while the screen is played by touch.
// A label glows until the child has used it once, lights up on every press, and can be clicked with the mouse.
const KEYCAP = { key: { jump: 'SPACE', act: 'E', spikes: 'F', pause: 'P' }, pad: { jump: 'A', act: 'X', spikes: 'B', pause: 'START' } };
let byPad = false; const lit = {}, kbd = k => `<kbd class="${k.length > 2 ? 'wide' : ''}">${k}</kbd>`;
function keysHud() {
  if (!S || !L) return; const c = KEYCAP[byPad ? 'pad' : 'key'];
  $('acts').innerHTML = MOVES.map(([k, , code, name]) => { const no = (k === 'spikes' && !SHAPE[L.sh].n[2]) || L.flat > 0; return `<div class="act ${S.used[k] || no ? '' : 'new'} ${no ? 'dim' : ''}" id="k-${k}" data-c="${code}">${ICON[k === 'act' ? 'a_' + L.sh : k]}<span>${name || ACTN[L.sh]}</span><div dir="ltr">${kbd(c[k])}</div></div>`; }).join('');
  $('move').innerHTML = (byPad ? '<div class="stk"><i></i></div>' : `<div class="arrows" dir="ltr">${['↑', '←', '↓', '→'].map((a, i) => `<kbd id="k-m${i}">${a}</kbd>`).join('')}</div>`) + '<span>تَحَرَّكْ</span>'; $('move').className = S.used.move ? '' : 'new'; $('pkey').textContent = c.pause; $('pkey').className = byPad ? 'wide' : ''; document.body.classList.toggle('bypad', byPad); $('near').innerHTML = touch ? '' : kbd(c.act);
}
function keysStep(dt) { const i = inp(); if (!S.used.move && !cutS && Math.hypot(i.x, i.z) > .4) { S.used.move = 1; $('move').className = ''; } for (const [k, , code] of MOVES) if (pressed(code)) lit[k] = .18; for (const k in lit) { lit[k] -= dt; const e = $('k-' + k); if (e) e.classList.toggle('dn', lit[k] > 0); } if (!byPad && !touch) ['ArrowUp KeyW', 'ArrowLeft KeyA', 'ArrowDown KeyS', 'ArrowRight KeyD'].forEach((q, n) => { const e = $('k-m' + n); if (e) e.classList.toggle('dn', k2(...q.split(' '))); }); }
function nearStep() { const e = $('near'), p = R.hot.act; if (!p || cutS) { e.className = ''; return; } V1.set(L.x, L.y + p.h, L.z).project(cam); e.style.left = clamp((V1.x + 1) * 50, 4, 96) + '%'; e.style.top = clamp((1 - V1.y) * 50, 8, 92) + '%'; e.className = 'on'; }
