// A+ 3D 아바타 프로토타입
// 기본 도형만으로 만든 비율·연출 확인용 모델입니다. 실제 제작에서는 리깅된 메시로 바뀝니다.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

const U = 0.24; // 머리 1단위(m). 전체 키 = 7.5U = 1.8m

const PRESETS = [
  { id: 'B1', label: '슬림',      shoulder: 0.92, chest: 0.90, waist: 0.85, hip: 0.90, limb: 0.90 },
  { id: 'B2', label: '기본',      shoulder: 1.00, chest: 1.00, waist: 1.00, hip: 1.00, limb: 1.00 },
  { id: 'B3', label: '곡선',      shoulder: 0.95, chest: 1.05, waist: 0.92, hip: 1.15, limb: 1.02 },
  { id: 'B4', label: '어깨 넓음', shoulder: 1.12, chest: 1.08, waist: 1.02, hip: 0.98, limb: 1.06 },
  { id: 'B5', label: '플러스',    shoulder: 1.08, chest: 1.18, waist: 1.25, hip: 1.22, limb: 1.20 },
];
const SKINS = ['#F3D4C0', '#E8BB9A', '#C68E6B', '#8D5A3C', '#5C3A26'];
const SHIRTS = [
  { id: 'white',  label: '화이트',          color: '#F4F2EE' },
  { id: 'stripe', label: '네이비 스트라이프', color: '#F4F2EE', stripe: '#1F2A44' },
  { id: 'sky',    label: '스카이',          color: '#A9C4DE' },
  { id: 'black',  label: '블랙',            color: '#2B2B2D' },
];
const PANTS = [
  { id: 'charcoal', label: '차콜',  color: '#3A3A3C' },
  { id: 'beige',    label: '베이지', color: '#C9B79C' },
  { id: 'cream',    label: '크림',  color: '#ECE4D6' },
  { id: 'olive',    label: '올리브', color: '#6B6B4E' },
];

const state = { preset: 'B2', skin: SKINS[1], shirt: 'stripe', pants: 'charcoal', cage: false, spin: true, grid: false };

// ---------- 장면 ----------
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping; // 옷 색 왜곡이 적은 톤매핑
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#ECEAE6');
scene.fog = new THREE.Fog('#ECEAE6', 7, 16);

const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
camera.position.set(0, 1.05, 5.2);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.92, 0);
controls.enableDamping = true;
controls.minDistance = 1.6;
controls.maxDistance = 9;
controls.maxPolarAngle = Math.PI * 0.53;
controls.enablePan = false;

// 뉴트럴 스튜디오 조명
scene.add(new THREE.HemisphereLight('#FFFFFF', '#D9D3C9', 1.25));
const key = new THREE.DirectionalLight('#FFF6EC', 2.3);
key.position.set(2.2, 4.2, 3.0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -1.5; key.shadow.camera.right = 1.5;
key.shadow.camera.top = 2.4; key.shadow.camera.bottom = -0.5;
key.shadow.radius = 6;
key.shadow.bias = -0.0005;
scene.add(key);
const fill = new THREE.DirectionalLight('#EEF2FF', 0.7);
fill.position.set(-3, 2, 1.5);
scene.add(fill);
const rim = new THREE.DirectionalLight('#FFFFFF', 0.9);
rim.position.set(0, 3, -4);
scene.add(rim);

// 받침대와 바닥
const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: '#ECEAE6', roughness: 1 }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.06;
floor.receiveShadow = true;
scene.add(floor);
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.62, 0.64, 0.06, 64),
  new THREE.MeshStandardMaterial({ color: '#F3F1ED', roughness: 0.95 })
);
pedestal.position.y = -0.03;
pedestal.receiveShadow = true;
pedestal.castShadow = true;
scene.add(pedestal);

// ---------- 재질 ----------
function matte(color) { return new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 }); }
function stripeTexture(base, line) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 64);
  g.fillStyle = line;
  for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 9, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 1);
  t.anisotropy = 8;
  return t;
}
function fabric(def, repeatU = 10) {
  const m = new THREE.MeshStandardMaterial({ color: def.stripe ? '#FFFFFF' : def.color, roughness: 0.86, metalness: 0 });
  if (def.stripe) { m.map = stripeTexture(def.color, def.stripe); m.map.repeat.set(repeatU, 1); }
  return m;
}

// ---------- 도형 도우미 ----------
const v = (x, y, z = 0) => new THREE.Vector3(x * U, y * U, z * U);

function lathe(profile, depth, mat, segments = 56) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.001) * U, y * U));
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.scale(1, 1, depth);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// a에서 b까지 굵기가 변하는 원기둥 + 양끝 구 (팔다리)
function segment(a, b, ra, rb, mat, caps = true) {
  const g = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rb * U, ra * U, len, 32, 1, true), mat);
  cyl.position.copy(a).addScaledVector(dir, 0.5);
  cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  cyl.castShadow = cyl.receiveShadow = true;
  g.add(cyl);
  if (caps) {
    for (const [p, r] of [[a, ra], [b, rb]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r * U, 24, 16), mat);
      s.position.copy(p);
      s.castShadow = true;
      g.add(s);
    }
  }
  return g;
}

function ellipsoid(r, sx, sy, sz, pos, mat) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r * U, 40, 28), mat);
  m.scale.set(sx, sy, sz);
  m.position.copy(pos);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// ---------- 몸 치수 (머리 단위) ----------
function bodyProfile(p) {
  // [반지름, 높이]. 단면은 깊이 0.62 비율의 타원
  return [
    [0.50 * p.hip, 3.72],
    [0.80 * p.hip, 4.10],
    [0.66 * p.waist, 4.75],
    [0.80 * p.chest, 5.50],
    [0.86 * Math.max(p.chest, p.shoulder), 5.88],
    [0.78 * p.shoulder, 6.12],
    [0.42, 6.28],
    [0.22, 6.34],
  ];
}
const offset = (profile, d, from = -Infinity, to = Infinity) =>
  profile.filter(([, y]) => y >= from && y <= to).map(([r, y]) => [r + d, y]);

function radiusAt(profile, y) {
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i], [r1, y1] = profile[i + 1];
    if (y >= y0 && y <= y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0));
  }
  return profile[profile.length - 1][0];
}

// ---------- 아바타 생성 ----------
let avatar = null;
let cageMesh = null;
let gridLines = null;

function build() {
  if (avatar) { scene.remove(avatar); avatar.traverse(o => { o.geometry?.dispose(); }); }
  const p = PRESETS.find(x => x.id === state.preset);
  const skin = matte(state.skin);
  const shirtDef = SHIRTS.find(s => s.id === state.shirt);
  const pantsDef = PANTS.find(s => s.id === state.pants);
  const shirt = fabric(shirtDef, 10);
  const sleeve = fabric(shirtDef, 3);
  const pants = fabric(pantsDef);
  const hair = matte('#2B1E16');
  const dark = new THREE.MeshStandardMaterial({ color: '#2A2522', roughness: 0.6 });
  const leather = new THREE.MeshStandardMaterial({ color: '#4A2F22', roughness: 0.32, metalness: 0 }); // 광택은 옷 소재에만
  const DEPTH = 0.62;

  const g = new THREE.Group();
  const body = bodyProfile(p);

  // 몸통 (셔츠·바지에 대부분 가려짐)
  g.add(lathe(body, DEPTH, skin));

  // 목·머리
  g.add(segment(v(0, 6.2), v(0, 6.62), 0.2, 0.18, skin));
  const headPos = v(0, 7.0);
  g.add(ellipsoid(0.5, 0.84, 1.0, 0.92, headPos, skin));
  for (const s of [-1, 1]) g.add(ellipsoid(0.1, 0.6, 1, 0.8, v(s * 0.43, 6.98, 0), skin)); // 귀

  // 헤어 (윗머리 + 뒷머리)
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.535 * U, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.5), hair);
  cap.scale.set(0.86, 1.0, 0.95);
  cap.position.copy(headPos).add(v(0, 0.02, -0.02));
  cap.rotation.x = -0.32;
  cap.castShadow = true;
  g.add(cap);
  g.add(ellipsoid(0.47, 0.88, 0.72, 0.6, v(0, 6.95, -0.2), hair));

  // 얼굴: 작은 눈, 눈썹, 입 (단순화)
  const zFace = 0.5 * 0.92 - 0.015;
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045 * U, 16, 12), dark);
    eye.position.copy(v(s * 0.16, 6.98, zFace - 0.04));
    g.add(eye);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.014 * U, 0.12 * U, 4, 8), hair);
    brow.rotation.z = Math.PI / 2 + s * 0.12;
    brow.position.copy(v(s * 0.17, 7.13, zFace - 0.06));
    g.add(brow);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07 * U, 0.012 * U, 8, 24, Math.PI * 0.8), new THREE.MeshStandardMaterial({ color: '#8E4E45', roughness: 0.8 }));
  mouth.rotation.z = Math.PI + Math.PI * 0.1;
  mouth.position.copy(v(0, 6.78, zFace - 0.08));
  g.add(mouth);
  g.add(ellipsoid(0.05, 0.8, 1, 0.9, v(0, 6.88, zFace - 0.01), skin)); // 코 (아주 작게)

  // 팔
  for (const s of [-1, 1]) {
    const armX = Math.max(0.92 * p.shoulder, 0.80 * p.hip + 0.22 * p.limb);
    const S = v(s * 0.92 * p.shoulder, 5.98);
    const E = v(s * (armX + 0.06), 4.95, -0.06);
    const W = v(s * (armX + 0.08), 3.98, 0.05);
    const ru = 0.17 * p.limb, re = 0.135 * p.limb, rw = 0.1 * p.limb;
    g.add(segment(S, E, ru, re, skin));
    g.add(segment(E, W, re, rw, skin));
    g.add(ellipsoid(0.13, 0.75, 1.5, 0.55, W.clone().add(v(0, -0.22, 0.01)), skin)); // 손
    // 셔츠 소매 (케이지: 팔 + 0.055)
    const C = W.clone().add(v(0, 0.12, 0));
    g.add(segment(S, E, ru + 0.07, re + 0.06, sleeve));
    g.add(segment(E, C, re + 0.06, rw + 0.055, sleeve, false));
    g.add(segment(C, C.clone().add(v(0, 0.12, 0)), rw + 0.07, rw + 0.07, shirt, false)); // 커프스
  }

  // 다리
  const legs = [];
  for (const s of [-1, 1]) {
    const H = v(s * 0.36 * p.hip, 3.92);
    const K = v(s * 0.32 * p.hip, 2.05, 0.02);
    const A = v(s * 0.28, 0.32);
    g.add(segment(H, K, 0.3 * p.limb * Math.sqrt(p.hip), 0.19 * p.limb, skin));
    g.add(segment(K, A, 0.2 * p.limb, 0.11 * p.limb, skin));
    legs.push({ s, H, A });
    // 로퍼
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.13 * U, 0.36 * U, 8, 16), leather);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1, 1, 0.62);
    shoe.position.copy(v(s * 0.28, 0.12, 0.14));
    shoe.castShadow = true;
    g.add(shoe);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.25 * U, 0.04 * U, 0.6 * U), dark);
    sole.position.copy(v(s * 0.28, 0.02, 0.14));
    g.add(sole);
  }

  // 와이드 슬랙스: 허리~엉덩이 케이지 + 일자로 넓게 떨어지는 다리
  const pantsTop = offset(body, 0.06, 3.7, 4.8);
  g.add(lathe([[0.42 * p.hip, 3.55], ...pantsTop], DEPTH, pants));
  for (const { s, H } of legs) {
    const top = H.clone().add(v(0, 0.05, 0));
    const hem = v(s * 0.36 * p.hip, 0.4, 0.03); // 발목 기장: 로퍼가 보이게
    const rTop = 0.44 * Math.max(p.hip, p.limb);
    g.add(segment(hem, top, 0.4 * p.limb, rTop, pants, false));
  }
  const belt = new THREE.Mesh(new THREE.TorusGeometry((radiusAt(body, 4.78) + 0.075) * U, 0.035 * U, 10, 56), dark);
  belt.scale.set(1, DEPTH, 1);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 4.78 * U;
  g.add(belt);

  // 셔츠: 몸통 케이지 + 0.07 (밑단은 바지 안으로)
  g.add(lathe(offset(body, 0.07, 4.4, 6.34).concat([[0.3, 6.38]]), DEPTH, shirt));
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.27 * U, 0.055 * U, 10, 40), shirt);
  collar.scale.set(1, 0.8, 1);
  collar.rotation.x = Math.PI / 2 - 0.25;
  collar.position.copy(v(0, 6.36, 0.03));
  collar.castShadow = true;
  g.add(collar);
  // 앞여밈과 단추
  const placketMat = new THREE.MeshStandardMaterial({ color: shirtDef.color, roughness: 0.86 });
  for (let y = 4.9; y <= 6.1; y += 0.3) {
    const z = (radiusAt(body, y) + 0.07) * DEPTH + 0.005;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 * U, 10, 8), new THREE.MeshStandardMaterial({ color: '#E9E4DA', roughness: 0.4 }));
    b.scale.z = 0.4;
    b.position.copy(v(0, y, z));
    g.add(b);
  }
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.12 * U, 1.5 * U, 0.02 * U), placketMat);
  placket.position.copy(v(0, 5.5, (radiusAt(body, 5.5) + 0.07) * DEPTH - 0.005));
  g.add(placket);

  // 케이지 보기
  cageMesh = lathe(offset(body, 0.07), DEPTH, new THREE.MeshBasicMaterial({ color: '#2F7BF6', wireframe: true, transparent: true, opacity: 0.35 }), 28);
  cageMesh.castShadow = false;
  cageMesh.visible = state.cage;
  g.add(cageMesh);

  avatar = g;
  scene.add(g);
  updateGrid();
}

function updateGrid() {
  if (gridLines) { scene.remove(gridLines); gridLines.geometry.dispose(); }
  const pts = [];
  for (let i = 0; i <= 7.5; i += (i === 7 ? 0.5 : 1)) { pts.push(-0.9, i * U, 0.5, 0.9, i * U, 0.5); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  gridLines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#B0AAA0' }));
  gridLines.visible = state.grid;
  scene.add(gridLines);
}

// ---------- UI ----------
function chips(el, items, key, render) {
  el.innerHTML = '';
  for (const it of items) {
    const b = document.createElement('button');
    render(b, it);
    b.setAttribute('aria-pressed', String(state[key] === (it.id ?? it)));
    b.addEventListener('click', () => {
      state[key] = it.id ?? it;
      [...el.children].forEach(c => c.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      build();
    });
    el.appendChild(b);
  }
}
chips(document.getElementById('presets'), PRESETS, 'preset', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('skins'), SKINS, 'skin', (b, it) => { b.className = 'sw'; b.style.background = it; b.title = it; b.setAttribute('aria-label', '피부톤 ' + it); });
chips(document.getElementById('shirts'), SHIRTS, 'shirt', (b, it) => {
  b.className = 'sw'; b.title = it.label; b.setAttribute('aria-label', it.label);
  b.style.background = it.stripe ? `repeating-linear-gradient(90deg, ${it.stripe} 0 3px, ${it.color} 3px 9px)` : it.color;
});
chips(document.getElementById('pants'), PANTS, 'pants', (b, it) => { b.className = 'sw'; b.style.background = it.color; b.title = it.label; b.setAttribute('aria-label', it.label); });
document.getElementById('cage').addEventListener('change', e => { state.cage = e.target.checked; if (cageMesh) cageMesh.visible = state.cage; });
document.getElementById('spin').addEventListener('change', e => { state.spin = e.target.checked; });
document.getElementById('grid').addEventListener('change', e => { state.grid = e.target.checked; if (gridLines) gridLines.visible = state.grid; });

// URL 파라미터로 초기 상태 지정 (예: ?preset=B5&shirt=black&spin=0)
const q = new URLSearchParams(location.search);
for (const k of ['preset', 'shirt', 'pants']) if (q.get(k)) state[k] = q.get(k);
if (q.get('spin') === '0') { state.spin = false; document.getElementById('spin').checked = false; }
if (q.get('cage') === '1') { state.cage = true; document.getElementById('cage').checked = true; }
if (q.get('angle')) { const a = parseFloat(q.get('angle')) * Math.PI / 180; camera.position.set(Math.sin(a) * 5.2, 1.05, Math.cos(a) * 5.2); }
for (const id of ['presets', 'shirts', 'pants']) {
  const key = id === 'presets' ? 'preset' : id === 'shirts' ? 'shirt' : 'pants';
  const list = id === 'presets' ? PRESETS : id === 'shirts' ? SHIRTS : PANTS;
  [...document.getElementById(id).children].forEach((c, i) => c.setAttribute('aria-pressed', String(list[i].id === state[key])));
}

// ---------- 루프 ----------
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();
build();

renderer.setAnimationLoop(() => {
  if (state.spin && avatar) avatar.rotation.y += 0.004;
  controls.update();
  renderer.render(scene, camera);
});
window.__avatarReady = true;
