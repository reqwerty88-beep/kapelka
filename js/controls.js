// Управление: джойстик и кнопки на экране, мышь, клавиатура, меню, геймпад

const stE = $('stick'),
  kn = $('knob');
let sid = null;
function mv(e) {
  const r = stE.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / 46,
    y = (e.clientY - r.top - r.height / 2) / 46;
  const l = Math.hypot(x, y);
  if (l > 1) {
    x /= l;
    y /= l;
  }
  joy.x = x;
  joy.y = -y;
  kn.style.transform = `translate(${x * 38}px,${y * 38}px)`;
}
stE.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  sid = e.pointerId;
  try {
    stE.setPointerCapture(sid);
  } catch (_) {}
  mv(e);
});
stE.addEventListener('pointermove', (e) => {
  if (e.pointerId === sid) mv(e);
});
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
  stE.addEventListener(n, (e) => {
    if (e.pointerId === sid) {
      sid = null;
      joy.x = joy.y = 0;
      kn.style.transform = '';
    }
  });
for (const [id, f] of [
  ['jump', jump],
  ['pour', water1],
]) {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try {
      b.setPointerCapture(e.pointerId);
    } catch (_) {}
    b.classList.add('on');
    f();
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
    b.addEventListener(n, () => {
      b.classList.remove('on');
      if (id === 'jump') P.hold = false;
    });
}
document.addEventListener('contextmenu', (e) => e.preventDefault());
const cv = $('view');
let drag = null;
cv.addEventListener('pointerdown', (e) => {
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
});
cv.addEventListener('pointermove', (e) => {
  if (drag?.id !== e.pointerId) return;
  yaw -= (e.clientX - drag.x) * 0.007;
  pitch = clamp(pitch + (e.clientY - drag.y) * 0.005, 0.05, 1.1);
  drag.x = e.clientX;
  drag.y = e.clientY;
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => (drag = null));
const map = {
  ArrowLeft: 'l',
  KeyA: 'l',
  ArrowRight: 'r',
  KeyD: 'r',
  ArrowUp: 'u',
  KeyW: 'u',
  ArrowDown: 'd',
  KeyS: 'd',
  Space: 'j',
  KeyE: 'w',
  KeyF: 'w',
  Enter: 'w',
};
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    menu(!paused);
    return;
  }
  const k = map[e.code];
  if (!k || ((k === 'j' || k === 'w') && e.target.closest?.('#msg,#menu,#menuB'))) return;
  e.preventDefault();
  if (e.repeat) return;
  keys[k] = 1;
  if (k === 'j') jump();
  if (k === 'w') water1();
});
addEventListener('keyup', (e) => {
  const k = map[e.code];
  if (k) {
    keys[k] = 0;
    if (k === 'j') P.hold = false;
  }
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = 0;
  P.hold = false;
});
function menu(v) {
  paused = v;
  pad.sel = 0;
  $('menu').hidden = !v;
}
$('menuB').onclick = () => menu(!paused);
$('go').onclick = () => menu(false);
$('new').onclick = () => {
  const s = state();
  delete s.x;
  delete s.z;
  delete s.yaw;
  if (lvl === 2) s.l3 = null;
  else if (lvl) s.l2 = null;
  else {
    s.on = null;
    s.done = false;
  }
  menu(false);
  reset(s);
  save();
};
$('g1').onclick = () => goLevel(0);
$('g2').onclick = () => goLevel(1);
$('g3').onclick = () => goLevel(2);
$('next').onclick = () => goLevel(nextL);
$('ok').onclick = () => ($('msg').hidden = true);

// ---- Геймпад: левый стик ходит, правый крутит камеру, A прыжок, X/B/RT полив, Start меню
const pad = { x: 0, y: 0, was: [], id: null, sel: 0, on: false };
function rumble(ms, k) {
  if (!pad.on || calm) return;
  try {
    padNow()
      ?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: k, weakMagnitude: k })
      ?.catch?.(() => {});
  } catch (e) {}
}
function padNow() {
  try {
    const a = [...(navigator.getGamepads?.() || [])].filter((p) => p && p.connected && p.buttons.length > 3);
    return a.find((p) => p.index === pad.id) || a.find((p) => p.mapping === 'standard') || a[0] || null;
  } catch (e) {
    return null;
  }
}
function padMode(v) {
  if (pad.on === v) return;
  pad.on = v;
  document.body.classList.toggle('pad', v);
  if (v)
    hint('Геймпад готов! A: прыжок, X: ' + ['полить', 'зажечь', 'снежок'][lvl] + ', правый стик: камера.', 5);
}
function padPoll(d) {
  const p = padNow();
  if (!p) {
    if (pad.id !== null) {
      pad.id = null;
      pad.x = pad.y = 0;
      pad.was = [];
      P.hold = false;
      padMode(false);
      if (!paused) menu(true);
    }
    return;
  }
  if (pad.id !== p.index) {
    pad.id = p.index;
    pad.was = p.buttons.map(() => true);
  }
  const down = (i) => {
      const b = p.buttons[i];
      return !!b && (b.pressed || b.value > 0.5);
    },
    hit = (i) => down(i) && !pad.was[i],
    dead = (x, y) => {
      const l = Math.hypot(x, y);
      if (l < 0.2) return [0, 0];
      const k = Math.min(1, (l - 0.2) / 0.72) / l;
      return [x * k, y * k];
    };
  let [x, y] = dead(p.axes[0] || 0, p.axes[1] || 0);
  if (down(14)) x = -1;
  if (down(15)) x = 1;
  if (down(12)) y = -1;
  if (down(13)) y = 1;
  const cam2 = p.mapping === 'standard' ? dead(p.axes[2] || 0, p.axes[3] || 0) : [0, 0];
  if (x || y || cam2[0] || cam2[1] || p.buttons.some((b, i) => hit(i))) {
    padMode(true);
    if (p.buttons.some((b, i) => hit(i))) wake();
  }
  const dlg = !$('msg').hidden;
  if (hit(9)) menu(!paused);
  else if (paused) {
    pad.x = pad.y = 0;
    const L = [...$('menu').querySelectorAll('button')],
      v = y > 0.5 ? 1 : y < -0.5 ? -1 : 0;
    if (v && v !== pad.nav) pad.sel = (pad.sel + v + L.length) % L.length;
    pad.nav = v;
    if (hit(0)) L[pad.sel].click();
    else if (hit(1)) menu(false);
    L.forEach((b, i) => b.classList.toggle('sel', pad.on && i === pad.sel));
  } else {
    pad.x = x;
    pad.y = -y;
    yaw -= cam2[0] * 2.6 * d;
    pitch = clamp(pitch + cam2[1] * 1.6 * d, 0.05, 1.1);
    pad.cam = !!cam2[0];
    if (hit(0)) {
      if (dlg) ($('next').hidden ? $('ok') : $('next')).click();
      else jump();
    }
    if (!down(0) && pad.was[0]) P.hold = false;
    if (hit(1) || hit(2) || hit(7)) water1();
  }
  pad.was = p.buttons.map((b, i) => down(i));
}
addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'touch') padMode(false);
  },
  true,
);
