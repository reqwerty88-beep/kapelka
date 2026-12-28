// Уровень 3: снежная гора. Снежки, лёд, льдины, вихри, ёлка, салют

// ---- Уровень 3: снежная гора (LX2)
const snowG = new THREE.Group();
scene.add(snowG);
const ground3 = new THREE.PlaneGeometry(128, 128, 112, 112).rotateX(-Math.PI / 2);
{
  const p = ground3.attributes.position,
    c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + LX2,
      z = p.getZ(i),
      y = hgt(x, z);
    p.setXYZ(i, x, y, z);
    tc.copy(lin(0xf3f7ff))
      .lerp(lin(0xb9cdf2), sm(0.6, -0.4, y))
      .multiplyScalar(0.96 + 0.05 * Math.sin(x * 1.3) * Math.sin(z * 1.5));
    c.set([tc.r, tc.g, tc.b], i * 3);
  }
  ground3.computeVertexNormals();
  ground3.computeBoundingSphere();
  ground3.setAttribute('color', new THREE.BufferAttribute(c, 3));
}
put(snowG, ground3, gm).receiveShadow = true;
put(snowG, new THREE.CircleGeometry(200, 48).rotateX(-Math.PI / 2), basic(0x86b4e8), LX2, -1.1, 0);
const iceM = new THREE.MeshPhongMaterial({
  color: lin(0x9fdcff),
  specular: 0xffffff,
  shininess: 90,
  transparent: true,
  opacity: 0.88,
});
for (const p of ICE) {
  put(
    snowG,
    new THREE.CircleGeometry(p.r, 44).rotateX(-Math.PI / 2),
    iceM,
    p.x,
    p.y + 0.03,
    p.z,
  ).receiveShadow = true;
  put(
    snowG,
    new THREE.RingGeometry(p.r - 0.12, p.r + 0.25, 44).rotateX(-Math.PI / 2),
    basic(0xffffff),
    p.x,
    p.y + 0.035,
    p.z,
  );
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      r = p.r * 0.75 * Math.sqrt((i + 0.5) / 7),
      m = put(
        snowG,
        new THREE.PlaneGeometry(1.1 + (i % 3) * 0.6, 0.05).rotateX(-Math.PI / 2),
        basic(0xe9f8ff),
        p.x + Math.cos(a) * r,
        p.y + 0.045,
        p.z + Math.sin(a) * r,
      );
    m.rotation.y = i * 1.1;
  }
}
const rockP = (x, z, r, h) => {
  const X = LX2 + x,
    H2 = hgt(X, z) + h;
  put(snowG, new THREE.CylinderGeometry(r, r + 0.5, h + 3, 10), mat(0x8d9cc9), X, H2 - (h + 3) / 2, z, true);
  put(
    snowG,
    new THREE.CylinderGeometry(r + 0.12, r + 0.02, 0.45, 18),
    mat(0xf6faff),
    X,
    H2 - 0.21,
    z,
    true,
  ).receiveShadow = true;
  solids.push({ x: X, z, r, h: H2 });
  walls.push({ x: X, z, r, h: H2 });
  return H2;
};
const HA = rockP(-34, -4, 2.7, 5.4),
  HB = rockP(0, -37, 2.8, 6.6),
  HC = rockP(31, -3, 2.4, 3.2);
// льдины ездят сами
const movers = [
  [-29.2, -3, 1.8, 0, 0, 2.6, 0.75, HA - 2.55],
  [24.6, -1, 1.8, 2.3, 0.9, 0, 0.9, HC - 1.5],
  [-25, -1, 1.7, 0, 0, 0.9, 0.6, HA - 4.1],
].map(([x, z, r, ax, az, ah, w, h], i) => {
  const o = new THREE.Group();
  snowG.add(o);
  const m = put(o, new THREE.CylinderGeometry(r, r - 0.35, 0.5, 9), mat(0xa9e2ff), 0, -0.25, 0, true);
  m.receiveShadow = true;
  put(m, new THREE.CylinderGeometry(r + 0.06, r - 0.28, 0.6, 9), line);
  put(o, new THREE.CylinderGeometry(r - 0.3, r - 0.25, 0.06, 9), basic(0xf2fbff), 0, 0.01, 0);
  const s = { x: LX2 + x, z, r, h, x0: LX2 + x, z0: z, h0: h, ax, az, ah, w, o, i };
  solids.push(s);
  return s;
});
// вихри поднимают вверх
const winds = [
  [4.4, -35.2, HB + 1.6],
  [-14, 16, null],
].map(([x, z, t]) => {
  x += LX2;
  const y = hgt(x, z);
  return { x, z, y, top: t ?? y + 7 };
});
const FN = 120,
  flak = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), basic(0xffffff), FN);
flak.frustumCulled = false;
snowG.add(flak);
for (const w of winds)
  put(
    snowG,
    new THREE.TorusGeometry(1.35, 0.09, 8, 30).rotateX(Math.PI / 2),
    basic(0x7fd4ff),
    w.x,
    w.y + 0.12,
    w.z,
  );
const SN = 420,
  fallP = new Float32Array(SN * 3),
  fallS = [];
for (let i = 0; i < SN; i++) {
  const h = (k) => {
    const v = Math.sin(i * k + k) * 43758.5453;
    return v - Math.floor(v);
  };
  fallS.push([h(12.9) * 44, h(78.2) * 18, h(37.7) * 44, 0.7 + h(9.1) * 0.9]);
}
const flakeT = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d'),
    f = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  f.addColorStop(0, '#fff');
  f.addColorStop(0.55, 'rgba(255,255,255,.95)');
  f.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = f;
  g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();
const fall = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(fallP, 3)),
  new THREE.PointsMaterial({ map: flakeT, color: 0xffffff, size: 0.2, transparent: true, depthWrite: false }),
);
fall.frustumCulled = false;
snowG.add(fall);
// главная ёлка, на неё улетают игрушки
const TX = LX2,
  TZ = -9,
  TY = hgt(TX, TZ),
  slots = [];
put(snowG, new THREE.CylinderGeometry(0.7, 0.9, 2.4, 12), mat(0x8a5f45), TX, TY + 1, TZ, true);
[
  [4.1, 4.2, 3.4],
  [3.3, 3.8, 5.9],
  [2.5, 3.3, 8.2],
  [1.6, 2.7, 10.2],
].forEach(([R, h, Y], i) => {
  const m = put(
    snowG,
    new THREE.ConeGeometry(R, h, 18),
    mat([0x2f8a63, 0x369670, 0x40a37b, 0x4bb087][i]),
    TX,
    TY + Y,
    TZ,
    true,
  );
  put(m, new THREE.ConeGeometry(R + 0.13, h + 0.22, 18), line);
  put(snowG, new THREE.ConeGeometry(R * 0.42, h * 0.42, 18), mat(0xf7fbff), TX, TY + Y + h * 0.3 + 0.03, TZ);
  for (let k = 0; k < [4, 3, 2, 1][i]; k++) {
    const a = (k / [4, 3, 2, 1][i]) * 6.283 + i * 0.9 + 0.5,
      q = 0.2;
    slots.push(
      new THREE.Vector3(
        TX + Math.sin(a) * (R * (1 - q) + 0.12),
        TY + Y - h / 2 + h * q,
        TZ + Math.cos(a) * (R * (1 - q) + 0.12),
      ),
    );
  }
});
walls.push({ x: TX, z: TZ, r: 1.6, h: TY + 20 });
const star = new THREE.Group();
star.position.set(TX, TY + 12.1, TZ);
snowG.add(star);
const starM = new THREE.MeshBasicMaterial({ color: lin(0xa9b4cf) });
{
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.4 : 0.95;
    pts.push([Math.sin(a) * r, Math.cos(a) * r]);
  }
  const s = new THREE.Shape();
  pts.forEach((q, i) => (i ? s.lineTo(...q) : s.moveTo(...q)));
  put(star, new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }), starM, 0, 0, -0.15);
  const b = put(star, new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), flat, 0, 0, -0.1);
  b.scale.set(1.2, 1.2, 1);
}
const starH = halo(star, 9, 0),
  garl = [];
for (let i = 0; i < 34; i++) {
  const t = i / 34,
    a = t * Math.PI * 9,
    Y = 2.2 + 8.2 * t,
    R = 4.05 * (1 - t * 0.77);
  const m = put(
    snowG,
    sph(0.11, 0.11, 0.11),
    new THREE.MeshBasicMaterial({ color: 0x6d7ca3 }),
    TX + Math.sin(a) * R * 0.86,
    TY + Y,
    TZ + Math.cos(a) * R * 0.86,
  );
  garl.push(m);
}
// ёлочки и снеговики
const sfree = (x, z, m) =>
  Math.hypot(x - LX2, z) < 46 &&
  Math.hypot(x - LX2, z - 8) > 6.5 &&
  Math.hypot(x - LX2 + 3.5, z - 3) > 4 &&
  Math.hypot(x - TX, z - TZ) > m + 4 &&
  !ICE.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + m * 0.6) &&
  !walls.some((w) => Math.hypot(w.x - x, w.z - z) < w.r + m) &&
  !BL.some((b) => Math.hypot(LX2 + b[0] - x, b[1] - z) < m + 0.6) &&
  !winds.some((b) => Math.hypot(b.x - x, b.z - z) < m + 1) &&
  !movers.some((b) => Math.hypot(b.x0 - x, b.z0 - z) < m + 3);
const BL = [
  [9, 5],
  [-12, 7],
  [15, -19],
  [-16, -20],
  [5, 25],
  [-27, 15],
  [21, 14],
  [-34, -4, HA],
  [0, -37, HB],
  [31, -3, HC],
];
const sp3 = [],
  men = [];
for (let i = 0; i < 140 && sp3.length < 22; i++) {
  const a = i * 2.4 + 0.3,
    r = 11 + 35 * Math.sqrt((i * 0.618 + 0.4) % 1),
    x = LX2 + Math.cos(a) * r,
    z = Math.sin(a) * r;
  if (!sfree(x, z, 2.8)) continue;
  const y = hgt(x, z),
    s = 0.85 + (i % 4) * 0.2,
    t = new THREE.Group();
  put(
    snowG,
    new THREE.CylinderGeometry(0.24 * s, 0.34 * s, 1.6 * s, 8),
    mat(0x8a5f45),
    x,
    y + 0.7 * s,
    z,
    true,
  );
  t.position.set(x, y + 1.3 * s, z);
  t.scale.setScalar(s);
  snowG.add(t);
  [
    [1.75, 2, 0.9],
    [1.4, 1.8, 2],
    [0.95, 1.6, 3.1],
  ].forEach(([R, h, Y], k) => {
    const m = put(t, new THREE.ConeGeometry(R, h, 9), mat([0x3f8f73, 0x4a9d80, 0x57ab8d][k]), 0, Y, 0, true);
    put(m, new THREE.ConeGeometry(R + 0.1, h + 0.16, 9), line);
    put(t, new THREE.ConeGeometry(R * 0.62, h * 0.6, 9), mat(0xf7fbff), 0, Y + h * 0.21 + 0.03, 0);
  });
  sp3.push(t);
  walls.push({ x, z, r: 0.5, h: y + 6 });
}
for (let i = 0, n = 0; i < 80 && n < 5; i++) {
  const a = i * 2.4 + 1.4,
    r = 9 + 30 * Math.sqrt((i * 0.618 + 0.8) % 1),
    x = LX2 + Math.cos(a) * r,
    z = Math.sin(a) * r;
  if (!sfree(x, z, 2.4)) continue;
  n++;
  const g = new THREE.Group();
  g.position.set(x, hgt(x, z), z);
  g.rotation.y = Math.atan2(LX2 - x, 8 - z);
  snowG.add(g);
  men.push(g);
  ball(g, 0.85, 0.8, 0.85, 0xf9fcff, 0, 0.65, 0);
  ball(g, 0.62, 0.6, 0.62, 0xf9fcff, 0, 1.75, 0);
  ball(g, 0.45, 0.44, 0.45, 0xf9fcff, 0, 2.6, 0);
  for (const s of [-1, 1]) put(g, sph(0.055, 0.07, 0.04), flat, s * 0.16, 2.7, 0.42);
  const c = put(g, new THREE.ConeGeometry(0.08, 0.5, 8).rotateX(Math.PI / 2), mat(0xff8b3d), 0, 2.58, 0.62);
  const sc = put(
    g,
    new THREE.TorusGeometry(0.44, 0.13, 8, 20).rotateX(Math.PI / 2),
    mat([0xff5b78, 0x5b86d6, 0xffc93d][n % 3]),
    0,
    2.2,
    0,
    true,
  );
  for (const y of [1.55, 1.85]) put(g, sph(0.05, 0.05, 0.04), flat, 0, y, 0.61);
  walls.push({ x, z, r: 0.8, h: hgt(x, z) + 3 });
}
// игрушки во льду
const TOY = [0xff5b78, 0xffd23f, 0x58bff5, 0xb07cf0, 0xff9a3d, 0x5fd08a, 0xff8fbd];
const ices = BL.map(([x, z, h], i) => {
  x += LX2;
  const y = h ?? hgt(x, z),
    o = new THREE.Group();
  o.position.set(x, y, z);
  snowG.add(o);
  const b = new THREE.Group();
  b.position.y = 0.85;
  o.add(b);
  const cube = put(
    b,
    new THREE.BoxGeometry(1.6, 1.7, 1.6),
    new THREE.MeshPhongMaterial({
      color: lin(0x8fdcff),
      specular: 0xffffff,
      shininess: 80,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
    0,
    0,
    0,
    true,
  );
  cube.renderOrder = 3;
  put(b, new THREE.BoxGeometry(1.72, 1.82, 1.72), line);
  put(
    b,
    new THREE.BoxGeometry(1.59, 1.69, 1.59),
    new THREE.MeshBasicMaterial({ color: lin(0xc9efff), side: THREE.BackSide }),
  );
  const cr = [0, 1].map((k) => {
    const g = new THREE.Group();
    b.add(g);
    for (let s = 0; s < 4; s++)
      for (let j = 0; j < 3; j++) {
        const m = put(
          g,
          new THREE.BoxGeometry(0.05, 0.55, 0.02),
          basic(WHITE),
          (j - 1) * 0.32,
          (((j + k) % 2) - 0.5) * 0.6,
          0,
        );
        const f = new THREE.Group();
        f.rotation.y = (s * Math.PI) / 2 + k * 0.01;
        g.add(f);
        f.add(m);
        m.position.z = 0.82;
        m.rotation.z = (j - 1 + k * 0.6) * 0.8;
      }
    g.visible = false;
    return g;
  });
  const t = new THREE.Group();
  snowG.add(t);
  ball(t, 0.42, 0.42, 0.42, TOY[i % 7], 0, 0, 0, 0.05);
  put(t, new THREE.TorusGeometry(0.4, 0.06, 6, 24).rotateX(Math.PI / 2), basic(WHITE), 0, 0, 0);
  put(t, new THREE.CylinderGeometry(0.12, 0.12, 0.16, 10), mat(0xffd23f), 0, 0.47, 0);
  return { o, b, cr, t, x, y, z, hp: 3, sh: 0, fly: -1, broken: false, i };
});
for (const b of ices) walls.push((b.w = { x: b.x, z: b.z, r: 0.75, h: b.y + 1.75 }));
const balls = [],
  ballI = Array.from({ length: 8 }, () => {
    const m = ball(snowG, 0.17, 0.17, 0.17, 0xffffff, 0, 0, 0, 0.03);
    m.visible = false;
    return m;
  });
const FW = 170,
  fwG = new THREE.BufferGeometry(),
  fwP = new Float32Array(FW * 3).fill(-999),
  fwC = new Float32Array(FW * 3),
  fwS = Array.from({ length: FW }, () => ({ t: 0, v: new THREE.Vector3() }));
fwG.setAttribute('position', new THREE.BufferAttribute(fwP, 3));
fwG.setAttribute('color', new THREE.BufferAttribute(fwC, 3));
const fwM = new THREE.Points(
  fwG,
  new THREE.PointsMaterial({
    map: flakeT,
    size: 1.3,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  }),
);
fwM.frustumCulled = false;
snowG.add(fwM);
let fwI = 0,
  fwT = 0;
let done3 = false,
  fin3 = 0,
  frz = 0;
const toyN = () => ices.filter((b) => b.broken).length;
function nearIce(m = 10) {
  let b = null;
  for (const c of ices)
    if (!c.broken && Math.abs(c.y - P.y) < 3.2) {
      const q = Math.hypot(c.x - P.x, c.z - P.z);
      if (q < m) {
        m = q;
        b = c;
      }
    }
  return b;
}
function throwBall() {
  if (pour > 0 || balls.length >= 8) return;
  let t = nearIce(),
    hog = null;
  if (!t) {
    let m = 7;
    for (const h of hogs) {
      const q = Math.hypot(h.x - P.x, h.z - P.z);
      if (q < m) {
        m = q;
        hog = h;
      }
    }
  }
  pour = 0.34;
  target = t || hog;
  sfx.toss();
  sv += 1.5;
  const y = P.y + 1.7;
  if (t || hog) {
    const o = t || hog,
      q = Math.hypot(o.x - P.x, o.z - P.z);
    balls.push({ sx: P.x, sy: y, sz: P.z, ice: t, hog, t: 0, T: 0.16 + q * 0.035 });
  } else balls.push({ x: P.x, y, z: P.z, vx: Math.sin(P.dir) * 13, vy: 4, vz: Math.cos(P.dir) * 13, t: 0 });
}
function hitIce(b) {
  b.hp--;
  b.sh = 1;
  sfx.crack(3 - b.hp);
  rumble(90, 0.5);
  plop(b.x, b.y + 1.2, b.z, 8, 1.7);
  b.cr.forEach((g, i) => (g.visible = b.hp <= 2 - i && b.hp > 0));
  if (b.hp > 0) return;
  b.broken = true;
  b.fly = 0;
  b.o.visible = false;
  b.w.r = -9;
  plop(b.x, b.y + 1, b.z, 18, 2.6);
  sfx.shatter();
  K.meow = Math.min(K.meow, 0.8);
  hud();
  save();
  const n = toyN();
  if (n === ices.length) {
    done3 = true;
    save();
    setTimeout(() => {
      sfx.win();
      if (AC) quiet = AC.currentTime + 1.8;
    }, 1500);
    setTimeout(() => say('Ёлка сияет! С праздником, Капелька!', -1), 4200);
  } else
    hint(
      n === 1
        ? 'Игрушка полетела на большую ёлку! Ищи остальные.'
        : 'Игрушек на ёлке: ' + n + ' из ' + ices.length,
      3.5,
    );
}
function moversStep() {
  for (const m of movers) {
    const k = Math.sin(time * m.w + m.i),
      x = m.x0 + m.ax * k,
      z = m.z0 + m.az * k,
      h = m.h0 + m.ah * k;
    if (lvl === 2) {
      for (const o of [P, K])
        if (o.ground && Math.abs(o.y - m.h) < 0.12 && Math.hypot(o.x - m.x, o.z - m.z) < m.r + 0.3) {
          o.x += x - m.x;
          o.z += z - m.z;
          o.y += h - m.h;
        }
    }
    m.x = x;
    m.z = z;
    m.h = h;
    m.o.position.set(x, h, z);
  }
}
function snowStep(d) {
  P.ice = lvl === 2 && P.ground && ICE.some((p) => Math.hypot(P.x - p.x, P.z - p.z) < p.r && P.y < p.y + 0.2);
  if (lvl !== 2) return;
  for (const w of winds)
    if (Math.hypot(P.x - w.x, P.z - w.z) < 1.5 && P.y < w.top && P.y > w.y - 0.5) {
      if (P.vy < 0 && P.ground) sfx.boing();
      P.vy = Math.min(P.vy + 62 * d, 8.5);
      P.boing = true;
      P.ground = false;
      P.coy = 0;
    }
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    b.t += d;
    if (b.T) {
      const o = b.ice || b.hog,
        k = Math.min(1, b.t / b.T);
      b.x = mix(b.sx, o.x, k);
      b.z = mix(b.sz, o.z, k);
      b.y = mix(b.sy, o.y + (b.ice ? 1 : 0.6), k) + Math.sin(k * Math.PI) * 0.7;
      if (k >= 1) {
        balls.splice(i, 1);
        if (b.ice) {
          if (!b.ice.broken) hitIce(b.ice);
        } else {
          b.hog.curl = 2;
          b.hog.sv += 6;
          plop(b.x, b.y, b.z, 8, 1.5);
          sfx.stomp();
        }
      }
    } else {
      b.vy -= 16 * d;
      b.x += b.vx * d;
      b.y += b.vy * d;
      b.z += b.vz * d;
      if (b.y < hgt(b.x, b.z) || b.t > 2) {
        plop(b.x, b.y + 0.1, b.z, 6, 1.2);
        sfx.land();
        balls.splice(i, 1);
      }
    }
  }
  for (const b of ices) {
    b.sh = Math.max(0, b.sh - d * 3.2);
    if (b.fly >= 0 && b.fly < 1) {
      b.fly = Math.min(1, b.fly + d * 0.62);
      if (b.fly === 1) {
        sfx.fish(b.i);
        plop(slots[b.i].x, slots[b.i].y, slots[b.i].z, 8, 1.2);
      }
    }
  }
  if (done3 && fin3 < 1 && ices.every((b) => b.fly >= 1)) fin3 = Math.min(1, fin3 + d * 0.6);
  if (fin3 >= 1 && !calm) {
    fwT -= d;
    if (fwT < 0) {
      fwT = 0.75 + Math.random() * 1.1;
      const x = TX + (Math.random() - 0.5) * 34,
        y = TY + 12 + Math.random() * 7,
        z = TZ - 8 - Math.random() * 16,
        c = lin(TOY[Math.floor(Math.random() * 7)]);
      for (let i = 0; i < 34; i++) {
        const s = fwS[fwI],
          j = fwI * 3,
          a = Math.random() * 6.283,
          u = Math.random() * 2 - 1,
          q = Math.sqrt(1 - u * u),
          V = 5.5 + Math.random() * 1.5;
        s.t = 1.6;
        s.v.set(Math.cos(a) * q * V, u * V, Math.sin(a) * q * V);
        s.c = c;
        fwP[j] = x;
        fwP[j + 1] = y;
        fwP[j + 2] = z;
        fwI = (fwI + 1) % FW;
      }
      if (Math.hypot(P.x - TX, P.z - TZ) < 60) sfx.pop();
    }
  }
  fwS.forEach((s, i) => {
    if (s.t <= 0) return;
    s.t -= d;
    s.v.multiplyScalar(1 - 1.3 * d);
    s.v.y -= 2.2 * d;
    const j = i * 3,
      k = Math.max(0, s.t / 1.6);
    fwP[j] += s.v.x * d;
    fwP[j + 1] += s.v.y * d;
    fwP[j + 2] += s.v.z * d;
    fwC[j] = s.c.r * k;
    fwC[j + 1] = s.c.g * k;
    fwC[j + 2] = s.c.b * k;
    if (s.t <= 0) fwP[j + 1] = -999;
  });
}
function snowDraw() {
  snowG.visible = lvl === 2;
  if (lvl !== 2) return;
  document.body.classList.toggle('night', fin3 > 0.45);
  const m4 = (snowDraw.m ||= new THREE.Matrix4());
  for (let i = 0; i < FN; i++) {
    const w = winds[i % winds.length],
      h = w.top - w.y + 1,
      k = (i * 0.0618 + time * 0.42) % 1,
      a = i * 2.4 + time * 4 + k * 5,
      r = 0.7 + 0.6 * k,
      s = 0.07 * (1 - k * 0.4);
    m4.makeScale(s, s * 1.6, s).setPosition(w.x + Math.cos(a) * r, w.y + k * h, w.z + Math.sin(a) * r);
    flak.setMatrixAt(i, m4);
  }
  flak.instanceMatrix.needsUpdate = true;
  const wr = (v, c, s) => c + ((((v - c) % s) + s * 1.5) % s) - s / 2;
  for (let i = 0; i < SN; i++) {
    const s = fallS[i];
    fallP[i * 3] = wr(s[0] + Math.sin(time * 0.8 + i) * 0.6 + time * 0.5, cam.position.x, 44);
    fallP[i * 3 + 1] = cam.position.y - 8 + ((((s[1] - time * s[3] * 1.5) % 18) + 18) % 18);
    fallP[i * 3 + 2] = wr(s[2] + Math.cos(time * 0.6 + i) * 0.6, cam.position.z, 44);
  }
  fall.geometry.attributes.position.needsUpdate = true;
  for (const b of ices) {
    const k = b.sh;
    b.b.rotation.z = Math.sin(k * 22) * 0.09 * k;
    b.b.scale.setScalar(1 - (3 - b.hp) * 0.045);
    if (b.fly < 0) {
      b.t.position.set(b.x, b.y + 0.8 + Math.sin(time * 1.5 + b.i) * 0.05, b.z);
      b.t.rotation.y = time * 0.6;
      b.t.scale.setScalar(1);
    } else {
      const t = b.fly,
        s = slots[b.i];
      b.t.visible = true;
      b.t.position.set(
        mix(b.x, s.x, t),
        mix(b.y + 0.8, s.y, t) + Math.sin(t * Math.PI) * 6 * (1 - t * 0.4),
        mix(b.z, s.z, t),
      );
      b.t.rotation.y = time * 0.6 + t * 9;
      b.t.scale.setScalar(1 + t * 0.35);
    }
  }
  ballI.forEach((m, i) => {
    const b = balls[i];
    m.visible = !!b;
    if (b) m.position.set(b.x ?? b.sx, b.y ?? b.sy, b.z ?? b.sz);
  });
  starM.color.copy(lin(0xa9b4cf)).lerp(tc.setRGB(1, 0.8, 0.2), fin3);
  starH.material.opacity = fin3 * 0.9;
  starH.scale.setScalar(9 + Math.sin(time * 3) * 0.6);
  star.rotation.y = Math.sin(time * 0.7) * 0.4;
  garl.forEach((m, i) =>
    m.material.color.set(
      fin3 > i / 34 ? ((i + Math.floor(time * 2.2)) % 3 ? TOY[i % 7] : 0xffffff) : 0x6d7ca3,
    ),
  );
  men.forEach(
    (m) =>
      (m.visible =
        Math.hypot(cam.position.x - m.position.x, cam.position.z - m.position.z) > 2.2 ||
        cam.position.y - m.position.y > 4.5),
  );
  for (const b of ices)
    if (!b.broken)
      b.o.visible = b.t.visible =
        Math.hypot(cam.position.x - b.x, cam.position.z - b.z) > 1.9 || cam.position.y - b.y > 3.2;
  sp3.forEach((t) => (t.visible = cam.position.distanceTo(t.position) > 4.2));
}
