// Котик: как он выглядит, ходит, летает и сидит

// ---- Котик: по двум рисункам. Смотрит в +z; -x это его правая сторона
const FUR = 0xfdfaf6,
  COAL = 0x34323d,
  CS = 0.19,
  WS = 2.1,
  cat = new THREE.Group(),
  cb = new THREE.Group();
scene.add(cat);
cat.scale.setScalar(CS);
cat.add(cb);
function cutout(p, pts, col, depth, z, sx = 1) {
  const s = new THREE.Shape();
  pts.forEach((q, i) => (i ? s.lineTo(q[0] * sx, q[1]) : s.moveTo(q[0] * sx, q[1])));
  return put(p, new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), col, 0, 0, z, true);
}
// плоская деталь с контуром: тёмная подложка чуть шире, цветная чуть толще
function patch(p, pts, col, t, sx = 1, g = 0.045) {
  const v = pts.map((q) => new THREE.Vector2(...q)),
    n = v.length,
    ccw = THREE.ShapeUtils.area(v) > 0 ? 1 : -1;
  const big = v.map((q, i) => {
    const a = v[(i - 1 + n) % n],
      b = v[(i + 1) % n],
      e = q.clone().sub(a).normalize(),
      f = b.clone().sub(q).normalize(),
      k = new THREE.Vector2((e.y + f.y) * ccw, -(e.x + f.x) * ccw),
      l = k.length() || 1;
    return [q.x + (k.x / l) * g * Math.min(1.9, 2 / l), q.y + (k.y / l) * g * Math.min(1.9, 2 / l)];
  });
  cutout(p, big, flat, t * 0.6, -t * 0.3, sx);
  return cutout(p, pts, mat(col), t, -t / 2, sx);
}
const spl = (a, n = 5, closed = false) =>
  new THREE.CatmullRomCurve3(
    a.map((q) => new THREE.Vector3(q[0], q[1], 0)),
    closed,
    'centripetal',
  )
    .getPoints(a.length * n)
    .map((q) => [q.x, q.y]);
const post = (p, r1, r2, h, c, x, y, z) => {
  const m = put(p, new THREE.CylinderGeometry(r1, r2, h, 14), mat(c), x, y, z, true);
  put(m, new THREE.CylinderGeometry(r1 + 0.045, r2 + 0.045, h, 14, 1, true), line);
  return m;
};
ball(cb, 0.47, 0.46, 0.62, FUR, 0, 1.38, 0.34, 0.045);
ball(cb, 0.46, 0.47, 0.62, FUR, 0, 1.38, -0.36, 0.045);
const clegs = [
  [-0.25, 0.6, COAL],
  [0.25, 0.6, FUR],
  [-0.25, -0.62, FUR],
  [0.25, -0.62, FUR],
].map(([x, z, c]) => {
  const l = new THREE.Group();
  l.position.set(x, 1.25, z);
  cb.add(l);
  post(l, 0.19, 0.165, 1, c, 0, -0.5, 0);
  ball(l, 0.2, 0.17, 0.25, c, 0, -1.08, 0.05, 0.045);
  for (const s of [-1, 1])
    put(l, sph(0.017, 0.085, 0.03), c === COAL ? mat(0x6b6878) : flat, s * 0.065, -1.06, 0.285);
  return l;
});
const neck = post(cb, 0.24, 0.33, 0.85, FUR, 0, 1.86, 0.72);
neck.rotation.x = 0.22;
ball(cb, 0.2, 0.32, 0.16, COAL, 0, 1.98, 0.55, 0.03);
const collar = post(cb, 0.275, 0.285, 0.17, 0x4b4a78, 0, 2.0, 0.76);
collar.rotation.x = 0.22;
ball(cb, 0.115, 0.13, 0.07, 0xffcf4a, 0, 1.8, 1.06, 0.03);
put(cb, sph(0.045, 0.055, 0.03), basic(0x58bff5), 0, 1.8, 1.125);
// голова: широкие щёки, узкий подбородок
const ch = new THREE.Group();
ch.position.set(0, 2.62, 0.86);
cb.add(ch);
const skull = (o) => {
  const g = sph(0.72 + o, 0.6 + o, 0.54 + o),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < 0) {
      const k = 1 - 0.42 * Math.pow(-y / (0.6 + o), 1.6);
      p.setX(i, p.getX(i) * k);
    }
  }
  g.computeVertexNormals();
  return g;
};
put(ch, skull(0), mat(FUR), 0, 0, 0, true);
put(ch, skull(0.045), line);
const EAR = spl(
  [
    [-0.13, 0.52],
    [-0.36, 0.74],
    [-0.55, 1.13],
    [-0.7, 1.86],
  ],
  5,
).concat(
  spl(
    [
      [-0.7, 1.86],
      [-0.76, 1.1],
      [-0.68, 0.5],
      [-0.6, 0.12],
    ],
    5,
  ).slice(1),
  [[-0.3, 0.2]],
);
const INN = spl(
  [
    [-0.32, 0.62],
    [-0.5, 0.92],
    [-0.665, 1.5],
  ],
  4,
).concat(
  spl(
    [
      [-0.665, 1.5],
      [-0.68, 1],
      [-0.62, 0.5],
    ],
    4,
  ).slice(1),
);
const cears = [1, -1].map((k) => {
  const e = new THREE.Group();
  e.position.set(0, 0, -0.04);
  ch.add(e);
  patch(e, EAR, k > 0 ? FUR : COAL, 0.17, k);
  cutout(e, INN, mat(k > 0 ? 0xffc2cf : 0x57546a), 0.02, 0.085, k);
  return e;
});
{
  const m = put(ch, skull(0.012), mat(COAL));
  m.geometry.dispose();
  const g = skull(0.012),
    p = g.attributes.position,
    ix = [],
    a = g.index.array;
  for (let i = 0; i < a.length; i += 3) {
    let x = 0,
      y = 0;
    for (let j = 0; j < 3; j++) {
      x += p.getX(a[i + j]) / 3;
      y += p.getY(a[i + j]) / 3;
    }
    if (x > 0.2 && y > 0.2 + 0.12 * Math.sin(x * 14)) ix.push(a[i], a[i + 1], a[i + 2]);
  }
  g.setIndex(ix);
  m.geometry = g;
} // тёмное пятно у чёрного уха
const zf = (x, y) => 0.54 * Math.sqrt(Math.max(0.03, 1 - (x / 0.72) ** 2 - (y / 0.6) ** 2));
const onf = (x, y, l = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, zf(x, y) + l);
  g.rotation.set(-y * 0.75, x * 1.05, 0);
  ch.add(g);
  return g;
};
const ceyes = [-1, 1].map((s) => {
  const e = onf(s * 0.315, 0.02);
  const alm = (k) => {
    const a = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      a.push([
        s * (-0.17 + 0.41 * t) * k,
        (0.165 * Math.sin(Math.PI * Math.pow(t, 0.8)) - 0.01 + 0.03 * t) * k,
      ]);
    }
    for (let i = 11; i > 0; i--) {
      const t = i / 12;
      a.push([
        s * (-0.17 + 0.41 * t) * k,
        (-0.125 * Math.sin(Math.PI * Math.pow(t, 0.8)) - 0.01 + 0.03 * t) * k,
      ]);
    }
    return a;
  };
  cutout(e, alm(1.2), flat, 0.02, -0.03);
  cutout(e, alm(1), basic(WHITE), 0.02, -0.012);
  const p = new THREE.Group();
  p.position.set(s * 0.02, 0.015, 0.012);
  e.add(p);
  put(p, sph(0.108, 0.138, 0.014), basic(0x2a2733));
  put(p, sph(0.07, 0.095, 0.016), basic(0x5b86d6), 0, -0.008, 0.004);
  put(p, sph(0.042, 0.066, 0.016), basic(0x17151f), 0, 0, 0.009);
  put(p, sph(0.032, 0.038, 0.014), basic(WHITE), -0.035, 0.058, 0.016);
  put(p, sph(0.016, 0.018, 0.012), basic(WHITE), 0.035, -0.05, 0.016);
  const b = onf(s * 0.19, 0.29, 0.004);
  put(b, sph(0.075, 0.017, 0.02), flat).rotation.z = -s * 0.5; // грустные бровки
  const c = onf(s * 0.42, -0.235, 0.002);
  put(c, sph(0.105, 0.075, 0.012), basic(0xffa9b8));
  e.userData.p = p;
  return e;
});
{
  const m = onf(0, -0.27, 0.012);
  for (const s of [-1, 1]) put(m, sph(0.016, 0.062, 0.014), flat, s * 0.032, 0, 0).rotation.z = s * 0.5;
}
// пушистые щёки: верх белый, низ чёрный
const TU = [
    [0, 0.2],
    [0.25, 0.17],
    [0.5, 0.5],
    [0.5, 0.27],
    [0.74, 0.36],
    [0.6, 0.12],
    [0.68, -0.02],
    [0.4, -0.06],
    [0, -0.1],
  ],
  TD = [
    [0, -0.02],
    [0.3, -0.08],
    [0.6, 0.0],
    [0.48, -0.13],
    [0.66, -0.26],
    [0.4, -0.24],
    [0.36, -0.38],
    [0.12, -0.26],
    [-0.05, -0.2],
  ];
const tufts = [-1, 1].map((s) => {
  const g = new THREE.Group();
  g.position.set(s * 0.55, -0.03, -0.08);
  g.rotation.y = s * 0.35;
  ch.add(g);
  patch(g, TU, FUR, 0.13, s, 0.035);
  const d = new THREE.Group();
  d.position.set(-s * 0.06, -0.1, -0.05);
  g.add(d);
  patch(d, TD, COAL, 0.11, s, 0.035);
  return g;
});
// корона с тремя камушками
{
  const c = new THREE.Group();
  c.position.set(-0.12, 0.6, 0.02);
  c.rotation.z = 0.1;
  ch.add(c);
  const G = mat(0xffd23f);
  const r = put(
    c,
    new THREE.CylinderGeometry(0.25, 0.22, 0.2, 20, 1, true),
    new THREE.MeshToonMaterial({ color: lin(0xffd23f), gradientMap: ramp, side: THREE.DoubleSide }),
    0,
    0.08,
    0,
    true,
  );
  put(r, new THREE.CylinderGeometry(0.285, 0.255, 0.24, 20, 1, true), line);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      m = put(
        c,
        new THREE.ConeGeometry(0.115, 0.27, 4),
        G,
        Math.sin(a) * 0.235,
        0.27,
        Math.cos(a) * 0.235,
        true,
      );
    put(m, new THREE.ConeGeometry(0.155, 0.35, 4), line, 0, 0.01, 0);
  }
  [
    [-0.6, 0xff5b78],
    [0, 0x58bff5],
    [0.6, 0xff5b78],
  ].forEach(([a, k]) =>
    put(c, sph(0.045, 0.06, 0.03), basic(k), Math.sin(a) * 0.245, 0.08, Math.cos(a) * 0.245),
  );
}
// крылышки с сердечком
const WG = spl(
    [
      [-0.14, -0.12],
      [-0.12, 0.42],
      [0.22, 0.78],
      [0.42, 0.6],
      [0.66, 0.86],
      [1.06, 0.98],
      [1.0, 0.5],
      [0.62, 0.04],
      [0.24, -0.2],
    ],
    5,
    true,
  ),
  HT = [];
for (let i = 0; i < 26; i++) {
  const t = (i / 26) * Math.PI * 2;
  HT.push([
    0.016 * 16 * Math.sin(t) ** 3 * 0.72 + 0.45,
    0.0125 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + 0.4,
  ]);
}
const wings = [-1, 1].map((s) => {
  const w = new THREE.Group();
  w.position.set(s * 0.36, 1.66, 0.3);
  w.scale.set(1, WS, WS);
  cb.add(w);
  const f = new THREE.Group();
  f.rotation.y = Math.PI / 2;
  w.add(f);
  patch(f, WG, 0xe3f1ff, 0.09);
  for (const z of [-0.062, 0.048]) cutout(f, HT, basic(0xff8fb0), 0.014, z);
  patch(
    f,
    spl(
      [
        [-0.17, -0.12],
        [-0.15, 0.42],
        [0.12, 0.72],
        [0.02, 0.4],
        [-0.02, -0.1],
      ],
      4,
      true,
    ),
    COAL,
    0.12,
    1,
    0.02,
  );
  return { w, s };
});
// хвост из мягких звеньев: светлый у основания, дальше чёрный
const tl = [];
{
  let p = cb;
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group();
    g.position.set(0, i ? 0.25 : 1.55, i ? 0 : -0.86);
    p.add(g);
    const r = 0.15 + 0.1 * Math.sin(Math.min(1, i / 5) * Math.PI * 0.5);
    ball(g, r, 0.36, r, i < 2 ? FUR : COAL, 0, 0.12, 0, 0.045);
    tl.push(g);
    p = g;
  }
}
const K = {
  x: 0,
  z: 0,
  y: 0,
  vx: 0,
  vz: 0,
  vy: 0,
  dir: 0,
  ph: 0,
  fly: 0,
  sit: 0,
  ground: true,
  hop: 0,
  still: 0,
  side: 1,
  mx: 0,
  mz: -1,
  meow: 6,
  look: 0,
  bl: 2,
};
function catHome() {
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  K.mx = -s;
  K.mz = -c;
  K.side = 1;
  K.x = P.x + c * 1.6 - s * 0.3;
  K.z = P.z - s * 1.6 - c * 0.3;
  K.y = hgt(K.x, K.z);
  K.vx = K.vz = K.vy = 0;
  K.dir = yaw + Math.PI;
  K.fly = K.sit = K.still = 0;
  K.ground = true;
}
function catStep(d) {
  const v = Math.hypot(P.vx, P.vz);
  if (v > 1) {
    K.mx += (P.vx / v - K.mx) * Math.min(1, d * 3);
    K.mz += (P.vz / v - K.mz) * Math.min(1, d * 3);
  }
  const l = Math.hypot(K.mx, K.mz) || 1,
    fx = K.mx / l,
    fz = K.mz / l;
  if ((-fz * Math.sin(yaw) + fx * Math.cos(yaw)) * K.side > 0.4) K.side *= -1; // не заслоняем Капельку от камеры
  let tx = P.x - fz * 1.3 * K.side + fx * 0.3,
    tz = P.z + fx * 1.3 * K.side + fz * 0.3; // место сбоку от Капельки
  const away = Math.hypot(P.x - K.x, P.z - K.z);
  if (K.fly < 0.01)
    for (const p of PONDS) {
      const dx = tx - p.x,
        dz = tz - p.z,
        q = Math.hypot(dx, dz) || 0.01,
        m = p.r + 0.9;
      if (q < m) {
        const a = Math.hypot(K.x - p.x, K.z - p.z) || 0.01;
        tx = p.x + ((K.x - p.x) / a) * m;
        tz = p.z + ((K.z - p.z) / a) * m;
      }
    } // котик не любит мочить лапы
  const dx = tx - K.x,
    dz = tz - K.z,
    q = Math.hypot(dx, dz),
    high = P.floor - K.y > 1.3 || P.y - K.y > 3;
  if (high || away > 7.5) K.fly = Math.max(K.fly, 0.6);
  const want = q > (K.still > 0.3 ? 0.75 : 0.12) ? Math.min(K.fly > 0 ? 11 : 8.6, q * 3.6) : 0,
    k = Math.min(1, d * 8);
  K.vx += ((dx / (q || 1)) * want - K.vx) * k;
  K.vz += ((dz / (q || 1)) * want - K.vz) * k;
  K.x += K.vx * d;
  K.z += K.vz * d;
  {
    const ex = K.x - P.x,
      ez = K.z - P.z,
      e = Math.hypot(ex, ez) || 0.01;
    if (e < 1.05 && Math.abs(K.y - P.y) < 1.6) {
      K.x += (ex / e) * (1.05 - e) * Math.min(1, d * 14);
      K.z += (ez / e) * (1.05 - e) * Math.min(1, d * 14);
    }
  }
  let g = hgt(K.x, K.z);
  for (const w of solids)
    if (Math.hypot(K.x - w.x, K.z - w.z) < w.r + 0.2 && K.y >= w.h - 0.45) g = Math.max(g, w.h);
  for (const p of PONDS) if (Math.hypot(K.x - p.x, K.z - p.z) < p.r) g = Math.max(g, p.y + 0.35);
  let blocked = false;
  for (const w of walls) {
    const ex = K.x - w.x,
      ez = K.z - w.z,
      e = Math.hypot(ex, ez) || 0.01,
      m = w.r + 0.6;
    if (e < m && K.y < w.h - 0.4) {
      blocked = true;
      if (K.fly <= 0 || w.h - K.y > 9) {
        K.x = w.x + (ex / e) * m;
        K.z = w.z + (ez / e) * m;
        const n = (K.vx * ex + K.vz * ez) / e;
        K.vx -= (ez / e) * Math.sign(n || 1) * d * 9;
        K.vz += (ex / e) * Math.sign(n || 1) * d * 9;
      }
    }
  }
  const over = PONDS.some((p) => Math.hypot(K.x - p.x, K.z - p.z) < p.r + 0.3);
  if (K.fly > 0) {
    const ty = Math.max(g + 1, P.floor + 1.1, blocked ? K.y + 0.6 : -99);
    K.vy += ((ty - K.y) * 30 - K.vy * 8) * d;
    K.y += K.vy * d;
    if (q < 1.4 && !high && !blocked && !over && K.y >= P.floor - 0.2) K.fly -= d;
    if (K.fly <= 0) {
      K.fly = 0;
      K.vy = 0;
    }
    K.ground = false;
  } else {
    if (over) {
      K.fly = 0.3;
    }
    K.vy -= 22 * d;
    K.y += K.vy * d;
    if (K.y <= g || (K.ground && K.vy <= 0 && K.y - g < 0.4)) {
      K.y = g;
      K.vy = 0;
      K.ground = true;
    } else K.ground = false;
  }
  if (P.vy > 8 && !P.ground && !K.hop && K.fly <= 0) {
    K.hop = 0.16;
  }
  if (K.hop > 0) {
    K.hop -= d;
    if (K.hop <= 0) {
      K.hop = -1;
      if (K.ground && !high) {
        K.vy = 7;
        K.ground = false;
      }
    }
  }
  if (K.hop < 0 && P.ground) K.hop = 0;
  const sp = Math.hypot(K.vx, K.vz);
  if (sp > 0.6) {
    K.still = 0;
    K.dir += angle(Math.atan2(K.vx, K.vz) - K.dir) * Math.min(1, d * 9);
    K.ph += sp * 3.7 * d;
  } else {
    K.still += d;
    if (K.still > 1.2) K.dir += angle(yaw + 0.25 - K.dir) * Math.min(1, d * 3);
  }
  K.sit += ((K.still > 2.6 && K.ground ? 1 : 0) - K.sit) * Math.min(1, d * 5);
  K.meow -= d;
  if (K.meow < 0) {
    K.meow = 16 + Math.random() * 16;
    sfx.meow();
  }
  K.bl -= d;
  if (K.bl < -0.14) K.bl = 2 + Math.random() * 3;
}
function catDraw() {
  const sp = Math.hypot(K.vx, K.vz),
    run = K.ground && sp > 0.6,
    f = K.ph,
    s = K.sit,
    air = !K.ground,
    amp = clamp(sp / 6, 0.35, 1) * 0.72;
  cat.position.set(K.x, K.y, K.z);
  cat.rotation.y = K.dir;
  cb.position.y = run ? Math.abs(Math.sin(f)) * 0.09 : Math.sin(time * 2.4) * 0.015;
  cb.position.y -= s * 0.42;
  cb.rotation.x = -s * 0.42 + (air ? -clamp(K.vy * 0.04, -0.25, 0.25) : 0);
  cb.position.z = -s * 0.25;
  clegs.forEach((l, i) => {
    const front = i < 2,
      a = f + (i === 0 || i === 3 ? 0 : Math.PI);
    l.rotation.x =
      (run ? Math.sin(a) * amp : air ? (front ? -0.65 : 0.7) : 0) + (front ? s * 0.42 : -s * 1.05);
    l.position.y = 1.25 + (run ? Math.max(0, Math.cos(a)) * 0.13 : 0) + (front ? -s * 0.0 : s * 0.06);
    l.scale.y = front ? 1 : 1 - s * 0.3;
  });
  ch.rotation.set(
    s * 0.42 + (run ? Math.sin(f * 2) * 0.04 : 0),
    clamp(angle(Math.atan2(P.x - K.x, P.z - K.z) - K.dir), -0.6, 0.6) * (K.still > 1.2 ? 0 : 0.55) +
      Math.sin(time * 0.7) * 0.1 * s,
    Math.sin(time * 0.9) * 0.05,
  );
  cears.forEach((e, i) => {
    const k = i ? -1 : 1;
    e.rotation.z =
      k *
      (Math.sin(time * 2.2 + i) * 0.025 +
        (run ? Math.sin(f * 2) * 0.05 : 0) +
        (time % 5.3 > 5.1 && !i ? 0.14 : 0));
  });
  tufts.forEach(
    (t, i) =>
      (t.rotation.z = (i ? 1 : -1) * (Math.sin(time * 2.6) * 0.05 + (run ? Math.sin(f * 2) * 0.1 : 0))),
  );
  ceyes.forEach((e) => {
    e.scale.y = K.bl < 0 ? 0.1 : 1;
    e.userData.p.position.x = (e.position.x > 0 ? 0.02 : -0.02) + Math.sin(time * 0.6) * 0.022;
  });
  const fl = K.fly > 0 || air;
  wings.forEach(({ w, s: k }) => {
    const o = fl
      ? calm
        ? 0.9
        : 0.75 + Math.sin(time * 19) * 0.65
      : 0.72 + Math.sin(time * 2) * 0.07 + (run ? Math.abs(Math.sin(f)) * 0.12 : 0);
    w.rotation.z = -k * o;
    w.rotation.x = fl ? -0.25 : 0;
  });
  tl.forEach((g, i) => {
    g.rotation.x = i ? (i < 4 ? 0.13 : -0.2) + Math.sin(time * 1.8 - i * 0.5) * 0.04 : -1.0 + s * 0.35;
    g.rotation.z = (i === 1 ? 0.3 : 0) + Math.sin(time * (run ? 5 : 2) - i * 0.55) * (i ? 0.075 : 0.12);
  });
}
