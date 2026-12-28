// Главный цикл: движение, правила и рисование кадра

function step(d) {
  time += d;
  P.buf -= d;
  P.coy -= d;
  gulp -= d;
  if (hintT > 0 && (hintT -= d) <= 0) $('hint').hidden = true;
  let mx = joy.x + pad.x + (keys.r || 0) - (keys.l || 0),
    my = joy.y + pad.y + (keys.u || 0) - (keys.d || 0);
  const l = Math.hypot(mx, my);
  if (l > 1) {
    mx /= l;
    my /= l;
  }
  const on = l > 0.12 && pour <= 0.35;
  if (!on) mx = my = 0;
  if (!drag && !pad.cam) yaw -= mx * 1.4 * d;
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    sp = P.inw ? 4.4 : 7,
    tx = (c * mx - s * my) * sp,
    tz = (-s * mx - c * my) * sp,
    k = Math.min(1, d * (P.ice ? 1.5 : P.ground ? 11 : 5)),
    ox = P.vx,
    oz = P.vz,
    oyv = P.vy;
  P.vx += (tx - P.vx) * k;
  P.vz += (tz - P.vz) * k;
  if (pour > 0) {
    pour -= d;
    if (target) P.dir += angle(Math.atan2(target.x - P.x, target.z - P.z) - P.dir) * Math.min(1, d * 12);
  } else if (on) {
    P.idle = 0;
    P.dir += angle(Math.atan2(P.vx, P.vz) - P.dir) * Math.min(1, d * 12);
  } else {
    P.idle += d;
    if (P.idle > 1.8) P.dir += angle(yaw - P.dir) * Math.min(1, d * 4);
  }
  if (P.buf > 0 && P.coy > 0) {
    P.vy = 10.4;
    P.buf = P.coy = 0;
    P.ground = false;
    sv += 4;
    sfx.jump();
  }
  if (P.vy > 5 && !P.hold && !P.boing) P.vy = 5;
  if (P.vy <= 0) P.boing = false;
  P.vy = Math.max(-22, P.vy - 25 * d);
  moversStep();
  const was = P.ground,
    oy = P.y;
  P.x += P.vx * d;
  P.z += P.vz * d;
  P.y += P.vy * d;
  for (const w of walls) {
    const dx = P.x - w.x,
      dz = P.z - w.z,
      q = Math.hypot(dx, dz) || 0.01,
      m = w.r + 0.5;
    if (q < m && P.y < w.h - 0.4 && oy < w.h - 0.02) {
      P.x = w.x + (dx / q) * m;
      P.z = w.z + (dz / q) * m;
    }
  }
  {
    const cx = OX(),
      r = Math.hypot(P.x - cx, P.z);
    if (r > 49) {
      P.x = cx + ((P.x - cx) * 49) / r;
      P.z *= 49 / r;
    }
  }
  let fl = hgt(P.x, P.z),
    pond = null;
  for (const p of PONDS)
    if (Math.hypot(P.x - p.x, P.z - p.z) < p.r + 0.4 && fl < p.y - 0.12) {
      pond = p;
      fl = Math.max(fl, p.y - 0.75);
    }
  for (const w of solids)
    if (Math.hypot(P.x - w.x, P.z - w.z) < w.r + 0.3 && oy >= w.h - 0.45) fl = Math.max(fl, w.h);
  P.floor = fl;
  P.ground = false;
  if (P.y <= fl || (was && P.vy <= 0 && P.y - fl < 0.4)) {
    if (!was && P.vy < -4) {
      sv -= clamp(-P.vy * 0.55, 0, 6);
      if (pond) {
        plop(P.x, pond.y, P.z, 14, 2.6);
        sfx.splash();
      } else sfx.land();
    }
    P.y = P.y < fl ? Math.min(fl, Math.max(P.y, oy + 0.12, fl - 0.5)) : fl;
    P.y = fl;
    P.vy = 0;
    P.ground = true;
    P.coy = 0.12;
  }
  if (pond && P.ground) {
    if (!P.inw) {
      plop(P.x, pond.y, P.z, 8, 1.8);
    }
    P.inw = true;
    if (!lvl && water < 5 && gulp <= 0) {
      water++;
      gulp = 0.3;
      sfx.refill(water);
      sv += 2.4;
      hud();
      if (water === 5) {
        hint('Полный запас воды!', 2.5);
        save();
      }
    }
  } else if (!pond) P.inw = false;
  for (const m of shrooms) {
    m.k += (0 - m.k) * Math.min(1, d * 4);
    const q = Math.hypot(P.x - m.x, P.z - m.z);
    if (q < 1.6 && P.vy <= 0 && P.y < m.y + 1.75 && P.y > m.y - 0.6) {
      if (oy > m.y + 1.2 || q < 1.45) {
        P.y = Math.max(P.y, m.y + 1.75);
        P.vy = 17;
        P.ground = false;
        P.coy = 0;
        P.boing = true;
        m.k = 1;
        sv += 7;
        rumble(120, 0.8);
        sfx.boing();
      }
    }
  }
  hogStep(d, oy);
  nightStep(d);
  snowStep(d);
  if (on && P.ground) {
    const v = Math.hypot(P.vx, P.vz),
      p0 = Math.floor(phase / Math.PI);
    phase += v * 2.15 * d;
    walked += v * d;
    if (Math.floor(phase / Math.PI) !== p0)
      P.inw ? (sfx.wade(), plop(P.x, P.floor + 0.7, P.z, 3, 1.1)) : sfx.step();
  }
  // желейное тело и глазки
  const ax = clamp((P.vx - ox) / d, -90, 90),
    az = clamp((P.vz - oz) / d, -90, 90),
    ay = clamp((P.vy - oyv) / d, -90, 90);
  bvx += (-bx * 70 - bvx * 3.6 - ax * 0.7 + Math.sin(time * 1.6) * 2) * d;
  bvz += (-bz * 70 - bvz * 3.6 - az * 0.7 + Math.cos(time * 1.3) * 1.4) * d;
  bx = clamp(bx + bvx * d, -0.9, 0.9);
  bz = clamp(bz + bvz * d, -0.9, 0.9);
  sv += (-(st - 1) * 170 - sv * 6 + (P.ground ? 0 : clamp(Math.abs(P.vy) * 1.2, 0, 18))) * d;
  st = clamp(st + sv * d, 0.62, 1.35);
  const sd = Math.sin(P.dir),
    cd = Math.cos(P.dir),
    lx = ax * cd - az * sd,
    lz = ax * sd + az * cd;
  eyes.forEach((e, i) => {
    const q = i * 2.3;
    e.vx += (-lx * 0.3 + Math.sin(time * 1.2 + q) * 1.3 - e.dx * 28 - e.vx * 2.6) * d;
    e.vy += (-ay * 0.16 + Math.sin(time * 1.7 + q) * 1.2 - e.dy * 28 - e.vy * 2.6) * d;
    e.dx = clamp(e.dx + e.vx * d, -0.22, 0.22);
    e.dy = clamp(e.dy + e.vy * d, -0.24, 0.24);
    e.qx += (-lx * 0.6 - e.px * 14 - e.qx * 3.4 + Math.sin(time * 0.8) * 3) * d;
    e.qy += (-ay * 0.25 - 5 - e.py * 14 - e.qy * 3.4) * d;
    e.px = clamp(e.px + e.qx * d, -0.75, 0.75);
    e.py = clamp(e.py + e.qy * d, -0.7, 0.7);
  });
  {
    const [a, b] = eyes,
      o = a.r + b.r + 0.04 - Math.hypot(b.x + b.dx - a.x - a.dx, b.y + b.dy - a.y - a.dy);
    if (o > 0) {
      a.dx -= o / 2;
      b.dx += o / 2;
    }
  }
  blink -= d;
  if (blink < -0.15) blink = 2 + Math.random() * 3;
  const want = pour > 0.2 ? 0.45 : !P.ground ? 1.7 : on ? 1 : 0.62 + Math.max(0, Math.sin(time * 0.8)) * 0.35;
  mo += (want - mo) * Math.min(1, d * 10);
  rope(d);
  catStep(d);
  // цветы
  if (!lvl && pour > 0.35 && pour < 1) {
    const h = 2.9 * SC,
      t = target,
      dx = t ? t.x - P.x : Math.sin(P.dir) * 2.5,
      dz = t ? t.z - P.z : Math.cos(P.dir) * 2.5;
    if (Math.random() < d * 60)
      drip(
        P.x + bx * SC,
        P.y + h,
        P.z + bz * SC,
        dx * 1.45 + (Math.random() - 0.5),
        4.4 + Math.random(),
        dz * 1.45 + (Math.random() - 0.5),
        0.06 + Math.random() * 0.05,
      );
  }
  for (const f of flowers) {
    if (f.wait > 0) {
      f.wait -= d;
      if (f.wait <= 0) {
        sfx.fish(count());
        rumble(260, 0.6);
        K.meow = Math.min(K.meow, 0.9);
        plop(f.x, f.y + 2.4, f.z, 12, 1.8);
        save();
        const n = count();
        if (n === flowers.length) win();
        else if (n === 1) hint('Ура, цветок ожил! Воду можно набрать в пруду.', 5);
        else if (water === 0) hint('Вода кончилась! Стрелка ведёт к пруду.', 4);
      }
      continue;
    }
    if (f.on && (f.k < 0.999 || Math.abs(f.v) > 0.002)) {
      f.v += ((1 - f.k) * 42 - f.v * 6.5) * d;
      f.k = clamp(f.k + f.v * d, 0, 1.25);
      dirty = true;
      if (Math.abs(1 - f.k) < 0.002 && Math.abs(f.v) < 0.01) {
        f.k = 1;
        f.v = 0;
      }
    }
  }
  if (done && finale < 1) {
    finale = Math.min(1, finale + d * 0.4);
    dirty = true;
  }
  for (const p of dr) {
    p.t -= d;
    p.vy -= 11 * d;
    p.x += p.vx * d;
    p.y += p.vy * d;
    p.z += p.vz * d;
  }
  while (dr.length && dr[0].t <= 0) dr.shift();
}
function win() {
  done = true;
  save();
  sfx.win();
  if (AC) quiet = AC.currentTime + 1.8;
  setTimeout(() => say('Весь сад расцвёл! А в ночном лесу погасли фонари...', 1), 1400);
}
const look = new THREE.Vector3();
let first = true,
  said = '';
function draw(d) {
  if (dirty) {
    dirty = false;
    paint();
  }
  const Z = size1(),
    v = Math.hypot(P.vx, P.vz),
    run = P.ground && v > 0.6,
    sd = Math.sin(P.dir),
    cd = Math.cos(P.dir),
    lx = bx * cd - bz * sd,
    lz = bx * sd + bz * cd,
    H = 3.06;
  hero.position.set(P.x, P.y, P.z);
  hero.rotation.y = P.dir;
  hero.scale.setScalar(Z);
  const bob = run ? Math.abs(Math.sin(phase)) * 0.13 : 0;
  bod.position.y = LEG + bob - (1 - Math.min(1, st)) * 0.35;
  const q = 1 / Math.sqrt(st);
  bod.scale.set(q, st, q);
  bod.rotation.z = run ? Math.sin(phase) * 0.06 : 0;
  for (const { g, b } of def) {
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const y = b[i + 1],
        h = y / H,
        w = 1 + 0.018 * Math.sin(y * 5 - time * 5);
      p[i] = b[i] * w + lx * h * h;
      p[i + 1] = y;
      p[i + 2] = b[i + 2] * w + lz * h * h;
    }
    g.attributes.position.needsUpdate = true;
  }
  for (const s of stuck) {
    const h = s.y / H;
    s.m.position.set(s.x + lx * h * h, s.y, s.z + lz * h * h);
  }
  eyes.forEach((e) => {
    const y = e.y + e.dy,
      h = y / H;
    e.e.position.set(e.x + e.dx + lx * h * h, y, e.z * (1 - Math.abs(e.dy) * 0.3) + lz * h * h);
    e.pu.rotation.set(-e.py * 0.75, e.px * 0.8, 0);
    e.lid.visible = blink < 0;
  });
  mou.scale.set(1.05 - mo * 0.12, mo, 1);
  {
    const ex = cam.position.x - P.x,
      ez = cam.position.z - P.z,
      f = (sd * ex + cd * ez) / (Math.hypot(ex, ez) || 1);
    mou.visible = f > -0.25;
    const k = sm(-0.8, -0.4, f);
    eyes.forEach((e) => {
      e.e.visible = k > 0.02;
      e.e.scale.setScalar(Math.max(0.02, k));
    });
  }
  for (const b of bubs) {
    b.y += d * 0.35;
    if (b.y > 2.1) b.y = 0.25;
    const r = rAt(b.y) * 0.62,
      h = b.y / H;
    b.m.position.set(Math.cos(b.a + b.y * 2) * r + lx * h * h, b.y, Math.sin(b.a + b.y * 2) * r + lz * h * h);
  }
  for (const l of legs) {
    const f = phase + (l.s > 0 ? Math.PI : 0),
      z = run ? Math.sin(f) * 0.42 : P.ground ? 0 : l.s * 0.22 - 0.08,
      y = run ? Math.max(0, Math.cos(f)) * 0.26 : P.ground ? 0 : -0.05;
    l.b.set(l.s * 0.36, y, z);
    l.a.set(l.s * 0.3, LEG + 0.07 + bob, 0);
    l.f.position.copy(l.b);
    l.f.rotation.x = run ? -Math.sin(f) * 0.35 : P.ground ? 0 : 0.45;
    span(l.c, l.a, v2.copy(l.b).setY(y + 0.12));
  }
  for (const a of arms) {
    for (let i = 1; i < SEG; i++) span(a.c[i - 1], a.p[i - 1].q, a.p[i].q);
    const e = a.p[SEG - 1].q;
    v2.copy(a.p[SEG - 3].q)
      .sub(e)
      .normalize();
    a.hand.position.copy(e);
    a.hand.quaternion.setFromUnitVectors(UP, v2);
    a.hand.rotateY(P.dir);
  }
  blob.position.set(P.x, P.floor + 0.05, P.z);
  blob.scale.setScalar(Math.max(0.4, 1 - (P.y - P.floor) * 0.12));
  blob.visible = !P.inw;
  for (const f of flowers) {
    const k = f.k,
      o = Math.min(1, k);
    f.stem.color.copy(D1).lerp(D2, o);
    f.pet.color.copy(D3).lerp(f.col, o);
    f.o.rotation.y =
      f.face + angle(Math.atan2(cam.position.x - f.x, cam.position.z - f.z) - f.face) * o * 0.85;
    const sw = Math.sin(time * 1.6 + f.x) * 0.03 * o;
    f.j.forEach((j, i) => {
      j.rotation.x = (i ? 0.62 : 0.1) * (1 - k) + sw;
      j.rotation.z = sw * 0.7;
    });
    f.head.rotation.x = 0.5 * (1 - k) - 0.05;
    f.head.scale.setScalar(0.55 + 0.5 * k);
    f.petals.forEach((p, i) => {
      p.rotation.x = -0.9 * (1 - k);
      p.scale.y = 0.75 + 0.25 * k;
    });
    f.lf.forEach(([l, s]) => (l.rotation.z = s * (-0.75 + 1.15 * k)));
    f.fc.visible = k > 0.6;
    f.b.visible = k > 0.9;
    if (f.b.visible) {
      const a = time * 0.9 + f.x;
      f.b.position.set(
        f.x + Math.cos(a) * 1.5,
        f.y + 3 + Math.sin(time * 2.1 + f.z) * 0.4,
        f.z + Math.sin(a) * 1.5,
      );
      f.b.rotation.y = -a;
      f.bw.forEach(
        (w, i) => (w.rotation.z = (i ? 1 : -1) * (calm ? 0.5 : 0.25 + Math.abs(Math.sin(time * 13)) * 0.95)),
      );
    }
  }
  for (const t of trees) {
    t.m.color.copy(lin(0xd99a4a)).lerp(lin(0x57b862), t.w);
    const s = t.s * (0.66 + 0.4 * t.w);
    t.top.scale.setScalar(s);
    t.top.visible = cam.position.distanceTo(t.top.position) > 3.8;
  }
  for (const m of shrooms) {
    m.o.scale.set(1 + m.k * 0.18, 1 - m.k * 0.45 * Math.cos((1 - m.k) * 14), 1 + m.k * 0.18);
  }
  for (const { r, p, o } of rings) {
    const k = (time * 0.22 + o) % 1;
    r.scale.setScalar(0.4 + k * (p.r - 0.6));
    r.material.opacity = 0.55 * (1 - k);
  }
  clouds.forEach(
    (c, i) => (c.position.x += calm ? 0 : d * (0.4 + (i % 3) * 0.2) * (c.position.x > 95 ? -480 : 1)),
  );
  const pr = done ? 1 : (count() / flowers.length) * 0.9;
  if (lvl === 2) scene.background.set(0xc4d6fb).lerp(tc.set(0x2b3580), fin3);
  else if (lvl) scene.background.set(0x18224f).lerp(tc.set(0x2f4694), litN() / lamps.length);
  else scene.background.set(0xffe2ae).lerp(tc.set(0x9adcff), pr);
  scene.fog.color.copy(scene.background);
  bow.visible = finale > 0;
  bow.children.forEach((m) => (m.material.opacity = finale * 0.75));
  const m4 = (draw.m ||= new THREE.Matrix4());
  for (let i = 0; i < DN; i++) {
    const p = dr[i];
    if (p) m4.makeScale(p.r, p.r * 1.25, p.r).setPosition(p.x, p.y, p.z);
    else m4.makeScale(0, 0, 0);
    spray.setMatrixAt(i, m4);
  }
  spray.instanceMatrix.needsUpdate = true;
  // Ушастик
  const ux = OX() - 3.5,
    ud = Math.hypot(P.x - ux, P.z - 3),
    u = ush,
    fd = [done, done2, done3][lvl],
    hp = fd || ud < 5;
  u.hero.position.x = ux;
  u.hero.rotation.y +=
    angle((ud < 12 ? Math.atan2(P.x - ux, P.z - 3) : 0.6) - u.hero.rotation.y) * Math.min(1, d * 4);
  u.hero.position.y = hgt(ux, 3) + 0.05 + (fd && !calm ? Math.abs(Math.sin(time * 6)) * 0.6 : 0);
  u.body.position.y = Math.sin(time * 3) * 0.03;
  u.arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (hp ? 1.6 + Math.sin(time * 10) * 0.25 : 0.05)));
  u.ears.forEach((e, i) => (e.rotation.z = (i ? -1 : 1) * Math.sin(time * 2.5) * 0.05));
  u.tail.rotation.y = Math.sin(time * 5) * 0.35;
  u.eyes.forEach((e) => (e.scale.y = time % 3.7 > 3.55 ? 0.12 : 1));
  catDraw();
  hogDraw();
  nightDraw();
  snowDraw();
  // камера
  const dist = cam.aspect < 0.8 ? 9.2 : 8,
    k = first ? 1 : 1 - Math.exp(-d * 8);
  first = false;
  look.x += (P.x - look.x) * k;
  look.z += (P.z - look.z) * k;
  look.y += (P.y + 1.5 - look.y) * (k < 1 ? 1 - Math.exp(-d * 5) : 1);
  cam.position.set(
    look.x + Math.sin(yaw) * Math.cos(pitch) * dist,
    look.y + Math.sin(pitch) * dist,
    look.z + Math.cos(yaw) * Math.cos(pitch) * dist,
  );
  cam.position.y = Math.max(cam.position.y, hgt(cam.position.x, cam.position.z) + 0.7);
  cam.lookAt(look);
  sun.position.set(P.x - 14, P.y + 28, P.z + 12);
  sun.target.position.set(P.x, P.y, P.z);
  let b = null,
    bd = 1e9;
  const fr2 = flies.filter((f) => !f.st),
    L =
      lvl === 2
        ? ices.filter((b) => !b.broken)
        : lvl
          ? done2
            ? []
            : carried().length >= NEED || !fr2.length
              ? lamps.filter((l) => l.n < NEED)
              : fr2
          : water > 0
            ? flowers.filter((f) => !f.on)
            : done
              ? []
              : PONDS.slice(0, 3);
  for (const f of L) {
    const q = Math.hypot(f.x - P.x, f.z - P.z);
    if (q < bd) {
      bd = q;
      b = f;
    }
  }
  $('arrow').style.display = b && ![done, done2, done3][lvl] ? '' : 'none';
  if (b) {
    const dx = b.x - P.x,
      dz = b.z - P.z,
      s = Math.sin(yaw),
      c = Math.cos(yaw);
    $('arrow').style.transform = `rotate(${Math.atan2(c * dx - s * dz, -s * dx - c * dz)}rad)`;
  }
  $('pour').classList.toggle(
    'hot',
    lvl === 2 ? !!nearIce() : lvl ? !!nearLamp() && carried().length > 0 : !!near() && water > 0,
  );
  const t =
    ud < 6.5
      ? lvl === 2
        ? done3
          ? 'Какая красота! С праздником!'
          : toyN() > 6
            ? 'Ещё чуть-чуть! К высоким скалам поднимают вихрь и льдины.'
            : 'Брр! Ёлочные игрушки замёрзли во льду. Разбей лёд снежками!'
        : lvl
          ? done2
            ? 'Как светло! Теперь ночью совсем не страшно.'
            : carried().length >= NEED
              ? 'Ух ты, ты светишься! Неси их к фонарю.'
              : 'Темно... Светлячки могут зажечь фонари. Каждому нужно по три.'
          : done
            ? 'Сад снова живой! Ты лучшая капля на свете!'
            : water === 0
              ? 'Ты совсем похудела! Набери воды в пруду.'
              : count() === 0
                ? 'Привет! Я Ушастик. Какой котик! Сад засох, польёте цветы?'
                : count() > 9
                  ? 'Почти всё! Один цветок растёт на высоком пне: допрыгни с гриба.'
                  : 'Как красиво! На красных грибах можно высоко прыгать.'
      : '';
  if (t !== said) {
    said = t;
    $('say').textContent = t;
    $('say').hidden = !t;
  }
  if (t) {
    v1.set(ux, hgt(ux, 3) + 3.3, 3).project(cam);
    const e = $('say'),
      W = innerWidth,
      w = e.offsetWidth,
      h = e.offsetHeight;
    if (v1.z > 1) e.style.visibility = 'hidden';
    else {
      e.style.visibility = '';
      e.style.transform = `translate(${clamp(((v1.x + 1) / 2) * W - w / 2, 8, W - w - 8)}px,${clamp(((1 - v1.y) / 2) * innerHeight - h, $('hint').hidden ? 92 : 170, innerHeight * 0.6)}px)`;
    }
  }
  ren.render(scene, cam);
}
function size() {
  const w = innerWidth,
    h = innerHeight;
  ren.setSize(w, h, false);
  cam.aspect = w / h;
  cam.fov = w < h ? 62 : 55;
  cam.updateProjectionMatrix();
}
addEventListener('resize', size);
size();
let last = 0,
  acc = 0,
  slow = 0,
  fr = 0,
  pr = Math.min(2, devicePixelRatio || 1);
function frame(n) {
  const dt = n - last,
    d = Math.min(0.1, dt / 1000);
  last = n;
  padPoll(d);
  if (!paused) {
    acc += d;
    while (acc > 1 / 120) {
      step(1 / 120);
      acc -= 1 / 120;
    }
    draw(d);
    if (dt < 400) {
      slow += dt;
      if (++fr === 40) {
        if (slow / 40 > 28 && pr > 0.8) {
          pr = Math.max(0.8, pr * 0.8);
          ren.setPixelRatio(pr);
          size();
        }
        slow = fr = 0;
      }
    }
  }
  requestAnimationFrame(frame);
}
function start(d) {
  let s = d?.on ? d : null;
  if (!s)
    try {
      s = JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch (e) {}
  reset(s || {});
  requestAnimationFrame((n) => {
    last = n;
    frame(n);
  });
}
window.claude?.hot?.snapshot?.(state);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
