// Земля всех уровней: высота холмов, пруды, катки

// ---- Земля: холмы, берег, пруды
const PONDS = [
  [12, -6, 4.6],
  [-20, 10, 4.2],
  [14, -32, 4.8],
  [LX + 14, 9, 4.6],
].map(([x, z, r]) => ({ x, z, r }));
const raw3 = (x, z) => {
  x -= LX2;
  const m = sm(58, 46, Math.hypot(x, z)),
    h =
      2.7 +
      1.2 * Math.sin(x * 0.07 + 2) * Math.cos(z * 0.08 - 0.4) +
      0.6 * Math.sin(x * 0.13 + z * 0.11) +
      7 * Math.exp(-((x - 26) ** 2 + (z + 30) ** 2) / 130) +
      6 * Math.exp(-((x + 30) ** 2 + (z - 26) ** 2) / 140);
  return h * m - 3.4 * (1 - m);
};
const ICE = [
  [22, 14, 7.5],
  [-6, 20, 5],
  [-14, -13, 5.5],
].map(([x, z, r]) => ({ x: x + LX2, z, r, y: raw3(x + LX2, z) }));
function raw(x, z) {
  if (x > 600) {
    let h = raw3(x, z);
    for (const p of ICE) h = mix(h, p.y, sm(p.r + 6, p.r + 0.3, Math.hypot(x - p.x, z - p.z)));
    return h;
  }
  if (x > 200) {
    x -= LX;
    const m = sm(58, 46, Math.hypot(x, z)),
      h =
        2.6 +
        1.5 * Math.sin(x * 0.085 - 1) * Math.cos(z * 0.07 + 0.6) +
        0.7 * Math.sin(x * 0.12 - z * 0.13) +
        9 * Math.exp(-((x - 24) ** 2 + (z + 26) ** 2) / 110);
    return h * m - 3.4 * (1 - m);
  }
  const m = sm(58, 46, Math.hypot(x, z)),
    h =
      2.4 +
      1.3 * Math.sin(x * 0.075 + 1) * Math.cos(z * 0.066) +
      0.8 * Math.sin(x * 0.14 + z * 0.1) +
      8 * Math.exp(-((x + 26) ** 2 + (z + 26) ** 2) / 120);
  return h * m - 3.4 * (1 - m);
}
PONDS.forEach((p) => (p.y = raw(p.x, p.z) - 0.1));
function hgt(x, z) {
  let h = raw(x, z);
  for (const p of PONDS) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < p.r + 7) {
      h = mix(h, p.y + 0.35, sm(p.r + 7, p.r + 1, d)) - 1.5 * sm(p.r + 0.4, p.r * 0.35, d);
    }
  }
  return h;
}
const DRY = lin(0xe0b866),
  LUSH = lin(0x6cc36a),
  SAND = lin(0xf6dfa4),
  ROCKC = lin(0x9fd37f);
const ground = new THREE.PlaneGeometry(128, 128, 128, 128).rotateX(-Math.PI / 2);
{
  const p = ground.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i)));
  ground.computeVertexNormals();
  ground.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
}
const gm = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
put(scene, ground, gm).receiveShadow = true;
const waterM = new THREE.MeshBasicMaterial({ color: lin(0x5cc4f5), transparent: true, opacity: 0.82 });
put(scene, new THREE.CircleGeometry(200, 48).rotateX(-Math.PI / 2), basic(0x4aa9e8), 0, -1.1, 0);
const rings = [];
for (const p of PONDS) {
  put(scene, new THREE.CircleGeometry(p.r + 0.5, 40).rotateX(-Math.PI / 2), waterM, p.x, p.y, p.z);
  for (let i = 0; i < 2; i++) {
    const r = put(
      scene,
      new THREE.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.6 }),
      p.x,
      p.y + 0.03,
      p.z,
    );
    rings.push({ r, p, o: i * 0.5 });
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + p.x,
      x = p.x + Math.cos(a) * (p.r + 0.5),
      z = p.z + Math.sin(a) * (p.r + 0.5);
    if (i % 3 === 2) continue;
    for (let k = 0; k < 3; k++) {
      const s = put(
        scene,
        new THREE.CylinderGeometry(0.04, 0.06, 1.7, 6),
        mat(0x4f9d57),
        x + k * 0.18 - 0.18,
        hgt(x, z) + 0.8,
        z + (k % 2) * 0.16,
        true,
      );
      s.rotation.z = (k - 1) * 0.12;
      ball(s, 0.09, 0.26, 0.09, 0x9b6a3c, 0, 0.9, 0, 0);
    }
  }
}
