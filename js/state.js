// Состояние игры: счёт, подсказки, сохранение, переход между уровнями

// ---- Управление
const joy = { x: 0, y: 0 },
  keys = {},
  P = {};
let yaw = 0,
  pitch = 0.32,
  time = 0,
  walked = 0,
  paused = false,
  done = false,
  water = 5,
  pour = 0,
  target = null,
  gulp = 0,
  hintT = 0,
  blink = 3,
  bx = 0,
  bz = 0,
  bvx = 0,
  bvz = 0,
  st = 1,
  sv = 0,
  mo = 0.6,
  phase = 0;
const count = () => flowers.filter((f) => f.on).length;
function hud() {
  const n = lvl ? carried().length : water;
  $('score').textContent =
    lvl === 2
      ? toyN() + ' / ' + ices.length
      : lvl
        ? litN() + ' / ' + lamps.length
        : count() + ' / ' + flowers.length;
  [...$('water').children].forEach((e, i) => e.setAttribute('class', i < n ? 'f' : ''));
  $('water').setAttribute('aria-label', (lvl ? 'Светлячки: ' : 'Запас воды: ') + n + ' из 5');
}
let nextL = 1;
function say(t, next) {
  $('txt').textContent = t;
  $('next').hidden = next < 0;
  nextL = next;
  $('next').textContent = next === 1 ? 'В ночной лес' : 'На снежную гору';
  $('msg').hidden = false;
}
function hint(t, s = 5) {
  $('hint').textContent = t;
  $('hint').hidden = false;
  hintT = s;
}
const KEY = 'kapelka-sad';
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state()));
  } catch (e) {}
}
const state = () => ({
  on: flowers.map((f) => f.on),
  water,
  x: P.x,
  z: P.z,
  yaw,
  done,
  lvl,
  l2: { n: lamps.map((l) => (l.lit ? NEED : l.arr)), done: done2 },
  l3: { b: ices.map((b) => b.broken), done: done3 },
});
function reset(d = {}) {
  const ok = Array.isArray(d.on) && d.on.length === flowers.length;
  flowers.forEach((f, i) => {
    f.on = !!(ok && d.on[i]);
    f.k = f.on ? 1 : 0;
    f.v = 0;
  });
  done = ok && !!d.done;
  finale = done ? 1 : 0;
  water = ok ? clamp(d.water | 0, 0, 5) : 5;
  lvl = d.lvl === 1 || d.lvl === 2 ? d.lvl : 0;
  {
    const o = d.l3,
      k = !!o && Array.isArray(o.b) && o.b.length === ices.length;
    ices.forEach((b, i) => {
      b.broken = !!(k && o.b[i]);
      b.hp = b.broken ? 0 : 3;
      b.fly = b.broken ? 1 : -1;
      b.o.visible = !b.broken;
      b.w.r = b.broken ? -9 : 0.75;
      b.cr.forEach((g) => (g.visible = false));
    });
    done3 = k && !!o.done;
    fin3 = done3 ? 1 : 0;
    balls.length = 0;
  }
  const o2 = d.l2,
    ok2 = !!o2 && Array.isArray(o2.n) && o2.n.length === lamps.length;
  let fi = 0;
  flies.forEach((f) => {
    f.st = 0;
    f.lamp = null;
    f.x = f.hx;
    f.z = f.hz;
  });
  lamps.forEach((l, i) => {
    l.n = l.arr = ok2 ? clamp(o2.n[i] | 0, 0, NEED) : 0;
    l.lit = l.n >= NEED;
    l.k = l.lit ? 1 : 0;
    for (let q = 0; q < l.n; q++) {
      const f = flies[fi++];
      f.st = 3;
      f.lamp = l;
    }
  });
  done2 = ok2 && !!o2.done;
  fin2 = done2 ? 1 : 0;
  dirty2 = true;
  setLight();
  beat = 0;
  const cx = OX(),
    okp = isFinite(d.x) && isFinite(d.z) && Math.hypot(d.x - cx, d.z) < 50,
    x = okp ? +d.x : cx,
    z = okp ? +d.z : 9;
  Object.assign(P, {
    x,
    z,
    y: hgt(x, z) + 0.5,
    vx: 0,
    vy: 0,
    vz: 0,
    dir: 0,
    ground: false,
    coy: 0,
    buf: 0,
    hold: false,
    idle: 9,
    inw: false,
    floor: 0,
  });
  yaw = ok ? +d.yaw || 0 : 0;
  catHome();
  pour = 0;
  target = null;
  arms.forEach((a) => (a.ok = false));
  first = true;
  dirty = true;
  $('msg').hidden = true;
  hud();
  ush.hero.visible = true;
  if (lvl === 2)
    hint(
      done3 ? 'Ёлка сияет, гуляй сколько хочешь!' : 'Разбивай лёд снежками. Игрушек на ёлке: ' + toyN(),
      5,
    );
  else if (lvl)
    hint(
      done2 ? 'Лес светится, гуляй сколько хочешь!' : 'Лови светлячков и зажигай фонари. Горит: ' + litN(),
      5,
    );
  else if (!count()) hint('Сад засох! Иди по стрелке к цветку и нажми «Полить».', 7);
  else hint('С возвращением! Полито цветов: ' + count() + '.', 3);
}
function jump() {
  P.buf = 0.14;
  P.hold = true;
}
function near() {
  let b = null,
    m = 3.3;
  for (const f of flowers)
    if (!f.on && Math.abs(f.y - P.y) < 1.6) {
      const q = Math.hypot(f.x - P.x, f.z - P.z);
      if (q < m) {
        m = q;
        b = f;
      }
    }
  return b;
}
function water1() {
  if (lvl === 2) return throwBall();
  if (lvl) return light();
  if (pour > 0) return;
  const f = near();
  if (f && water <= 0) {
    hint('Вода кончилась! Стрелка ведёт к пруду.', 4);
    sfx.empty();
    return;
  }
  pour = 1.15;
  target = f;
  sfx.water();
  if (f) {
    water--;
    f.wait = 0.55;
    f.on = true;
    hud();
  }
}
function setLight() {
  const n = lvl === 1,
    w = lvl === 2;
  hemi.color.set(n ? 0xb4c4ff : w ? 0xf2f5ff : 0xffffff);
  hemi.groundColor.set(n ? 0x5a5f9a : w ? 0xa9bfec : 0xe2c79a);
  hemi.intensity = w ? 0.66 : 0.62;
  sun.color.set(n ? 0xb9c8ff : w ? 0xffe6d6 : 0xfff4e0);
  sun.intensity = n ? 0.42 : w ? 0.42 : 0.6;
  scene.fog.near = n ? 26 : 34;
  scene.fog.far = n ? 88 : 92;
  document.body.classList.toggle('night', n);
  $('name').textContent = ['Капелька в саду', 'Ночной лес', 'Снежная гора'][lvl];
  $('pour').textContent = ['Полить', 'Зажечь', 'Снежок'][lvl];
  $('water').hidden = w;
  $('water').innerHTML = (
    n
      ? '<svg viewBox="0 0 22 28"><circle cx="11" cy="15" r="7.5"/></svg>'
      : '<svg viewBox="0 0 22 28"><path d="M11 2C12 9 19 13 19 19a8 7.5 0 0 1-16 0C3 13 10 9 11 2z"/></svg>'
  ).repeat(5);
}
function goLevel(n) {
  lvl = n;
  beat = 0;
  setLight();
  const x = OX(),
    z = 9;
  Object.assign(P, {
    x,
    z,
    y: hgt(x, z) + 0.5,
    vx: 0,
    vy: 0,
    vz: 0,
    dir: 0,
    ground: false,
    coy: 0,
    buf: 0,
    hold: false,
    idle: 9,
    inw: false,
    floor: 0,
  });
  yaw = 0;
  catHome();
  pour = 0;
  target = null;
  dr.length = 0;
  arms.forEach((a) => (a.ok = false));
  first = true;
  dirty = dirty2 = true;
  $('msg').hidden = true;
  menu(false);
  hud();
  save();
  if (n === 2)
    hint(
      done3
        ? 'Ёлка сияет, гуляй сколько хочешь!'
        : 'Игрушки замёрзли! Подойди ко льду и кидай снежки: нужно три.',
      7,
    );
  else if (n)
    hint(
      done2
        ? 'Фонари горят, гуляй сколько хочешь!'
        : 'Фонари погасли! Поймай 3 светлячков и неси их к фонарю.',
      7,
    );
  else hint(done ? 'Сад цветёт, гуляй сколько хочешь!' : 'Поливай цветы, стрелка покажет дорогу.', 4);
}
