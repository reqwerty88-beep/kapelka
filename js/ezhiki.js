// Розовые ёжики

// ---- Розовые ёжики из игры про острова: гуляют по кругу, сбоку колются, сверху пружинят
const HOG = 0xff8fbd,
  HOGS = 0xd94f8f,
  hogs = [];
{
  const sg = new THREE.ConeGeometry(0.12, 0.5, 6).translate(0, 0.74, 0),
    dirs = [];
  for (let k = 0; k < 30; k++) {
    const y = 1 - (k / 29) * 1.12,
      a = k * 2.4,
      s = Math.sqrt(Math.max(0, 1 - y * y)),
      v = new THREE.Vector3(Math.cos(a) * s, y, Math.sin(a) * s);
    if (v.z > 0.5 && y < 0.78) continue;
    dirs.push(v);
  }
  const clear = (x, z, r) =>
    Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * 0.5236) * r, z + Math.sin(i * 0.5236) * r]).every(
      ([a, b]) =>
        Math.hypot(a - O, b) < 45 &&
        Math.hypot(a - O, b - 9) > 5 &&
        Math.hypot(a - O + 3.5, b - 3) > 3.5 &&
        !PONDS.some((p) => Math.hypot(p.x - a, p.z - b) < p.r + 1.2) &&
        !walls.some((w) => Math.hypot(w.x - a, w.z - b) < w.r + 1) &&
        !FL.some((f) => Math.hypot(f[0] - a, f[1] - b) < 1.3) &&
        !shrooms.some((m) => Math.hypot(m.x - a, m.z - b) < 2.2),
    );
  let O = 0;
  for (const [off, max] of [
    [0, 8],
    [LX, 14],
    [LX2, 19],
  ]) {
    O = off;
    for (let i = 0; i < 400 && hogs.length < max; i++) {
      const a = i * 2.4 + 0.5,
        R = 10 + 33 * Math.sqrt((i * 0.618 + 0.35) % 1),
        x = O + Math.cos(a) * R,
        z = Math.sin(a) * R,
        r = 2 + (i % 3) * 0.6;
      if (!clear(x, z, r) || hogs.some((h) => Math.hypot(h.cx - x, h.cz - z) < 13)) continue;
      const o = new THREE.Group(),
        b = new THREE.Group();
      scene.add(o);
      o.add(b);
      ball(b, 0.62, 0.55, 0.62, HOG, 0, 0.5, 0, 0.045);
      const sp = new THREE.InstancedMesh(sg, mat(HOGS), dirs.length),
        q = new THREE.Object3D();
      dirs.forEach((v, j) => {
        q.position.set(0, 0.47, 0);
        q.quaternion.setFromUnitVectors(UP, v);
        q.updateMatrix();
        sp.setMatrixAt(j, q.matrix);
      });
      sp.castShadow = true;
      b.add(sp);
      const ey = [-1, 1].map((s) => {
        const e = new THREE.Group();
        e.position.set(s * 0.2, 0.6, 0.55);
        b.add(e);
        put(e, sph(0.15, 0.18, 0.08), mat(WHITE));
        put(e, sph(0.07, 0.095, 0.05), flat, -s * 0.02, -0.01, 0.065);
        put(e, sph(0.025, 0.03, 0.02), basic(WHITE), -0.03, 0.04, 0.11);
        put(b, sph(0.09, 0.055, 0.03), basic(0xff5f97), s * 0.36, 0.4, 0.5);
        return e;
      });
      put(b, sph(0.075, 0.06, 0.06), flat, 0, 0.44, 0.65);
      const ft = [-1, 1].map((s) => ball(o, 0.15, 0.09, 0.2, HOGS, s * 0.26, 0.07, 0.12, 0.03));
      hogs.push({
        o,
        b,
        ey,
        ft,
        cx: x,
        cz: z,
        r,
        a: i,
        dir: i % 2 ? 1 : -1,
        x: 0,
        y: 0,
        z: 0,
        sq: 0,
        sv: 0,
        curl: 0,
      });
    }
  }
}
let ouch = 0,
  met = false;
function hogStep(d, oy) {
  ouch -= d;
  for (const h of hogs) {
    h.curl = Math.max(0, h.curl - d);
    if (!h.curl) h.a += (h.dir * d * 1.15) / h.r;
    h.x = h.cx + Math.cos(h.a) * h.r;
    h.z = h.cz + Math.sin(h.a) * h.r;
    h.y = hgt(h.x, h.z);
    h.sv += (-h.sq * 190 - h.sv * 7) * d;
    h.sq = clamp(h.sq + h.sv * d, -0.35, 0.6);
    const dx = P.x - h.x,
      dz = P.z - h.z,
      q = Math.hypot(dx, dz) || 0.01;
    if (q > 1.25 || P.y > h.y + 1.15 || P.y < h.y - 1) continue;
    if (P.vy < -1 && oy > h.y + 0.35) {
      P.y = Math.max(P.y, h.y + 0.9);
      P.vy = 12.5;
      P.boing = true;
      P.ground = false;
      P.coy = 0;
      h.sv += 9;
      h.curl = 2.2;
      sv += 5;
      ouch = 0.35;
      rumble(100, 0.6);
      sfx.boing();
    } else if (ouch <= 0) {
      ouch = 0.9;
      P.vx = (dx / q) * 9;
      P.vz = (dz / q) * 9;
      P.vy = 5.5;
      P.ground = false;
      P.coy = 0;
      P.boing = true;
      h.curl = 1.1;
      h.sv += 4;
      sv -= 3;
      rumble(160, 0.9);
      sfx.hurt();
      if (!met) {
        met = true;
        hint('Ой, колючий! А если прыгнуть на ёжика сверху, он подбросит.', 5);
      }
    }
  }
}
function hogDraw() {
  for (const h of hogs) {
    const c = h.curl > 0;
    h.o.position.set(h.x, h.y, h.z);
    h.o.rotation.y = Math.atan2(-Math.sin(h.a) * h.dir, Math.cos(h.a) * h.dir);
    h.b.scale.set(1 + h.sq * 0.5, 1 - h.sq, 1 + h.sq * 0.5);
    h.b.position.y = c ? -0.02 : 0.06 + Math.abs(Math.sin(time * 7 + h.cx)) * 0.05;
    h.b.rotation.z = c ? 0 : Math.sin(time * 7 + h.cx) * 0.06;
    h.ey.forEach((e) => (e.scale.y = c || (time + h.cx * 3 + 99) % 4 < 0.13 ? 0.12 : 1));
    h.ft.forEach((f, i) => {
      f.visible = !c;
      f.position.z = 0.12 + Math.sin(time * 7 + h.cx + i * Math.PI) * 0.13;
    });
  }
}
