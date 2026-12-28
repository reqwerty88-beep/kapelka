// Уровень 1: сад. Цветы, деревья, грибы, облака, радуга

// ---- Предметы сада
const FL = [
  [6, 14],
  [-7, 2],
  [-10, -12],
  [2, -15],
  [21, 4],
  [27, -15],
  [5, -27],
  [-5, -38],
  [-26, -1],
  [-31, 17],
  [-12, 25],
  [12, 29],
  [31, 20],
  [-26, -26],
  [34, -2],
];
const COL = [0xff6f91, 0xffa23a, 0xb07cf0, 0xff5b5b, 0xffd23f, 0xf58ad8, 0x7d8cff];
const stump = { x: 34, z: -2, r: 2.5 };
stump.h = hgt(34, -2) + 4.5;
const solids = [stump],
  walls = [{ ...stump }],
  shrooms = [
    [29.2, -2],
    [-8, -24],
    [9, 21],
    [-20, -14],
    [LX + 6, 17],
    [LX - 15, -25],
    [LX - 12, 20],
  ].map(([x, z]) => ({ x, z, y: hgt(x, z), k: 0 }));
const dkw = mat(0x9a6b43);
put(scene, new THREE.CylinderGeometry(stump.r, stump.r + 0.5, 6, 28), dkw, 34, stump.h - 3, -2, true);
put(
  scene,
  new THREE.CylinderGeometry(stump.r - 0.25, stump.r - 0.25, 0.06, 28),
  mat(0xe9c894),
  34,
  stump.h + 0.01,
  -2,
).receiveShadow = true;
for (const r of [1.6, 0.9])
  put(scene, new THREE.TorusGeometry(r, 0.05, 6, 30).rotateX(Math.PI / 2), dkw, 34, stump.h + 0.04, -2);
const free = (x, z, m) =>
  Math.hypot(x, z) < 45 &&
  Math.hypot(x, z - 8) > 6 &&
  !PONDS.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + m) &&
  !FL.some((f) => Math.hypot(f[0] - x, f[1] - z) < m + 1) &&
  !shrooms.some((f) => Math.hypot(f.x - x, f.z - z) < m + 1) &&
  !walls.some((f) => Math.hypot(f.x - x, f.z - z) < m + f.r) &&
  Math.hypot(x + 3.5, z - 3) > 4;
const trees = [];
for (let i = 0; i < 70 && trees.length < 20; i++) {
  const a = i * 2.4 + 1,
    r = 8 + 38 * Math.sqrt((i * 0.618 + 0.2) % 1),
    x = Math.cos(a) * r,
    z = Math.sin(a) * r;
  if (!free(x, z, 3.4)) continue;
  const y = hgt(x, z),
    s = 0.95 + (i % 4) * 0.14,
    t = { x, z, r: 0.55, h: y + 6, m: own(0xd99a4a), w: 0 };
  put(scene, new THREE.CylinderGeometry(0.28 * s, 0.5 * s, 4.4 * s, 10), dkw, x, y + 2 * s, z, true);
  for (const q of [-1, 1]) {
    const b = put(
      scene,
      new THREE.CylinderGeometry(0.09, 0.16, 1.7, 7),
      dkw,
      x + q * 0.6 * s,
      y + 3.7 * s,
      z,
      true,
    );
    b.rotation.z = -q * 0.8;
  }
  t.top = new THREE.Group();
  t.top.position.set(x, y + 5 * s, z);
  t.s = s;
  scene.add(t.top);
  for (const [X, Y, Z, R] of [
    [0, 0, 0, 1.9],
    [1.2, -0.3, 0.4, 1.25],
    [-1.2, -0.2, -0.3, 1.3],
    [0.2, 1.1, -0.2, 1.3],
  ]) {
    const g = put(t.top, sph(R, R * 0.85, R), t.m, X, Y, Z, true);
    put(g, sph(R + 0.08, R * 0.85 + 0.08, R + 0.08), line);
  }
  trees.push(t);
  walls.push(t);
}
for (let i = 0, n = 0; i < 60 && n < 14; i++) {
  const a = i * 2.4 + 2.3,
    r = 10 + 34 * Math.sqrt((i * 0.618 + 0.7) % 1),
    x = Math.cos(a) * r,
    z = Math.sin(a) * r;
  if (!free(x, z, 2.4)) continue;
  n++;
  const R = 0.8 + (i % 3) * 0.35,
    m = put(
      scene,
      new THREE.DodecahedronGeometry(R, 1).scale(1.15, 0.8, 1),
      mat(0xb9b2a4),
      x,
      hgt(x, z) + R * 0.25,
      z,
      true,
    );
  m.rotation.y = i;
  solids.push({ x, z, r: R * 0.75, h: hgt(x, z) + R * 0.98 });
  walls.push({ x, z, r: R * 0.8, h: hgt(x, z) + R * 0.98 });
}
for (const s of shrooms) {
  s.o = new THREE.Group();
  s.o.position.set(s.x, s.y, s.z);
  scene.add(s.o);
  put(s.o, new THREE.CylinderGeometry(0.42, 0.55, 1, 14), mat(0xfff1dc), 0, 0.45, 0, true);
  const c = put(
    s.o,
    new THREE.SphereGeometry(1.35, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.72, 1),
    mat(0xf0506a),
    0,
    0.85,
    0,
    true,
  );
  put(c, new THREE.SphereGeometry(1.42, 24, 12).scale(1, 0.76, 1), line);
  put(s.o, new THREE.CircleGeometry(1.35, 24).rotateX(Math.PI / 2), mat(0xfff1dc), 0, 0.86, 0);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9,
      e = i ? 0.75 : 0;
    put(
      c,
      sph(0.2, 0.07, 0.2),
      mat(WHITE),
      Math.sin(e) * Math.cos(a) * 1.33,
      Math.cos(e) * 0.96,
      Math.sin(e) * Math.sin(a) * 1.33,
    );
  }
}
const flowers = FL.map(([x, z], i) => {
  const y = i === 14 ? stump.h : hgt(x, z),
    o = new THREE.Group();
  o.position.set(x, y, z);
  scene.add(o);
  const stem = own(0xa98a4a),
    pet = own(0xb59a72),
    lf = [];
  const j = [];
  let p = o;
  for (let k = 0; k < 4; k++) {
    const g = new THREE.Group();
    g.position.y = k ? 0.62 : 0;
    p.add(g);
    put(g, new THREE.CylinderGeometry(0.09, 0.11, 0.68, 8), stem, 0, 0.31, 0, true);
    put(g, sph(0.095, 0.095, 0.095), stem, 0, 0.62, 0);
    j.push(g);
    p = g;
  }
  for (const s of [-1, 1]) {
    const l = new THREE.Group();
    l.position.set(0, 0.35, 0);
    j[0].add(l);
    put(l, sph(0.62, 0.07, 0.24), stem, s * 0.6, 0, 0, true);
    lf.push([l, s]);
  }
  const head = new THREE.Group();
  head.position.y = 0.66;
  p.add(head);
  const petals = [];
  for (let k = 0; k < 8; k++) {
    const g = new THREE.Group();
    g.rotation.z = (k * Math.PI) / 4;
    head.add(g);
    const q = put(g, sph(0.27, 0.5, 0.09), pet, 0, 0.68, 0, true);
    put(q, sph(0.32, 0.55, 0.07), line, 0, 0, -0.03);
    petals.push(q);
  }
  put(head, sph(0.42, 0.42, 0.2), mat(0xffcf4a), 0, 0, 0.06, true);
  put(head, sph(0.47, 0.47, 0.15), line, 0, 0, 0.02);
  const fc = new THREE.Group();
  head.add(fc);
  for (const s of [-1, 1]) put(fc, sph(0.05, 0.085, 0.04), flat, s * 0.14, 0.07, 0.25);
  put(fc, new THREE.TorusGeometry(0.13, 0.024, 6, 14, Math.PI), flat, 0, -0.05, 0.25).rotation.z = Math.PI;
  const b = new THREE.Group();
  scene.add(b);
  const bw = [-1, 1].map((s) => {
    const g = new THREE.Group();
    b.add(g);
    put(g, sph(0.2, 0.02, 0.26), basic(COL[(i + 3) % 7]), s * 0.2, 0, 0);
    return g;
  });
  put(b, sph(0.035, 0.035, 0.2), flat);
  return {
    o,
    x,
    y,
    z,
    j,
    head,
    petals,
    stem,
    pet,
    lf,
    fc,
    b,
    bw,
    col: lin(COL[i % 7]),
    k: 0,
    v: 0,
    on: false,
    face: i * 1.3,
  };
});
const D1 = lin(0xa98a4a),
  D2 = lin(0x4fae5c),
  D3 = lin(0xb59a72);
const TN = 900,
  tuft = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.08, 0.44, 4),
    new THREE.MeshToonMaterial({ color: WHITE, gradientMap: ramp }),
    TN,
  ),
  tp = [];
{
  const q = new THREE.Object3D();
  for (let i = 0, k = 0; k < TN && i < 4000; i++) {
    const a = i * 2.39996,
      r = 47 * Math.sqrt((i * 0.618) % 1),
      x = Math.cos(a) * r + Math.sin(i * 7) * 0.7,
      z = Math.sin(a) * r;
    if (PONDS.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.6) || Math.hypot(x - 34, z + 2) < 3.2)
      continue;
    q.position.set(x, hgt(x, z) + 0.15, z);
    q.rotation.set(0.2 * Math.sin(i), i, 0.2 * Math.cos(i * 3));
    q.scale.setScalar(0.7 + (i % 5) * 0.15);
    q.updateMatrix();
    tuft.setMatrixAt(k++, q.matrix);
    tp.push([x, z]);
  }
  scene.add(tuft);
}
const clouds = [];
for (let i = 0; i < 9; i++) {
  const c = new THREE.Group(),
    a = i * 0.7;
  c.position.set(Math.cos(a) * (50 + (i % 3) * 14), 20 + (i % 4) * 4, Math.sin(a) * (50 + (i % 3) * 14));
  for (const [x, y, r] of [
    [0, 0, 3],
    [3, -0.4, 2.2],
    [-3, -0.5, 2.3],
    [1, 1.3, 2.2],
  ])
    put(c, sph(r, r * 0.7, r), new THREE.MeshBasicMaterial({ color: WHITE, fog: false }), x, y, 0);
  scene.add(c);
  clouds.push(c);
}
const bow = new THREE.Group();
bow.position.set(0, -4, -64);
scene.add(bow);
[0xff5b5b, 0xffa23a, 0xffe14f, 0x5fc96b, 0x58bff5, 0x8f7af0].forEach((c, i) =>
  put(
    bow,
    new THREE.TorusGeometry(44 - i * 1.7, 0.88, 8, 60, Math.PI),
    new THREE.MeshBasicMaterial({ color: c, fog: false, transparent: true, opacity: 0 }),
  ),
);

// цвет земли зависит от политых цветов
let finale = 0,
  dirty = true;
function wet(x, z) {
  let w = finale;
  for (const p of PONDS) w = Math.max(w, 0.85 * sm(p.r + 4, p.r + 1, Math.hypot(x - p.x, z - p.z)));
  for (const f of flowers) if (f.k > 0) w = Math.max(w, f.k * sm(14.5, 8, Math.hypot(x - f.x, z - f.z)));
  return Math.min(1, w);
}
const tc = new THREE.Color();
function paint() {
  const p = ground.attributes.position,
    c = ground.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    tc.copy(DRY)
      .lerp(LUSH, wet(x, z))
      .lerp(SAND, sm(0.5, -0.3, y));
    tc.multiplyScalar(0.95 + 0.07 * Math.sin(x * 1.7) * Math.sin(z * 1.9));
    c.setXYZ(i, tc.r, tc.g, tc.b);
  }
  c.needsUpdate = true;
  tp.forEach(([x, z], i) => {
    tc.copy(lin(0xc99a4c)).lerp(D2, wet(x, z));
    tuft.setColorAt(i, tc);
  });
  tuft.instanceColor.needsUpdate = true;
  for (const t of trees) t.w = wet(t.x, t.z);
}
