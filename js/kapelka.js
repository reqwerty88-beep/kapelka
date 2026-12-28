// Капелька: тело, глазки, рот, ножки, мягкие ручки и брызги

// ---- Капелька: контур с наброска, прозрачное тело, глаза внутри
const hero = new THREE.Group(),
  bod = new THREE.Group();
scene.add(hero);
hero.add(bod);
const SC = 0.62,
  LEG = 0.42,
  BLUE = 0x2f9fea;
const prof = new THREE.CatmullRomCurve3(
  [
    [0, 0],
    [0.3, 0.035],
    [0.62, 0.17],
    [0.87, 0.41],
    [0.97, 0.68],
    [0.95, 0.92],
    [0.85, 1.19],
    [0.65, 1.54],
    [0.41, 1.92],
    [0.225, 2.24],
    [0.13, 2.58],
    [0.09, 2.86],
    [0.05, 3.02],
    [0, 3.06],
  ].map((a) => new THREE.Vector3(a[0], a[1], 0)),
  false,
  'centripetal',
)
  .getPoints(44)
  .map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
const rAt = (y) => {
  for (let i = 1; i < prof.length; i++)
    if (prof[i].y >= y) {
      const a = prof[i - 1],
        b = prof[i];
      return mix(a.x, b.x, (y - a.y) / (b.y - a.y || 1));
    }
  return 0;
};
const shell = new THREE.LatheGeometry(prof, 36),
  hull = shell.clone();
{
  hull.computeVertexNormals();
  const p = hull.attributes.position,
    n = hull.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      l = Math.hypot(x, z) || 1,
      y = p.getY(i),
      r = rAt(y);
    p.setXYZ(
      i,
      x + (x / l) * 0.06 * (r > 0.001 ? 1 : 0),
      y + (y < 0.3 ? -0.055 * (1 - y / 0.3) : y > 2.8 ? 0.05 : 0),
      z + (z / l) * 0.06 * (r > 0.001 ? 1 : 0),
    );
  }
}
const def = [shell, hull].map((g) => ({ g, b: g.attributes.position.array.slice() }));
put(bod, hull, line).castShadow = true;
put(bod, shell, new THREE.MeshBasicMaterial({ color: lin(0x46b4f3), side: THREE.BackSide }));
const skin = put(
  bod,
  shell,
  new THREE.MeshPhongMaterial({
    color: lin(0x3fb2f7),
    emissive: lin(0x1565b8),
    emissiveIntensity: 0.35,
    specular: 0x99ddff,
    shininess: 70,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  }),
);
skin.renderOrder = 3;
const stuck = [];
const pin = (m, x, y, z) => {
  m.position.set(x, y, z);
  stuck.push({ m, x, y, z });
  return m;
};
const eyes = [
  [-0.27, 1.24, 0.27],
  [0.26, 1.26, 0.24],
].map(([x, y, r]) => {
  const e = new THREE.Group();
  bod.add(e);
  const z = 0.62;
  put(e, sph(r, r, r), mat(WHITE));
  put(e, sph(r + 0.04, r + 0.04, r + 0.04), line);
  const pu = new THREE.Group();
  e.add(pu);
  put(pu, sph(r * 0.44, r * 0.44, r * 0.2), flat, 0, 0, r * 0.9);
  put(pu, sph(r * 0.13, r * 0.13, r * 0.08), basic(WHITE), -r * 0.14, r * 0.16, r * 1.08);
  const lid = put(e, sph(r + 0.02, r + 0.02, r + 0.02), mat(0x58bff5));
  lid.visible = false;
  return { e, pu, lid, x, y, z, r, dx: 0, dy: 0, dz: 0, vx: 0, vy: 0, vz: 0, px: 0, py: 0, qx: 0, qy: 0 };
});
const mou = new THREE.Group();
bod.add(mou);
pin(mou, 0.04, 0.72, 0.93);
put(mou, sph(0.33, 0.2, 0.07), basic(0x0b2f63));
put(mou, sph(0.2, 0.1, 0.05), basic(0xff7f9f), 0.02, -0.09, 0.05);
mou.rotation.x = 0.12;
for (const [x, y, rx, ry, tz] of [
  [-0.6, 1.38, 0.055, 0.3, -0.5],
  [-0.76, 0.78, 0.06, 0.25, 0.25],
]) {
  const z = Math.sqrt(Math.max(0.02, rAt(y) ** 2 - x * x)),
    m = put(
      bod,
      sph(rx, ry, 0.03),
      new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.85 }),
    );
  m.renderOrder = 4;
  m.rotation.set(0, Math.atan2(x, z), tz);
  pin(m, x * 1.01, y, z * 1.01);
}
const bubs = Array.from({ length: 7 }, (_, i) => {
  const m = put(bod, sph(1, 1, 1), new THREE.MeshBasicMaterial({ color: lin(0xd6f4ff) }));
  m.scale.setScalar(0.022 + 0.012 * (i % 3));
  return { m, a: i * 2.4, y: 0.3 + i * 0.27 };
});
function limb(r, p, c = BLUE) {
  const m = put(p, new THREE.CylinderGeometry(r, r, 1, 10), mat(c), 0, 0, 0, true);
  const h = put(m, new THREE.CylinderGeometry(r + 0.035, r + 0.035, 1, 10, 1, true), line);
  return m;
}
const UP = new THREE.Vector3(0, 1, 0),
  v1 = new THREE.Vector3(),
  v2 = new THREE.Vector3();
function span(m, a, b) {
  v1.copy(b).sub(a);
  const l = v1.length() || 0.001;
  m.position.copy(a).addScaledVector(v1, 0.5);
  m.scale.set(1, l, 1);
  m.quaternion.setFromUnitVectors(UP, v1.multiplyScalar(1 / l));
}
const legs = [-1, 1].map((s) => {
  const f = new THREE.Group();
  hero.add(f);
  ball(f, 0.17, 0.11, 0.26, 0x1c86dd, 0, 0.1, 0.07, 0.04);
  return { s, f, c: limb(0.09, hero), a: new THREE.Vector3(), b: new THREE.Vector3() };
});
const SEG = 8,
  ARM = (1.5 * SC) / (SEG - 1);
const arms = [-1, 1].map((s) => {
  const p = Array.from({ length: SEG }, () => ({ q: new THREE.Vector3(), o: new THREE.Vector3() })),
    c = [],
    hand = new THREE.Group();
  for (let i = 1; i < SEG; i++) {
    c.push(limb(0.052, scene));
    if (i < SEG - 1) ball(c[i - 1], 0.053, 0.053, 0.053, BLUE, 0, 0.5, 0, 0);
  }
  scene.add(hand);
  ball(hand, 0.095, 0.1, 0.075, BLUE, 0, 0, 0, 0.03);
  for (const [x, y] of [
    [-0.08, -0.1],
    [-0.025, -0.135],
    [0.035, -0.13],
    [0.095, -0.04],
  ])
    ball(hand, 0.034, 0.055, 0.034, BLUE, x, y, 0, 0.028);
  return { s, p, c, hand, ok: false };
});
const blob = put(
  scene,
  new THREE.CircleGeometry(0.6, 24).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0x26304a, transparent: true, opacity: 0.28, depthWrite: false }),
);
const DN = 70,
  spray = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), basic(0x58bff5), DN),
  dr = [];
spray.frustumCulled = false;
scene.add(spray);
function drip(x, y, z, vx, vy, vz, r, t = 1.1) {
  if (dr.length >= DN) dr.shift();
  dr.push({ x, y, z, vx, vy, vz, r, t });
}
function plop(x, y, z, n, v) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28;
    drip(
      x,
      y,
      z,
      Math.cos(a) * v * (0.5 + Math.random() * 0.5),
      v * (1.2 + Math.random()),
      Math.sin(a) * v * (0.5 + Math.random() * 0.5),
      0.05 + Math.random() * 0.05,
    );
  }
}

// длинные мягкие ручки: верёвка с опорой на землю
const LG = (c) => {
  const h = hgt(c.x, c.z);
  return P.floor - h > 0.8 &&
    !P.inw &&
    solids.some((w) => w.h <= P.floor + 0.1 && w.h > h + 0.5 && Math.hypot(c.x - w.x, c.z - w.z) < w.r)
    ? P.floor
    : h;
};
function size1() {
  return SC * (0.84 + 0.036 * (lvl ? 5 : water));
}
function rope(d) {
  const Z = size1(),
    sd = Math.sin(P.dir),
    cd = Math.cos(P.dir);
  for (const a of arms) {
    const s = a.s,
      ly = (LEG + 0.95 * st) * Z,
      X = P.x + s * 0.9 * cd * Z + bx * 0.1 * Z,
      Y = P.y + ly,
      Zz = P.z + -s * 0.9 * sd * Z + bz * 0.1 * Z;
    if (!a.ok || Math.hypot(a.p[0].q.x - X, a.p[0].q.y - Y, a.p[0].q.z - Zz) > 1.5) {
      a.ok = true;
      a.p.forEach((p, i) => {
        p.q.set(X + s * cd * 0.02 * i, Y - i * ARM * 0.9, Zz - s * sd * 0.02 * i);
        p.o.copy(p.q);
      });
    }
    const up =
        pour > 0.25 ||
        (lvl === 2
          ? done3 && time % 4 < 2
          : lvl
            ? fin2 > 0.1 && fin2 < 1
            : done && finale > 0.2 && finale < 1),
      wv = !up && P.ground && P.idle > 4 && P.idle % 9 < 2.2 && s > 0 && !calm,
      sw = Math.sin(phase) * s;
    a.p.forEach((p, i) => {
      if (!i) return;
      const q = p.q,
        x = q.x,
        y = q.y,
        z = q.z,
        f = 0.985;
      q.x += clamp((x - p.o.x) * f, -0.2, 0.2) + s * cd * 2.2 * d * d;
      q.y += clamp((y - p.o.y) * f, -0.25, 0.25) - 14 * d * d;
      q.z += clamp((z - p.o.z) * f, -0.2, 0.2) - s * sd * 2.2 * d * d;
      p.o.set(x, y, z);
      if ((up || wv) && i > SEG - 4) {
        q.y += 48 * d * d;
        const w = wv ? Math.sin(time * 12) * 26 : 0;
        q.x += s * cd * (8 + w) * d * d;
        q.z -= s * sd * (8 + w) * d * d;
      } else if (P.ground && P.idle === 0 && i > SEG - 3) {
        q.x += sd * sw * 26 * d * d;
        q.z += cd * sw * 26 * d * d;
      }
    });
    for (let n = 0; n < 10; n++) {
      a.p[0].q.set(X, Y, Zz);
      for (let i = 1; i < SEG; i++) {
        const u = a.p[i - 1].q,
          v = a.p[i].q;
        v1.copy(v).sub(u);
        const L = v1.length() || 0.001,
          e = (L - ARM) / L,
          w = i === 1 ? 0 : 0.5;
        u.addScaledVector(v1, e * w);
        v.addScaledVector(v1, -e * (1 - w));
      }
      for (let i = 1; i < SEG; i++) {
        const q = a.p[i].q,
          g = LG(q) + (i === SEG - 1 ? 0.1 : 0.055);
        if (q.y < g) q.y = g;
        const h = (q.y - P.y) / Z - LEG;
        if (h > 0 && h < 2.4) {
          const r = (rAt(h / st) + 0.09) * Z,
            dx = q.x - P.x,
            dz = q.z - P.z,
            D = Math.hypot(dx, dz) || 0.01;
          if (D < r) {
            q.x += (dx / D) * (r - D) * 0.5;
            q.z += (dz / D) * (r - D) * 0.5;
          }
        }
      }
    }
  }
}
