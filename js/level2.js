// Уровень 2: ночной лес. Светлячки, фонари, ёлки, сияние

// ---- Уровень 2: ночной лес. Стоит в том же мире, далеко в стороне (LX)
const nightG = new THREE.Group();
scene.add(nightG);
const NB = lin(0x4a6896),
  NL = lin(0x8fcf5a),
  NS = lin(0x7d8fc0);
const ground2 = new THREE.PlaneGeometry(128, 128, 112, 112).rotateX(-Math.PI / 2);
{
  const p = ground2.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + LX,
      z = p.getZ(i);
    p.setXYZ(i, x, hgt(x, z), z);
  }
  ground2.computeVertexNormals();
  ground2.computeBoundingSphere();
  ground2.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
}
put(nightG, ground2, gm).receiveShadow = true;
put(nightG, new THREE.CircleGeometry(200, 48).rotateX(-Math.PI / 2), basic(0x23407f), LX, -1.1, 0);
{
  const pts = [];
  for (let i = 0; i < 420; i++) {
    const h = (k) => {
        const v = Math.sin(i * k + k) * 43758.5453;
        return v - Math.floor(v);
      },
      a = h(12.9898) * 6.283,
      y = 0.04 + 0.94 * h(78.233),
      c = Math.sqrt(1 - y * y);
    pts.push(LX + Math.cos(a) * c * 170, y * 170, Math.sin(a) * c * 170);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const m = new THREE.Points(
    g,
    new THREE.PointsMaterial({ color: 0xfff3cf, size: 2.4, sizeAttenuation: false, fog: false }),
  );
  m.frustumCulled = false;
  nightG.add(m);
  const mo = new THREE.MeshBasicMaterial({ color: 0xfff2cc, fog: false }),
    cr = new THREE.MeshBasicMaterial({ color: 0xf0dcae, fog: false });
  put(nightG, new THREE.CircleGeometry(13, 40), mo, LX - 34, 54, -140);
  for (const [x, y, r] of [
    [-39, 58, 2.6],
    [-30, 50, 3.4],
    [-28, 60, 1.7],
  ])
    put(nightG, new THREE.CircleGeometry(r, 24), cr, LX + x, y, -139.5);
}
// каменные ступени к фонарю на скале
{
  const b = hgt(LX - 30, -10);
  for (const [x, z, r, h] of [
    [-22, -6, 1.8, 1.7],
    [-26, -6.5, 1.8, 3.3],
    [-30, -10, 2.9, 4.9],
  ]) {
    const X = LX + x,
      H2 = b + h;
    put(
      nightG,
      new THREE.CylinderGeometry(r, r + 0.35, h + 3, 9),
      mat(0x7a7fb0),
      X,
      H2 - (h + 3) / 2,
      z,
      true,
    );
    const t = put(
      nightG,
      new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.22, 9),
      mat(0xb9c4ea),
      X,
      H2 - 0.1,
      z,
    );
    t.receiveShadow = true;
    solids.push({ x: X, z, r, h: H2 });
    walls.push({ x: X, z, r, h: H2 });
  }
}
const LAMP = [
    [8, -7],
    [24, -26],
    [-30, -10],
    [17, 27],
    [-8, -37],
  ],
  NEED = 3;
const glowT = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, 'rgba(255,255,255,1)');
  f.addColorStop(0.25, 'rgba(255,240,170,.55)');
  f.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = f;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const halo = (p, s, o = 1) => {
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowT,
      color: 0xffcf5e,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: o,
      depthWrite: false,
      fog: false,
    }),
  );
  m.scale.setScalar(s);
  m.renderOrder = 2;
  p.add(m);
  return m;
};
const lamps = LAMP.map(([x, z], i) => {
  x += LX;
  const y = i === 2 ? hgt(LX - 30, -10) + 4.9 : hgt(x, z),
    o = new THREE.Group();
  o.position.set(x, y, z);
  nightG.add(o);
  const stem = mat(0x5b5f96);
  put(o, new THREE.CylinderGeometry(0.42, 0.6, 0.35, 10), stem, 0, 0.15, 0, true);
  const c = put(o, new THREE.CylinderGeometry(0.11, 0.17, 3, 10), stem, 0, 1.7, 0, true);
  put(c, new THREE.CylinderGeometry(0.15, 0.21, 3, 10, 1, true), line);
  const glass = put(
    o,
    sph(0.72, 0.78, 0.72),
    new THREE.MeshBasicMaterial({
      color: lin(0x8fa3d8),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
    0,
    3.75,
    0,
  );
  glass.renderOrder = 2;
  put(o, sph(0.78, 0.84, 0.78), line, 0, 3.75, 0);
  put(
    o,
    sph(0.71, 0.77, 0.71),
    new THREE.MeshBasicMaterial({ color: lin(0x3d4a80), side: THREE.BackSide }),
    0,
    3.75,
    0,
  );
  const cap = put(o, new THREE.ConeGeometry(0.72, 0.6, 10), mat(0xf08ab8), 0, 4.66, 0, true);
  put(cap, new THREE.ConeGeometry(0.8, 0.7, 10), line);
  ball(o, 0.1, 0.1, 0.1, 0xffd23f, 0, 5.02, 0, 0.03);
  const dots = [-1, 0, 1].map((s) =>
    put(o, sph(0.1, 0.1, 0.06), new THREE.MeshBasicMaterial({ color: lin(0x2c3566) }), s * 0.27, 0.36, 0.55),
  );
  const h = halo(o, 8, 0);
  h.position.y = 3.75;
  return { o, x, y, z, glass, h, dots, n: 0, arr: 0, lit: false, k: 0, i };
});
for (const l of lamps) walls.push({ x: l.x, z: l.z, r: 0.35, h: l.y + 5 });
// ёлки, кристаллы
const pines = [],
  nfree = (x, z, m) =>
    Math.hypot(x - LX, z) < 46 &&
    Math.hypot(x - LX, z - 8) > 6 &&
    Math.hypot(x - LX + 3.5, z - 3) > 4 &&
    !PONDS.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + m) &&
    !walls.some((w) => Math.hypot(w.x - x, w.z - z) < w.r + m) &&
    !shrooms.some((s) => Math.hypot(s.x - x, s.z - z) < m + 1);
for (let i = 0; i < 120 && pines.length < 26; i++) {
  const a = i * 2.4 + 0.7,
    r = 9 + 37 * Math.sqrt((i * 0.618 + 0.1) % 1),
    x = LX + Math.cos(a) * r,
    z = Math.sin(a) * r;
  if (!nfree(x, z, 2.7)) continue;
  const y = hgt(x, z),
    s = 0.9 + (i % 4) * 0.18,
    t = new THREE.Group();
  put(
    nightG,
    new THREE.CylinderGeometry(0.24 * s, 0.34 * s, 1.6 * s, 8),
    mat(0x6a5478),
    x,
    y + 0.7 * s,
    z,
    true,
  );
  t.position.set(x, y + 1.3 * s, z);
  t.scale.setScalar(s);
  nightG.add(t);
  [
    [1.75, 2, 0.9],
    [1.4, 1.8, 2],
    [0.95, 1.6, 3.1],
  ].forEach(([R, h, Y], k) => {
    const m = put(t, new THREE.ConeGeometry(R, h, 9), mat([0x3f8a86, 0x4a9c92, 0x58ae9e][k]), 0, Y, 0, true);
    put(m, new THREE.ConeGeometry(R + 0.1, h + 0.16, 9), line);
  });
  pines.push(t);
  walls.push({ x, z, r: 0.5, h: y + 6 });
}
const gems = [];
for (let i = 0, n = 0; i < 90 && n < 15; i++) {
  const a = i * 2.4 + 1.9,
    r = 7 + 38 * Math.sqrt((i * 0.618 + 0.55) % 1),
    x = LX + Math.cos(a) * r,
    z = Math.sin(a) * r;
  if (!nfree(x, z, 1.6)) continue;
  n++;
  const g = new THREE.Group(),
    c = [0xff9ad5, 0x8fe3ff, 0xc3a4ff][n % 3];
  g.position.set(x, hgt(x, z), z);
  nightG.add(g);
  for (const [X, Z, h, q] of [
    [0, 0, 0.9, 0],
    [0.32, 0.1, 0.55, -0.35],
    [-0.28, 0.12, 0.6, 0.35],
  ]) {
    const m = put(g, new THREE.OctahedronGeometry(1, 0).scale(0.2, h, 0.2), basic(c), X, h * 0.6, Z);
    m.rotation.z = q;
    put(m, new THREE.OctahedronGeometry(1, 0).scale(0.26, h + 0.1, 0.26), line);
  }
  const h = halo(g, 2.6, 0.32);
  h.position.y = 0.6;
  gems.push(h);
}
// светлячки
const flies = [];
for (let i = 0; i < 300 && flies.length < 18; i++) {
  const a = i * 2.4 + 0.2,
    r = 7 + 36 * Math.sqrt((i * 0.618 + 0.27) % 1),
    x = LX + Math.cos(a) * r,
    z = Math.sin(a) * r;
  if (!nfree(x, z, 1.9) || flies.some((f) => Math.hypot(f.hx - x, f.hz - z) < 6)) continue;
  const o = new THREE.Group();
  nightG.add(o);
  put(o, sph(0.1, 0.1, 0.13), new THREE.MeshBasicMaterial({ color: 0xfff0a0, fog: false }));
  halo(o, 1.5, 0.9);
  flies.push({ o, hx: x, hz: z, x, y: hgt(x, z) + 1.3, z, a: i, st: 0, t: 0, lamp: null });
}
const aurT = (() => {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 64;
  const g = c.getContext('2d'),
    f = g.createLinearGradient(0, 0, 0, 64);
  f.addColorStop(0, 'rgba(255,255,255,0)');
  f.addColorStop(0.7, 'rgba(255,255,255,1)');
  f.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = f;
  g.fillRect(0, 0, 4, 64);
  return new THREE.CanvasTexture(c);
})();
const AUR = [0x6dffb8, 0x7fc8ff, 0xd59bff].map((c, i) => {
  const g = new THREE.PlaneGeometry(190, 30, 60, 1),
    m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        map: aurT,
        color: c,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
      }),
    );
  m.position.set(LX, 38 + i * 13, -118 - i * 5);
  m.frustumCulled = false;
  nightG.add(m);
  return m;
});
const hglow = new THREE.PointLight(0xffdf80, 0, 11, 1.6);
scene.add(hglow);
let dirty2 = true,
  done2 = false,
  fin2 = 0;
const carried = () => flies.filter((f) => f.st === 1),
  litN = () => lamps.filter((l) => l.lit).length;
const glow2 = (x, z) => {
  let w = fin2 * 0.8;
  for (const l of lamps) if (l.k > 0) w = Math.max(w, l.k * sm(16, 3, Math.hypot(x - l.x, z - l.z)));
  return Math.min(1, w);
};
function paint2() {
  const p = ground2.attributes.position,
    c = ground2.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      w = glow2(x, z);
    tc.copy(NB)
      .lerp(NS, sm(0.5, -0.3, y) * 0.7)
      .lerp(NL, w);
    tc.multiplyScalar((0.93 + 0.09 * Math.sin(x * 1.7) * Math.sin(z * 1.9)) * (1 + w * 0.12));
    c.setXYZ(i, tc.r, tc.g, tc.b);
  }
  c.needsUpdate = true;
}
function nearLamp() {
  let b = null,
    m = 3.6;
  for (const l of lamps)
    if (!l.lit && Math.abs(l.y - P.y) < 1.8) {
      const q = Math.hypot(l.x - P.x, l.z - P.z);
      if (q < m) {
        m = q;
        b = l;
      }
    }
  return b;
}
function light() {
  if (pour > 0) return;
  const l = nearLamp(),
    c = carried();
  if (!l) {
    sfx.empty();
    if (litN() < lamps.length)
      hint(c.length ? 'Подойди поближе к фонарю.' : 'Поймай светлячков: просто добеги до них.', 3);
    return;
  }
  if (!c.length) {
    hint('Нужны светлячки! Стрелка ведёт к ближайшему.', 4);
    sfx.empty();
    return;
  }
  pour = 0.7;
  target = l;
  const k = Math.min(NEED - l.n, c.length);
  for (let i = 0; i < k; i++) {
    const f = c[i];
    f.st = 2;
    f.t = -i * 0.18;
    f.lamp = l;
    f.sx = f.x;
    f.sy = f.y;
    f.sz = f.z;
  }
  l.n += k;
  hud();
  if (l.n < NEED) hint('Этому фонарю нужно ещё светлячков: ' + (NEED - l.n), 4);
}
function nightStep(d) {
  if (lvl !== 1) return;
  for (const f of flies) {
    f.a += d;
    if (f.st === 0) {
      const x = f.hx + Math.sin(f.a * 0.7) * 1.5,
        z = f.hz + Math.cos(f.a * 0.53) * 1.5,
        y = Math.max(hgt(x, z), -1) + 1.35 + Math.sin(f.a * 1.9) * 0.45,
        k = Math.min(1, d * 3);
      f.x += (x - f.x) * k;
      f.z += (z - f.z) * k;
      f.y += (y - f.y) * k;
      if (
        carried().length < 5 &&
        Math.hypot(f.x - P.x, f.z - P.z) < 1.45 &&
        Math.abs(f.y - P.y - 1.1) < 1.7
      ) {
        f.st = 1;
        sv += 2;
        const n = carried().length;
        sfx.fish(n);
        rumble(80, 0.35);
        hud();
        if (n === NEED && !litN()) hint('Отлично! Теперь неси их к фонарю и нажми «Зажечь».', 5);
        else if (n === 5) hint('Больше не поместится! Неси светлячков к фонарю.', 3);
      }
    } else if (f.st === 1) {
      const i = carried().indexOf(f),
        Z = size1(),
        a = time * 1.7 + i * 1.26,
        h = (0.75 + 0.32 * i + 0.12 * Math.sin(time * 2 + i)) * st,
        r = (0.42 - 0.05 * i) * Z,
        x = P.x + Math.cos(a) * r + bx * 0.05,
        z = P.z + Math.sin(a) * r + bz * 0.05,
        y = P.y + (LEG + h) * Z,
        k = Math.min(1, d * 16);
      f.x += (x - f.x) * k;
      f.y += (y - f.y) * k;
      f.z += (z - f.z) * k;
    } else if (f.st === 2) {
      f.t += d * 1.6;
      const l = f.lamp,
        t = clamp(f.t, 0, 1);
      if (f.t < 0) {
        f.sx = f.x;
        f.sy = f.y;
        f.sz = f.z;
      }
      f.x = mix(f.sx, l.x, t);
      f.z = mix(f.sz, l.z, t);
      f.y = mix(f.sy, l.y + 3.75, t) + Math.sin(t * Math.PI) * 1.3;
      if (f.t >= 1) {
        f.st = 3;
        l.arr++;
        sfx.refill(l.arr);
        if (l.arr >= NEED && !l.lit) {
          l.lit = true;
          l.v = 0;
          sfx.lamp();
          rumble(280, 0.6);
          K.meow = Math.min(K.meow, 0.9);
          plop(l.x, l.y + 3.6, l.z, 14, 2);
          hud();
          save();
          if (litN() === lamps.length) {
            done2 = true;
            save();
            sfx.win();
            if (AC) quiet = AC.currentTime + 1.8;
            setTimeout(
              () =>
                say(
                  'Весь лес светится! Капелька, ты настоящая звёздочка! А на горе замёрзли ёлочные игрушки...',
                  2,
                ),
              1700,
            );
          } else hint('Фонарь горит! Осталось: ' + (lamps.length - litN()), 3.5);
        }
      }
    } else {
      const l = f.lamp;
      f.x = l.x + Math.cos(f.a * 1.6) * 0.33;
      f.z = l.z + Math.sin(f.a * 1.6) * 0.33;
      f.y = l.y + 3.75 + Math.sin(f.a * 2.3) * 0.3;
    }
  }
  for (const l of lamps)
    if (l.lit && l.k < 1) {
      l.k = Math.min(1, l.k + d * 1.1);
      dirty2 = true;
    }
  if (done2 && fin2 < 1) {
    fin2 = Math.min(1, fin2 + d * 0.35);
    dirty2 = true;
  }
}
function nightDraw() {
  nightG.visible = lvl === 1;
  hglow.intensity = lvl === 1 ? 0.25 + 0.28 * carried().length : 0;
  hglow.position.set(P.x, P.y + 1.5, P.z);
  if (lvl !== 1) return;
  if (dirty2) {
    dirty2 = false;
    paint2();
  }
  for (const f of flies) {
    f.o.position.set(f.x, f.y, f.z);
    f.o.children[1].material.opacity = 0.65 + 0.35 * Math.sin(f.a * 4.3);
    f.o.children[1].scale.setScalar(f.st === 1 ? 1.05 : 1.5);
  }
  for (const l of lamps) {
    const k = l.k,
      w = 1 + Math.sin(time * 2.3 + l.i) * 0.05 * k;
    l.glass.material.color.copy(lin(0x8fa3d8)).lerp(tc.setRGB(1, 0.86, 0.42), k);
    l.glass.material.opacity = 0.42 + 0.25 * k;
    l.h.material.opacity = k * 0.6;
    l.h.scale.setScalar((3 + 6 * k) * w);
    l.dots.forEach((m, i) => m.material.color.set(i < l.arr ? 0xffe27a : 0x2c3566));
    l.o.rotation.z = Math.sin(time * 1.2 + l.i) * 0.012;
  }
  pines.forEach((t) => (t.visible = cam.position.distanceTo(t.position) > 4.2));
  gems.forEach((g, i) => (g.material.opacity = 0.28 + 0.14 * Math.sin(time * 1.7 + i * 2)));
  AUR.forEach((m, i) => {
    m.material.opacity = fin2 * 0.42;
    m.visible = fin2 > 0;
    if (fin2 > 0) {
      const p = m.geometry.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j);
        p.setZ(j, Math.sin(x * 0.06 + time * 0.5 + i * 2) * 9);
      }
      p.needsUpdate = true;
    }
  });
}
