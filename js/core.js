// Основа: сцена, камера, свет, цвета и помощники для сборки фигур

const $ = (i) => document.getElementById(i);
function fail() {
  $('txt').textContent = 'Не получилось запустить 3D. Обнови страницу или открой её в другом браузере.';
  $('ok').hidden = true;
  $('msg').hidden = false;
}
const INK = 0x0a3f7a,
  SKIN = 0xd6c986,
  WHITE = 0xffffff,
  PINK = 0xe487a8,
  LX = 400,
  LX2 = 800;
let lvl = 0;
const OX = () => lvl * 400;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  sm = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, k) => a + (b - a) * k,
  angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
let ren;
try {
  ren = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true });
} catch (e) {
  fail();
  throw e;
}
ren.setPixelRatio(Math.min(2, devicePixelRatio || 1));
ren.outputEncoding = THREE.sRGBEncoding;
ren.shadowMap.enabled = true;
const lin = (c) => new THREE.Color(c).convertSRGBToLinear();
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffe2ae);
scene.fog = new THREE.Fog(0xffe2ae, 34, 92);
const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 220);
const hemi = new THREE.HemisphereLight(0xffffff, 0xe2c79a, 0.62);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, 0.6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
sun.shadow.bias = -0.003;
scene.add(sun, sun.target);
const ramp = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.LuminanceFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;
const mats = {};
const mat = (c) =>
  (mats[c] ??= new THREE.MeshToonMaterial({
    color: new THREE.Color(c).convertSRGBToLinear(),
    gradientMap: ramp,
  }));
const basics = {},
  basic = (c) =>
    (basics[c] ??= new THREE.MeshBasicMaterial({ color: new THREE.Color(c).convertSRGBToLinear() }));
const line = new THREE.MeshBasicMaterial({
    color: new THREE.Color(INK).convertSRGBToLinear(),
    side: THREE.BackSide,
  }),
  flat = new THREE.MeshBasicMaterial({ color: line.color });
function put(p, geo, m, x = 0, y = 0, z = 0, shadow) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = !!shadow;
  p.add(o);
  return o;
}
const sph = (a, b, c) => new THREE.SphereGeometry(1, 28, 20).scale(a, b, c);
// шар с чёрным контуром, как в рисунке
function ball(p, a, b, c, col, x, y, z, o = 0.05) {
  const m = put(p, sph(a, b, c), mat(col), x, y, z, true);
  if (o) put(m, sph(a + o, b + o, c + o), line);
  return m;
}
function stick3(p, x1, y1, z1, x2, y2, z2, r) {
  const a = new THREE.Vector3(x1, y1, z1),
    b = new THREE.Vector3(x2, y2, z2),
    m = put(p, new THREE.CylinderGeometry(r, r, a.distanceTo(b), 10), flat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
  return m;
}

const own = (c) => new THREE.MeshToonMaterial({ color: lin(c), gradientMap: ramp });
