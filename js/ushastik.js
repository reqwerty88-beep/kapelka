// Ушастик: как он выглядит и где стоит

// Ушастик из первой игры
function makeUsh() {
  const INK = 0x1b1512,
    flat = basic(INK),
    line = new THREE.MeshBasicMaterial({ color: flat.color, side: THREE.BackSide });
  // Герой: пропорции лица сняты с рисунка
  const hero = new THREE.Group(),
    body = new THREE.Group(),
    head = new THREE.Group();
  scene.add(hero);
  hero.add(body);
  hero.scale.setScalar(0.72);
  body.add(head);
  head.position.y = 1.5;
  ball(head, 1, 1.13, 0.9, SKIN, 0, 0, 0, 0.055);
  function face(u, v) {
    const e = new THREE.Group(),
      z = 0.9 * Math.sqrt(1 - u * u - (v / 1.13) ** 2);
    e.position.set(u, v, z);
    e.lookAt(u + u * 0.55, v + v * 0.4, z + z * 1.1);
    head.add(e);
    return e;
  }
  const eyes = [
    [-0.352, 0.04, 0.32, 0.376, 0.115, 0.155, -0.14],
    [0.605, 0.312, 0.155, 0.245, 0.062, 0.1, -0.07],
  ].map(([u, v, a, b, pa, pb, py]) => {
    const e = face(u, v);
    put(e, sph(a + 0.045, b + 0.045, 0.1), flat);
    put(e, sph(a, b, 0.15), mat(WHITE));
    e.userData.p = put(e, sph(pa, pb, 0.05), flat, 0, py, 0.125);
    return e;
  });
  const mouth = face(0.227, -0.488);
  put(mouth, sph(0.365, 0.345, 0.08), flat);
  put(mouth, sph(0.32, 0.3, 0.12), mat(WHITE));
  put(mouth, sph(0.19, 0.16, 0.05), flat, 0.03, -0.12, 0.085);
  put(mouth, sph(0.155, 0.13, 0.06), mat(PINK), 0.03, -0.13, 0.09);
  function plate(p, pts, col, depth, z) {
    const s = new THREE.Shape();
    pts.forEach((q, i) => (i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])));
    return put(p, new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), col, 0, 0, z, true);
  }
  const P2 = (a, px, py) => a.map(([x, y]) => [(x - px) / 625, (py - y) / 625]);
  function ear(px, py, out, inn) {
    const e = new THREE.Group();
    e.position.set((px - 1040) / 625, (925 - py) / 625, 0);
    head.add(e);
    const o = P2(out, px, py),
      cx = o.reduce((s, q) => s + q[0], 0) / o.length,
      cy = o.reduce((s, q) => s + q[1], 0) / o.length;
    plate(
      e,
      o.map(([x, y]) => [cx + (x - cx) * 1.2, cy + (y - cy) * 1.13]),
      flat,
      0.1,
      -0.05,
    );
    plate(e, o, mat(WHITE), 0.17, -0.085);
    plate(e, P2(inn, px, py), flat, 0.05, 0.05);
    return e;
  }
  const ears = [
    ear(
      600,
      560,
      [
        [720, 480],
        [650, 395],
        [520, 295],
        [415, 155],
        [375, 310],
        [357, 425],
        [400, 560],
        [470, 690],
        [600, 700],
      ],
      [
        [640, 480],
        [600, 425],
        [480, 330],
        [415, 300],
        [402, 375],
        [445, 470],
        [490, 650],
        [600, 640],
      ],
    ),
    ear(
      1560,
      620,
      [
        [1420, 500],
        [1485, 420],
        [1560, 280],
        [1605, 232],
        [1640, 110],
        [1720, 280],
        [1755, 500],
        [1735, 690],
        [1665, 830],
        [1540, 760],
      ],
      [
        [1480, 500],
        [1590, 350],
        [1652, 185],
        [1700, 340],
        [1722, 490],
        [1700, 640],
        [1650, 750],
        [1540, 700],
      ],
    ),
  ];
  const legs = [-1, 1].map((s) => {
    const l = new THREE.Group();
    l.position.set(s * 0.33, 0.62, 0);
    hero.add(l);
    stick3(l, 0, 0.1, 0, 0, -0.5, 0, 0.07);
    ball(l, 0.2, 0.12, 0.32, SKIN, 0, -0.5, 0.1, 0.045);
    return l;
  });
  const arms = [-1, 1].map((s) => {
    const l = new THREE.Group();
    l.position.set(s * 0.86, 1.25, 0.1);
    body.add(l);
    stick3(l, 0, 0, 0, s * 0.3, -0.32, 0.05, 0.06);
    ball(l, 0.15, 0.15, 0.15, SKIN, s * 0.34, -0.36, 0.05, 0.045);
    return l;
  });
  const tail = new THREE.Group();
  tail.position.set(0, 0.9, -0.75);
  body.add(tail);
  put(
    tail,
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        [
          [0, 0, 0.1],
          [0, -0.15, -0.35],
          [0.05, 0, -0.75],
          [0.1, 0.4, -0.85],
        ].map((a) => new THREE.Vector3(...a)),
      ),
      18,
      0.09,
      8,
    ),
    flat,
    0,
    0,
    0,
    true,
  );
  put(tail, sph(0.09, 0.09, 0.09), flat, 0.1, 0.4, -0.85);
  return { hero, body, ears, arms, tail, eyes };
}

const ush = makeUsh();
ush.hero.position.set(-3.5, hgt(-3.5, 3) + 0.05, 3);
walls.push(
  { x: -3.5, z: 3, r: 0.7, h: 99 },
  { x: LX2 - 3.5, z: 3, r: 0.7, h: 99 },
  { x: LX - 3.5, z: 3, r: 0.7, h: 99 },
);
