// A+ 3D 아바타 프로토타입
// 기본 도형만으로 만든 비율·연출 확인용 모델입니다. 실제 제작에서는 리깅된 메시로 바뀝니다.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { EffectComposer } from './vendor/addons/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/addons/postprocessing/RenderPass.js';
import { GTAOPass } from './vendor/addons/postprocessing/GTAOPass.js';
import { OutputPass } from './vendor/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from './vendor/addons/exporters/GLTFExporter.js';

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
  { id: 'oat',    label: '오트밀',          color: '#D9CCB6' },
  { id: 'sage',   label: '세이지',          color: '#A7B39E' },
];
const PANTS = [
  { id: 'charcoal', label: '차콜',  color: '#3A3A3C' },
  { id: 'beige',    label: '베이지', color: '#C9B79C' },
  { id: 'cream',    label: '크림',  color: '#ECE4D6' },
  { id: 'olive',    label: '올리브', color: '#6B6B4E' },
  { id: 'indigo',   label: '인디고', color: '#34476B' },
  { id: 'black',    label: '블랙',  color: '#232325' },
];
const OUTER_COLORS = [
  { id: 'camel', label: '카멜',  color: '#B8875A' },
  { id: 'black', label: '블랙',  color: '#262628' },
  { id: 'navy',  label: '네이비', color: '#2A3247' },
  { id: 'gray',  label: '그레이', color: '#8C8B87' },
];
// 옷 템플릿: 슬롯마다 형태(템플릿)와 색을 따로 고른다
const TOPS    = [ { id: 'shirt', label: '셔츠' }, { id: 'tee', label: '티셔츠' }, { id: 'knit', label: '니트' } ];
const OUTERS  = [ { id: 'none', label: '없음' }, { id: 'blazer', label: '블레이저' }, { id: 'trench', label: '트렌치' } ];
const DRESSES = [ { id: 'none', label: '없음' }, { id: 'shirt', label: '셔츠 원피스' }, { id: 'knit', label: '니트 원피스' } ];
const DRESS_COLORS = [
  { id: 'khaki',    label: '카키',    color: '#9C8C6E' },
  { id: 'navy',     label: '네이비',  color: '#2C3550' },
  { id: 'cream',    label: '크림',    color: '#ECE4D6' },
  { id: 'black',    label: '블랙',    color: '#262628' },
  { id: 'burgundy', label: '버건디',  color: '#6E2E35' },
];
const BOTTOMS = [ { id: 'wide', label: '와이드 슬랙스' }, { id: 'denim', label: '스트레이트 데님' }, { id: 'skirt', label: '플리츠 스커트' } ];
const SHOES   = [ { id: 'loafer', label: '로퍼' }, { id: 'sneaker', label: '스니커즈' }, { id: 'boots', label: '앵클 부츠' } ];

const HAIRS = [
  { id: 'short', label: '숏컷' },
  { id: 'bob',   label: '단발' },
  { id: 'long',  label: '긴 머리' },
  { id: 'bun',   label: '올림머리' },
];
const HAIR_COLORS = ['#2B1E16', '#141414', '#4A2E1E', '#7A6656', '#C9A56A'];
const EYES = [ { id: 'round', label: '둥근 눈' }, { id: 'narrow', label: '가는 눈' }, { id: 'happy', label: '웃는 눈' } ];
const BROWS = [ { id: 'straight', label: '일자' }, { id: 'arch', label: '아치' }, { id: 'angled', label: '각진' } ];
const EYE_SIZES = [ { id: 'S', label: '작게', k: 0.85 }, { id: 'M', label: '보통', k: 1 }, { id: 'L', label: '크게', k: 1.2 } ];
const FACES = [ { id: 'round', label: '둥근형' }, { id: 'oval', label: '계란형' }, { id: 'square', label: '각진형' } ];
const LIPS = [ { id: 'natural', label: '내추럴', color: '#9A5148' }, { id: 'coral', label: '코랄', color: '#D06A5A' },
  { id: 'rose', label: '로즈', color: '#B4505E' }, { id: 'nude', label: '누드', color: '#B07A6E' } ];
const EXPRS = [ { id: 'basic', label: '기본' }, { id: 'smile', label: '미소' }, { id: 'chic', label: '시크' } ];

const state = { preset: 'B2', skin: SKINS[1], shirt: 'stripe', pants: 'charcoal', cage: false, spin: true, grid: false,
  hair: 'bob', hairColor: HAIR_COLORS[0], eye: 'round', expr: 'basic', blush: true, faceCam: false, face: 'oval', lip: 'natural', brow: 'arch', eyeSize: 'M', freckles: false,
  top: 'shirt', outer: 'none', outerColor: 'camel', bottom: 'wide', shoes: 'loafer', dress: 'none', dressColor: 'khaki', ao: true };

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
scene.add(new THREE.HemisphereLight('#FFFFFF', '#D9D3C9', 0.95));
// 스튜디오 반사 환경: 가죽 신발·단추·버클에 부드러운 반사, 옷에는 사방에서 오는 은은한 빛
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;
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
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// 소재: cotton(기본), knit(골지), denim(능직), wool(약간 부드러운 광)
function fabric(def, repeatU = 10, kind = 'cotton') {
  const rough = { cotton: 0.86, knit: 0.97, denim: 0.9, wool: 0.78 }[kind];
  // 니트·울은 가장자리에 부드러운 솜털 광(sheen)을 줌. 코튼·데님은 그대로
  const soft = kind === 'knit' || kind === 'wool';
  const m = soft
    ? new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: rough, metalness: 0, sheen: kind === 'knit' ? 0.6 : 0.35, sheenRoughness: 0.8,
        sheenColor: new THREE.Color(def.color).lerp(new THREE.Color('#FFFFFF'), 0.5) })
    : new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: rough, metalness: 0 });
  if (def.stripe) {
    m.map = stripeTexture(def.color, def.stripe); m.map.repeat.set(repeatU, 1);
  } else if (kind === 'knit') {
    m.map = canvasTexture(64, 16, (g, w, h) => {
      g.fillStyle = def.color; g.fillRect(0, 0, w, h);
      g.fillStyle = shade(def.color, 0.86);
      for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 3, h);
    });
    m.map.repeat.set(repeatU * 3, 1);
  } else if (kind === 'denim') {
    m.map = canvasTexture(64, 64, (g, w, h) => {
      g.fillStyle = def.color; g.fillRect(0, 0, w, h);
      g.strokeStyle = shade(def.color, 1.22); g.lineWidth = 2;
      for (let x = -h; x < w; x += 6) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); }
    });
    m.map.repeat.set(4, 6);
  } else {
    m.color.set(def.color);
  }
  // 결(범프): 가까이서 볼 때 소재가 읽히게. 니트는 골, 데님은 사선 능직, 울은 고운 잡결
  const bump = {
    knit:  [64, 16, (g, w, h) => { for (let x = 0; x < w; x++) { const t = 0.5 + 0.5 * Math.cos((x % 8) / 8 * Math.PI * 2); g.fillStyle = `rgb(${t * 255 | 0},${t * 255 | 0},${t * 255 | 0})`; g.fillRect(x, 0, 1, h); } }, [repeatU * 3, 1], 1.2],
    denim: [64, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 2; for (let x = -h; x < w; x += 6) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } }, [4, 6], 0.5],
    wool:  [64, 64, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const n = 110 + Math.random() * 40; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, [10, 10], 0.35],
  }[kind];
  if (bump) {
    m.bumpMap = canvasTexture(bump[0], bump[1], bump[2]);
    m.bumpMap.colorSpace = THREE.NoColorSpace;
    m.bumpMap.repeat.set(...bump[3]);
    m.bumpScale = bump[4];
  }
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
// folds: { at, width, amp, n } → at(0=a 끝, 1=b 끝) 근처에 고리 모양 주름. 각도마다 세기를 달리해 기계적으로 보이지 않게
function segment(a, b, ra, rb, mat, caps = true, folds = null) {
  const g = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(rb * U, ra * U, len, 32, folds ? 40 : 1, true);
  if (folds) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const t = y / len + 0.5, th = Math.atan2(z, x);
      const bump = Math.exp(-(((t - folds.at) / folds.width) ** 2));
      const f = 1 + folds.amp * bump * Math.sin(t * folds.n * Math.PI * 2 + th * 0.6) * (0.65 + 0.35 * Math.cos(th * 2 + t * 9));
      pos.setX(i, x * f); pos.setZ(i, z * f);
    }
    geo.computeVertexNormals();
  }
  const cyl = new THREE.Mesh(geo, mat);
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

// 열린 lathe: 앞여밈 틈(gap, 라디안)과 주름(ripple)을 높이에 따라 바꿀 수 있는 회전체 (아우터, 스커트)
function shapedLathe(profile, depth, mat, { gap = () => 0, ripple = () => 0, folds = 16, segments = 72 } = {}) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.001) * U, y * U));
  const geo = new THREE.LatheGeometry(pts, segments);
  const pos = geo.attributes.position, n = pts.length;
  for (let k = 0; k < pos.count; k++) {
    const i = Math.floor(k / n), j = k % n;
    const y = pts[j].y / U, gp = gap(y);
    const phi = gp + (i / segments) * (Math.PI * 2 - 2 * gp);
    const r = pts[j].x * (1 + ripple(y) * Math.cos(phi * folds));
    pos.setXYZ(k, r * Math.sin(phi), pts[j].y, r * Math.cos(phi) * depth);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  if (gap(4.5) > 0 || gap(6) > 0) mat.side = THREE.DoubleSide;
  m.castShadow = m.receiveShadow = true;
  return m;
}

// 몸 표면 위 띠 (라펠). phiIn~phiOut 사이, 안쪽 끝을 더 띄워서 접힌 것처럼 보이게
// 옷 가장자리 테두리: 단면 가장자리(φ: gap ~ 2π-gap)를 따라 가는 관. 밑단에 두께감을 줌
function hemRim(y, r, mat, { gap = 0, ripple = 0, folds = 16, tube = 0.016, depth = 0.62 } = {}) {
  const N = 120, pts = [];
  for (let i = 0; i <= N; i++) {
    if (gap === 0 && i === N) break;
    const phi = gap + (i / N) * (Math.PI * 2 - 2 * gap);
    const rr = r * (1 + ripple * Math.cos(phi * folds)) * U;
    pts.push(new THREE.Vector3(rr * Math.sin(phi), y * U, rr * Math.cos(phi) * depth));
  }
  const closed = gap === 0;
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), N, tube * U, 6, closed), mat);
  m.castShadow = true;
  return m;
}
// 원통(바짓단·소맷단) 끝 테두리
function cuffRim(center, r, mat, tube = 0.014) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r * U, tube * U, 6, 40), mat);
  m.rotation.x = Math.PI / 2;
  m.position.copy(center);
  return m;
}

function lapelStrip(y0, y1, phiIn, phiOut, rAt, depth, mat, side) {
  const steps = 16, verts = [], idx = [], uvs = [];
  for (let k = 0; k <= steps; k++) {
    const y = y0 + (y1 - y0) * k / steps, r = rAt(y);
    for (const [phi, lift] of [[phiIn(y), 0.045], [phiOut(y), 0.008]]) {
      const ph = side * phi, rr = (r + lift) * U;
      verts.push(rr * Math.sin(ph), y * U, rr * Math.cos(ph) * depth);
      uvs.push(lift > 0.02 ? 0 : 1, k / steps); // 줄무늬·결이 깃에도 이어지게
    }
    if (k < steps) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.material.side = THREE.DoubleSide;
  m.castShadow = true;
  return m;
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

// ---------- 머리 ----------
// 머리는 중심 (0, 7.0U), 반지름 a=0.42(좌우) b=0.5(위아래) c=0.46(앞뒤)인 타원체
const HEAD = { y: 7.0, a: 0.42, b: 0.5, c: 0.46 };

// 얼굴 표면 위의 점과 바깥 방향(법선)
// 얼굴형: 눈 아래부터 턱까지 가로·앞뒤 폭을 줄이는 비율 (y는 머리 단위)
function faceWidth(y) {
  const t = Math.min(1, Math.max(0, (HEAD.y - 0.05 - y) / 0.45)); // 0: 눈 높이, 1: 턱 끝
  if (state.face === 'oval') return 1 - 0.3 * t ** 1.6;              // 턱으로 갈수록 갸름하게
  if (state.face === 'square') return 1 + 0.03 * t - 0.16 * t ** 4;  // 턱선까지 폭 유지, 끝만 줄임
  return 1 - 0.06 * t * t;                                           // 둥근형
}
function headGeometry() {
  const geo = new THREE.SphereGeometry(0.5 * U, 64, 48);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const yHead = HEAD.y + pos.getY(i) / U;
    const w = faceWidth(yHead);
    pos.setX(i, pos.getX(i) * w);
    pos.setZ(i, pos.getZ(i) * (0.5 + 0.5 * w)); // 앞뒤는 절반만 줄여서 턱이 납작해지지 않게
  }
  geo.computeVertexNormals();
  // 피부 혈색: 볼·코끝·귀 쪽을 따뜻하게 (스티커처럼 보이는 원 대신 피부에 번지게)
  const col = new Float32Array(pos.count * 3);
  const warm = state.blush ? 0.55 : 0.18;
  const spots = [[-0.25, 6.86, 1], [0.25, 6.86, 1], [0, 6.87, 0.6], [0, 6.62, 0.25]]; // 볼, 볼, 코, 턱
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / U * (HEAD.a / 0.5), y = HEAD.y + pos.getY(i) / U, z = pos.getZ(i);
    let w = 0;
    if (z > 0) for (const [sx, sy, k] of spots) w += k * Math.exp(-(((x - sx) / 0.11) ** 2 + ((y - sy) / 0.075) ** 2));
    w = Math.min(1, w) * warm;
    col[i * 3] = 1; col[i * 3 + 1] = 1 - 0.2 * w; col[i * 3 + 2] = 1 - 0.18 * w;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

function surf(x, y) {
  const dy = y - HEAD.y;
  const w = faceWidth(y), wz = 0.5 + 0.5 * w;
  const x0 = x / w;
  const k = Math.max(0, 1 - (x0 / HEAD.a) ** 2 - (dy / HEAD.b) ** 2);
  const z0 = HEAD.c * Math.sqrt(k);
  const n = new THREE.Vector3(x0 / HEAD.a ** 2 / w, dy / HEAD.b ** 2, z0 / HEAD.c ** 2 / wz).normalize();
  return { p: v(x, y, z0 * wz), n };
}
// 앞(+z)을 보고 만든 부품을 얼굴 표면에 붙임
function place(obj, x, y, lift = 0, spin = 0) {
  const { p, n } = surf(x, y);
  obj.position.copy(p).addScaledVector(n, lift * U);
  obj.lookAt(obj.position.clone().add(n));
  obj.rotateZ(spin);
  return obj;
}
function shell(geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}

function buildHead(g, skin) {
  const headPos = v(0, HEAD.y);
  const headSkin = skin.clone();
  headSkin.vertexColors = true;
  const headMesh = new THREE.Mesh(headGeometry(), headSkin);
  headMesh.scale.set(HEAD.a / 0.5, 1.0, HEAD.c / 0.5);
  headMesh.position.copy(headPos);
  headMesh.castShadow = headMesh.receiveShadow = true;
  g.add(headMesh);
  for (const s of [-1, 1]) g.add(ellipsoid(0.1, 0.55, 1, 0.8, v(s * 0.42, 6.96, -0.02), skin)); // 귀

  // --- 얼굴 ---
  const ink = new THREE.MeshStandardMaterial({ color: '#241E1B', roughness: 0.5 });
  const shine = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const hairMat = new THREE.MeshStandardMaterial({ color: state.hairColor, roughness: 0.72, metalness: 0, side: THREE.DoubleSide });
  const lip = new THREE.MeshStandardMaterial({ color: LIPS.find(l => l.id === state.lip).color, roughness: 0.65 });

  // 눈: 작고 단순하게 + 하이라이트 한 점
  // 위쪽이 볼록한 호 (눈꺼풀 라인, 웃는 눈)
  const arcUp = (r, tube, arc, mat) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r * U, tube * U, 8, 24, arc), mat);
    t.rotation.z = Math.PI / 2 - arc / 2;
    t.position.y = -r * U * 0.8;
    return t;
  };
  const narrow = state.eye === 'narrow';
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    if (state.eye === 'happy') {
      eye.add(arcUp(0.05, 0.013, Math.PI * 0.75, ink)); // ^ ^
    } else {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.052 * U, 20, 14), ink);
      ball.scale.set(narrow ? 1.1 : 0.8, narrow ? 0.5 : 1.1, 0.45);
      if (state.expr === 'smile' && !narrow) ball.scale.y = 0.85;
      eye.add(ball);
      if (!narrow) {
        const hl = new THREE.Mesh(new THREE.SphereGeometry(0.013 * U, 10, 8), shine);
        hl.position.set(0.014 * U * s, 0.02 * U, 0.02 * U);
        eye.add(hl);
      }
      // 눈꺼풀 라인: 눈 위에 얇은 호, 바깥쪽 끝을 살짝 올림
      const lid = arcUp(narrow ? 0.07 : 0.055, 0.008, Math.PI * (narrow ? 0.4 : 0.6), ink);
      const lidG = new THREE.Group();
      lidG.add(lid);
      lidG.position.set(0, (narrow ? 0.012 : 0.04) * U, 0.004 * U); // 눈 윗부분에 붙임
      lidG.rotation.z = -s * 0.12;
      eye.add(lidG);
    }
    eye.scale.setScalar(EYE_SIZES.find(e => e.id === state.eyeSize).k);
    g.add(place(eye, s * 0.155, 6.97, -0.005));
  }

  // 눈썹: 표정을 가장 많이 담당
  const browY = { basic: 7.12, smile: 7.14, chic: 7.11 }[state.expr];
  const browSpin = { basic: 0.08, smile: 0.03, chic: -0.06 }[state.expr];
  const browR = state.expr === 'chic' ? 0.019 : 0.015;
  // 눈썹 모양: 안쪽(-x) → 바깥쪽(+x) 점들. 왼쪽 눈썹은 좌우 반전
  const browPts = {
    straight: [[-0.065, 0], [0, 0.004], [0.065, -0.002]],
    arch:     [[-0.065, -0.006], [0.0, 0.016], [0.035, 0.018], [0.07, -0.008]],
    angled:   [[-0.065, -0.004], [0.03, 0.022], [0.072, -0.012]],
  }[state.brow];
  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3(browPts.map(([x, y]) => new THREE.Vector3(x * U, y * U, 0)), false,
      state.brow === 'angled' ? 'chordal' : 'centripetal');
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, browR * U, 8, false), hairMat);
    for (const end of [0, 1]) { // 끝을 둥글게
      const cap = new THREE.Mesh(new THREE.SphereGeometry(browR * U, 10, 8), hairMat);
      cap.position.copy(curve.getPoint(end));
      m.add(cap);
    }
    const brow = new THREE.Group();
    brow.add(m);
    place(brow, s * 0.17, browY, 0.0, s * browSpin);
    brow.scale.x = s; // 바깥쪽이 항상 얼굴 바깥을 향하게
    g.add(brow);
  }

  // 입
  const mouth = new THREE.Group();
  if (state.expr === 'chic') {
    const line = new THREE.Mesh(new THREE.CapsuleGeometry(0.011 * U, 0.08 * U, 4, 8), lip);
    line.rotation.z = Math.PI / 2;
    mouth.add(line);
  } else {
    const r = state.expr === 'smile' ? 0.08 : 0.06;
    const arc = state.expr === 'smile' ? Math.PI * 0.8 : Math.PI * 0.6;
    const t = new THREE.Mesh(new THREE.TorusGeometry(r * U, 0.012 * U, 8, 24, arc), lip);
    t.rotation.z = -Math.PI / 2 - arc / 2;
    t.position.y = r * U * 0.85;
    mouth.add(t);
  }
  g.add(place(mouth, 0, 6.76, -0.004));

  // 코 (아주 작게)
  g.add(place(ellipsoid(0.045, 0.8, 1, 0.7, new THREE.Vector3(), skin), 0, 6.87, -0.012));

  // 주근깨: 코와 볼 위의 작은 점 (고정된 배치)
  if (state.freckles) {
    const dotMat = new THREE.MeshStandardMaterial({ color: '#8A5A42', roughness: 0.9, transparent: true, opacity: 0.55 });
    const dots = [[0.05, 6.9], [0.1, 6.88], [0.16, 6.87], [0.21, 6.89], [0.13, 6.84], [0.19, 6.83], [0.25, 6.86], [0.08, 6.85]];
    for (const s of [-1, 1]) for (const [x, y] of dots) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.009 * U, 10), dotMat);
      g.add(place(d, s * x, y, 0.003));
    }
  }

  // --- 헤어 ---
  const HS = [HEAD.a / 0.5 * 1.03, 1.0, HEAD.c / 0.5 * 1.03]; // 머리 비율을 따라감
  const capOf = (theta, tilt = -0.32) => {
    const cap = shell(new THREE.SphereGeometry(0.535 * U, 48, 32, 0, Math.PI * 2, 0, Math.PI * theta), hairMat);
    cap.scale.set(...HS);
    cap.position.copy(headPos).add(v(0, 0.02, -0.01));
    cap.rotation.x = tilt;
    return cap;
  };
  // 앞머리: 이마 위를 덮는 띠 (phi는 앞 방향 기준, gap은 가운데 가르마)
  const bangs = (from, to, gap = 0, width = 1.6) => {
    const grp = new THREE.Group();
    const parts = gap ? [[-width / 2, -gap / 2], [gap / 2, width / 2]] : [[-width / 2, width / 2]];
    for (const [p0, p1] of parts) {
      const geo = new THREE.SphereGeometry(0.548 * U, 32, 12, Math.PI / 2 + p0, p1 - p0, Math.PI * from, Math.PI * (to - from));
      grp.add(shell(geo, hairMat));
    }
    grp.scale.set(...HS);
    grp.position.copy(headPos).add(v(0, 0.02, 0));
    return grp;
  };
  // 옆·뒷머리: 앞이 트인 원통 (front 각도만큼 얼굴 쪽이 비어 있음)
  const curtain = (yTop, yBot, rTop, rBot, front = 0.6, depth = 0.95) => {
    const h = yTop - yBot;
    const geo = new THREE.CylinderGeometry(rTop * U, rBot * U, h * U, 40, 6, true, Math.PI * front / 2, Math.PI * (2 - front));
    const m = shell(geo, hairMat);
    m.scale.z = depth;
    m.position.copy(v(0, yBot + h / 2, -0.02));
    return m;
  };

  if (state.hair === 'short') {
    g.add(capOf(0.5));
    g.add(ellipsoid(0.46, 0.9, 0.62, 0.62, v(0, 6.98, -0.2), hairMat));   // 뒷머리
    for (const s of [-1, 1]) g.add(ellipsoid(0.1, 0.5, 1.1, 0.8, v(s * 0.41, 7.08, 0.02), hairMat)); // 구레나룻
    const sweep = ellipsoid(0.2, 1.45, 0.34, 0.72, v(0.05, 7.37, 0.22), hairMat); // 옆으로 넘긴 앞머리
    sweep.rotation.z = -0.18;
    g.add(sweep);
  } else if (state.hair === 'bob') {
    g.add(capOf(0.55));
    g.add(curtain(7.08, 6.5, 0.5, 0.53, 0.62));
    g.add(bangs(0.17, 0.36));
  } else if (state.hair === 'long') {
    g.add(capOf(0.55));
    g.add(curtain(7.08, 6.42, 0.5, 0.52, 0.7));
    g.add(curtain(6.6, 5.55, 0.46, 0.5, 1.15, 0.7)); // 등 뒤로 내려오는 머리
    g.add(bangs(0.16, 0.33, 0.22, 1.7));
  } else if (state.hair === 'bun') {
    g.add(capOf(0.5, -0.42));
    g.add(ellipsoid(0.44, 0.88, 0.62, 0.6, v(0, 7.0, -0.2), hairMat));
    g.add(ellipsoid(0.2, 1, 0.95, 1, v(0, 7.46, -0.3), hairMat)); // 번
  }
}

// ---------- 아바타 생성 ----------
let avatar = null;
let cageMesh = null;
let gridLines = null;

function build() {
  if (avatar) { scene.remove(avatar); avatar.traverse(o => { o.geometry?.dispose(); }); }
  const p = PRESETS.find(x => x.id === state.preset);
  // 피부: 매트하지만 가장자리에 아주 옅은 벨벳 느낌 (광택 아님)
  const skin = new THREE.MeshPhysicalMaterial({ color: state.skin, roughness: 0.9, metalness: 0,
    sheen: 0.35, sheenRoughness: 0.85, sheenColor: new THREE.Color('#FFD8C6') });
  // 원피스를 고르면 상의·하의 대신 입음: 상체는 같은 빌더(셔츠·니트)를 쓰고 아래로 스커트가 이어짐
  const isDress = state.dress !== 'none';
  const top = isDress ? state.dress : state.top;
  const topDef = isDress ? DRESS_COLORS.find(s => s.id === state.dressColor) : SHIRTS.find(s => s.id === state.shirt);
  const bottomDef = PANTS.find(s => s.id === state.pants);
  const outerDef = OUTER_COLORS.find(s => s.id === state.outerColor);
  const dark = new THREE.MeshStandardMaterial({ color: '#2A2522', roughness: 0.6 });
  const DEPTH = 0.62;
  const hasOuter = state.outer !== 'none';

  const g = new THREE.Group();
  // 내보내기용: 넣는 부품마다 어느 슬롯(몸·양말·신발·하의·상의·아우터)인지 표시
  let slot = 'body';
  g.add = (...objs) => { for (const o of objs) o.userData.slot = slot; return THREE.Group.prototype.add.apply(g, objs); };
  const body = bodyProfile(p);
  const R = y => radiusAt(body, y);
  const zFront = (y, off) => (R(y) + off) * DEPTH;
  // 옷 표면 위의 점 (phi: 정면 0, 캐릭터 왼쪽 +)
  const onBody = (y, phi, off) => { const r = (R(y) + off) * U; return new THREE.Vector3(r * Math.sin(phi), y * U, r * Math.cos(phi) * DEPTH); };
  // 표면에 붙는 얇은 판 (주머니, 플랩)
  const patch = (w, h, y, phi, off, mat, tilt = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w * U, h * U, 0.018 * U), mat);
    m.position.copy(onBody(y, phi, off));
    m.rotation.set(0, Math.atan2(Math.sin(phi) * DEPTH, Math.cos(phi)), tilt); // 타원 단면의 법선 방향
    m.castShadow = true;
    g.add(m);
    return m;
  };
  // 윗소매: 어깨는 납작한 타원체로 몸판에 이어지게 (공 모양 어깨 방지), 팔꿈치는 구로 이음
  const upperSleeve = (a, rS, rE, mat) => {
    g.add(segment(a.S, a.E, rS, rE, mat, false));
    const sh = new THREE.Mesh(new THREE.SphereGeometry(rS * U, 28, 18), mat);
    sh.scale.set(1, 0.8, 0.94);
    sh.position.copy(a.S).add(v(0, -0.035, 0));
    sh.castShadow = true;
    g.add(sh);
    const el = new THREE.Mesh(new THREE.SphereGeometry(rE * U, 20, 14), mat);
    el.position.copy(a.E);
    g.add(el);
    // 진동 둘레 솔기: 소매가 몸판에 붙는 자리
    const dir = new THREE.Vector3().subVectors(a.E, a.S).normalize();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rS * 1.005 * U, 0.006 * U, 5, 40), seamOf(mat));
    ring.position.copy(a.S).addScaledVector(dir, 0.1 * U);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    g.add(ring);
  };
  // 솔기 색: 옷 색보다 살짝 어둡게
  function seamOf(mat) { return new THREE.MeshStandardMaterial({ color: (mat.map ? new THREE.Color('#d8d4cc') : mat.color.clone()).multiplyScalar(0.82), roughness: 0.9 }); }
  // 옆선: 몸판 양옆(φ = ±90°)을 따라 내려가는 솔기
  const sideSeams = (prof, y0, y1, mat) => {
    for (const side of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 20; k++) { const y = y0 + (y1 - y0) * k / 20; pts.push(new THREE.Vector3(side * (radiusAt(prof, y) + 0.003) * U, y * U, 0)); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.006 * U, 5, false), seamOf(mat)));
    }
  };

  // 몸통 (옷에 대부분 가려짐)
  g.add(lathe(body, DEPTH, skin));

  // 목·머리·얼굴·헤어
  g.add(segment(v(0, 6.2), v(0, 6.62), 0.2, 0.18, skin));
  buildHead(g, skin);

  // 팔 (아우터를 입으면 몸에서 조금 떨어뜨림)
  const arms = [];
  for (const s of [-1, 1]) {
    const armX = Math.max(0.92 * p.shoulder, 0.80 * p.hip + 0.22 * p.limb) + (state.outer === 'trench' ? 0.12 : hasOuter ? 0.06 : 0);
    const S = v(s * 0.92 * p.shoulder, 5.98);
    const E = v(s * (armX + 0.06), 4.95, -0.06);
    const W = v(s * (armX + 0.08), 3.98, 0.05);
    const ru = 0.17 * p.limb, re = 0.135 * p.limb, rw = 0.1 * p.limb;
    g.add(segment(S, E, ru * 0.9, re, skin, false));
    g.add(ellipsoid(re, 1, 1, 1, E, skin)); // 팔꿈치
    g.add(segment(E, W, re, rw, skin));
    g.add(ellipsoid(0.13, 0.75, 1.5, 0.55, W.clone().add(v(0, -0.22, 0.01)), skin)); // 손
    arms.push({ s, S, E, W, ru, re, rw, C: W.clone().add(v(0, 0.12, 0)) });
  }

  // 다리
  const legs = [];
  for (const s of [-1, 1]) {
    const H = v(s * 0.36 * p.hip, 3.92);
    const K = v(s * 0.32 * p.hip, 2.05, 0.02);
    const A = v(s * 0.28, 0.32);
    g.add(segment(H, K, 0.3 * p.limb * Math.sqrt(p.hip), 0.19 * p.limb, skin));
    g.add(segment(K, A, 0.2 * p.limb, 0.11 * p.limb, skin));
    legs.push({ s, H, K, A });
  }

  // ---------- 양말 (스커트일 때 발목 위로 보임) ----------
  slot = 'socks';
  if ((state.bottom === 'skirt' || isDress) && state.shoes !== 'boots') {
    const sockColor = state.shoes === 'sneaker' ? '#F2EFE8' : '#3A3633'; // 스니커즈엔 흰 크루 삭스, 로퍼엔 짙은 양말
    const sockMat = fabric({ color: sockColor }, 3, 'knit'), ribMat = fabric({ color: shade(sockColor, 0.96) }, 5, 'knit');
    for (const { K, A } of legs) {
      const t = y => (y * U - A.y) / (K.y - A.y);
      const at = y => A.clone().lerp(K, t(y));
      const rAt = y => (0.11 + 0.09 * t(y)) * p.limb + 0.012;
      g.add(segment(at(0.12), at(0.78), rAt(0.12), rAt(0.78), sockMat, false));
      g.add(segment(at(0.7), at(0.8), rAt(0.7) + 0.01, rAt(0.8) + 0.01, ribMat, false)); // 골지 입구
      g.add(cuffRim(at(0.8), rAt(0.8) + 0.008, ribMat, 0.012));
    }
  }

  // ---------- 신발 ----------
  slot = 'shoes';
  for (const { s } of legs) {
    const foot = (r, len, mat, y) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(r * U, len * U, 8, 16), mat);
      m.rotation.x = Math.PI / 2;
      m.scale.set(1, 1, 0.62);
      m.position.copy(v(s * 0.28, y, 0.14));
      m.castShadow = true;
      return m;
    };
    // 신발 윗면을 따라가는 스티치 선. pts는 발 중심 기준 (dx, dz) 목록
    const stitchOn = (r, y0, pts, mat, closed = true) => {
      const L = 0.18, P = pts.map(([dx, dz]) => {
        const e = Math.max(0, Math.abs(dz) - L);
        const h = Math.sqrt(Math.max(0, r * r - dx * dx - e * e)) * 0.62;
        return v(s * 0.28 + dx, y0 + h + 0.006, 0.14 + dz);
      });
      return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, closed), 64, 0.006 * U, 5, closed), mat);
    };
    const ellipsePts = (cz, ax, az, n = 40) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [ax * Math.sin(t), cz + az * Math.cos(t)]; });
    // 밑창: 발 모양을 따라 둥근 납작한 캡슐 (상자 밑창은 벽돌처럼 보였음)
    const sole = (r, len, h, mat) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(r * U, len * U, 6, 20), mat);
      m.rotation.x = Math.PI / 2;
      m.scale.set(1, 1, h / (2 * r));
      m.position.copy(v(s * 0.28, h / 2, 0.14));
      m.receiveShadow = true;
      return m;
    };
    const bar = (w, h, d, mat, pos, rx = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * U, h * U, d * U), mat); m.position.copy(pos); m.rotation.x = rx; return m; };
    if (state.shoes === 'loafer') {
      const leather = new THREE.MeshStandardMaterial({ color: '#4A2F22', roughness: 0.32 });
      g.add(foot(0.13, 0.36, leather, 0.12));
      g.add(stitchOn(0.13, 0.12, ellipsePts(0.2, 0.07, 0.12), new THREE.MeshStandardMaterial({ color: '#2A1912', roughness: 0.5 }))); // 앞코 덮개(에이프런) 스티치
      // 밑창: 아래는 짙은 바닥, 위로 가죽색 웰트 띠가 한 줄 보이게
      g.add(sole(0.141, 0.36, 0.075, new THREE.MeshStandardMaterial({ color: '#6E4B36', roughness: 0.55 })));
      g.add(sole(0.146, 0.36, 0.04, dark));
      // 발등 스트랩(페니 로퍼)과 굽
      g.add(bar(0.24, 0.025, 0.07, new THREE.MeshStandardMaterial({ color: '#3A241A', roughness: 0.35 }), v(s * 0.28, 0.205, 0.26), -0.5));
      g.add(bar(0.1, 0.006, 0.026, new THREE.MeshStandardMaterial({ color: '#140C08', roughness: 0.6 }), v(s * 0.28, 0.2165, 0.2535), -0.5)); // 페니 슬롯
      g.add(bar(0.2, 0.05, 0.14, dark, v(s * 0.28, 0.025, -0.08)));
    } else if (state.shoes === 'sneaker') {
      const white = new THREE.MeshStandardMaterial({ color: '#F1EFEA', roughness: 0.7 });
      g.add(foot(0.145, 0.36, white, 0.17));
      const seam = new THREE.MeshStandardMaterial({ color: '#C9C4BA', roughness: 0.7 });
      g.add(stitchOn(0.145, 0.17, Array.from({ length: 17 }, (_, i) => { const t = -1 + i / 8; return [0.13 * t, 0.27 + 0.05 * Math.cos(t * Math.PI / 2)]; }), seam, false)); // 토캡 경계
      g.add(bar(0.09, 0.09, 0.03, new THREE.MeshStandardMaterial({ color: '#9A958C', roughness: 0.7 }), v(s * 0.28, 0.26, -0.18))); // 뒤꿈치 탭
      g.add(bar(0.11, 0.09, 0.025, new THREE.MeshStandardMaterial({ color: '#E8E4DC', roughness: 0.8 }), v(s * 0.28, 0.3, 0.145), -0.25)); // 발목 앞으로 올라온 혀(텅)
      g.add(sole(0.16, 0.36, 0.1, new THREE.MeshStandardMaterial({ color: '#E2DDD3', roughness: 0.85 })));
      const grey = new THREE.MeshStandardMaterial({ color: '#9A958C', roughness: 0.7 });
      for (const z of [0.2, 0.28, 0.36]) g.add(bar(0.13, 0.014, 0.025, grey, v(s * 0.28, 0.265 - (z - 0.2) * 0.35, z), -0.35)); // 끈
      g.add(bar(0.02, 0.07, 0.24, grey, v(s * (0.28 + 0.14), 0.18, 0.06))); // 옆 포인트
      const fox = sole(0.163, 0.36, 0.016, grey); // 밑창 둘레 가는 띠(폭싱 라인)
      fox.position.y = 0.072 * U;
      g.add(fox);
      const eyelet = new THREE.MeshStandardMaterial({ color: '#5E5A54', roughness: 0.4, metalness: 0.5 });
      for (const side of [-1, 1]) { // 맨 위 끈의 리본 고리 두 개
        const bow = new THREE.Mesh(new THREE.TorusGeometry(0.028 * U, 0.008 * U, 5, 16), grey);
        bow.rotation.set(-1.25, side * 0.6, 0);
        bow.position.copy(v(s * 0.28 + side * 0.035, 0.282, 0.205));
        g.add(bow);
      }
      for (const z of [0.2, 0.28, 0.36]) for (const ex of [-0.068, 0.068]) { // 끈 구멍
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.014 * U, 8, 6), eyelet);
        e.position.copy(v(s * 0.28 + ex, 0.262 - (z - 0.2) * 0.35, z));
        g.add(e);
      }
    } else {
      const boot = new THREE.MeshStandardMaterial({ color: '#1E1A18', roughness: 0.28 });
      g.add(foot(0.135, 0.36, boot, 0.13));
      g.add(stitchOn(0.135, 0.13, Array.from({ length: 17 }, (_, i) => { const t = -1 + i / 8; return [0.12 * t, 0.25 + 0.05 * Math.cos(t * Math.PI / 2)]; }), new THREE.MeshStandardMaterial({ color: '#4E4843', roughness: 0.6 }), false)); // 앞코 덮개 이음새
      g.add(segment(v(s * 0.28, 0.14, 0.02), v(s * 0.28, 0.82, 0), 0.165, 0.155, boot, false));
      g.add(sole(0.142, 0.36, 0.06, dark));
      g.add(bar(0.2, 0.09, 0.16, dark, v(s * 0.28, 0.045, -0.1))); // 블록 굽
      // 첼시 부츠: 양옆 고무 밴드(무광)와 뒤 당김 고리
      const elastic = new THREE.MeshStandardMaterial({ color: '#3B3734', roughness: 0.95 });
      for (const side of [-1, 1]) {
        // 부츠 목을 감싸는 얇은 원통 조각 (평평한 판은 둥근 목에서 튀어나와 보였음)
        const th = side > 0 ? Math.PI / 2 : Math.PI * 1.5;
        const gus = new THREE.Mesh(new THREE.CylinderGeometry(0.163 * U, 0.169 * U, 0.38 * U, 10, 1, true, th - 0.32, 0.64), elastic);
        gus.position.copy(v(s * 0.28, 0.61, 0.005));
        g.add(gus);
      }
      const tab = new THREE.Mesh(new THREE.TorusGeometry(0.045 * U, 0.012 * U, 6, 16, Math.PI), elastic);
      tab.position.copy(v(s * 0.28, 0.82, -0.155));
      g.add(tab);
    }
  }

  // ---------- 하의 ----------
  slot = 'bottom';
  if (!isDress) { // 원피스면 하의 없음
  const bottomMat = fabric(bottomDef, 10, state.bottom === 'denim' ? 'denim' : 'cotton');
  const waistBand = (off) => {
    if (state.top !== 'shirt') return; // 상의를 빼 입으면 벨트는 가려짐
    const belt = new THREE.Mesh(new THREE.TorusGeometry((R(4.78) + off) * U, 0.035 * U, 10, 56), dark);
    belt.scale.set(1, DEPTH, 1);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 4.78 * U;
    g.add(belt);
    // 버클(금속 사각 프레임)과 벨트 끝
    const metal = new THREE.MeshStandardMaterial({ color: '#B9B4AA', roughness: 0.25, metalness: 1 });
    const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.085 * U, 0.016 * U, 6, 4), metal);
    buckle.rotation.z = Math.PI / 4;
    buckle.scale.set(1, 0.85, 1);
    buckle.position.copy(onBody(4.78, 0, off + 0.04));
    g.add(buckle);
    patch(0.16, 0.06, 4.78, 0.2, off + 0.035, dark);
  };
  if (state.bottom === 'skirt') {
    // 플리츠 미디 스커트: 허리 케이지 + 무릎 아래까지 A라인, 아래로 갈수록 주름 깊게
    const hipR = R(4.1) + 0.08;
    const prof = [[hipR + 0.3, 2.3], [hipR + 0.16, 3.2], [hipR, 4.1], [R(4.75) + 0.06, 4.75], [R(4.85) + 0.06, 4.85]];
    g.add(shapedLathe(prof, DEPTH, bottomMat, { ripple: y => 0.045 * Math.min(1, Math.max(0, (4.5 - y) / 2.2)), folds: 22 }));
    g.add(hemRim(2.3, hipR + 0.3, bottomMat, { ripple: 0.045, folds: 22, tube: 0.018 }));
    // 주름 박음질: 엉덩이까지 주름을 눌러 박은 선 (주름 꼭짓점을 따라)
    const pleatMat = new THREE.MeshStandardMaterial({ color: shade(bottomDef.color, 0.8), roughness: 0.9 });
    for (let i = 0; i < 22; i++) {
      const phi = (i / 22) * Math.PI * 2, pts = [];
      for (let y = 3.62; y <= 4.14; y += 0.065) {
        const r = (hipR + 0.16 * Math.max(0, 4.1 - y) / 0.9) * (1 + 0.045 * Math.min(1, Math.max(0, (4.5 - y) / 2.2))) + 0.011;
        pts.push(new THREE.Vector3(r * U * Math.sin(phi), y * U, r * U * Math.cos(phi) * DEPTH));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.0065 * U, 4, false), pleatMat));
    }
    waistBand(0.075);
  } else {
    const pantsTop = offset(body, 0.06, 3.7, 4.8);
    g.add(lathe([[0.2 * p.hip, 3.3], [0.4 * p.hip, 3.45], [0.5 * p.hip, 3.62], ...pantsTop], DEPTH, bottomMat)); // 밑위를 둥글게
    const outseam = new THREE.MeshStandardMaterial({ color: shade(bottomDef.color, 0.8), roughness: 0.9 });
    for (const { s, H } of legs) {
      const top = H.clone().add(v(0, 0.05, 0));
      if (state.bottom === 'wide') {
        const hem = v(s * 0.36 * p.hip, 0.4, 0.03), rH = 0.4 * p.limb, rT = 0.44 * Math.max(p.hip, p.limb);
        g.add(segment(hem, top, rH, rT, bottomMat, false, { at: 0.05, width: 0.08, amp: 0.055, n: 4 })); // 신발 위에서 접히는 주름(브레이크)
        g.add(cuffRim(hem, rH, bottomMat));
        // 밑단 턴업(접어 올린 단): 한 겹 두꺼운 띠와 윗단 테두리
        const turnUp = hem.clone().add(v(0, 0.13, -0.002));
        g.add(segment(hem.clone().add(v(0, -0.005, 0)), turnUp, rH + 0.022, rH + 0.02, bottomMat, false));
        g.add(cuffRim(turnUp, rH + 0.021, new THREE.MeshStandardMaterial({ color: shade(bottomDef.color, 0.85), roughness: 0.9 }), 0.012));
        g.add(ellipsoid(rT, 1, 0.9, 1, top, bottomMat)); // 엉덩이 쪽 이음새를 둥글게
        // 앞 주름선 (프레스 라인)
        const crease = new THREE.MeshStandardMaterial({ color: shade(bottomDef.color, 1.12), roughness: 0.8 });
        g.add(segment(hem.clone().add(v(0, 0, rH + 0.003)), top.clone().add(v(0, -0.25, rT * 0.97 + 0.003)), 0.008, 0.008, crease, false));
        g.add(segment(hem.clone().add(v(s * (rH + 0.006), 0.12, 0)), top.clone().add(v(s * (rT * 0.97 + 0.006), -0.25, 0)), 0.006, 0.006, outseam, false)); // 바깥 옆선
      } else { // 스트레이트 데님: 허벅지는 붙고 아래로 일자, 발등에 살짝 닿는 기장, 밑단 롤업
        const rH = 0.23 * p.limb;
        const rT = 0.36 * Math.max(Math.sqrt(p.hip), p.limb);
        g.add(segment(v(s * 0.3, 0.3, 0.02), top, rH, rT, bottomMat, false, { at: 0.13, width: 0.1, amp: 0.085, n: 6 })); // 밑단 위에 쌓이는 주름(스태킹)
        g.add(ellipsoid(rT, 1, 0.9, 1, top, bottomMat)); // 엉덩이 쪽 이음새를 둥글게
        const cuff = new THREE.MeshStandardMaterial({ color: shade(bottomDef.color, 1.35), roughness: 0.92 });
        g.add(segment(v(s * 0.3, 0.32, 0.02), v(s * 0.3, 0.44, 0.02), rH + 0.025, rH + 0.022, cuff, false));
        g.add(cuffRim(v(s * 0.3, 0.43, 0.02), rH + 0.026, new THREE.MeshStandardMaterial({ color: '#C9A14E', roughness: 0.8 }), 0.005)); // 롤업 끝 머스터드 스티치
        g.add(segment(v(s * (0.3 + rH + 0.006), 0.62, 0.02), top.clone().add(v(s * (rT * 0.97 + 0.006), -0.25, 0)), 0.006, 0.006, outseam, false)); // 바깥 옆선
      }
    }
    waistBand(0.075);
    // 앞주머니 입구: 허리에서 옆구리로 내려가는 사선
    const denim = state.bottom === 'denim';
    const stitch = new THREE.MeshStandardMaterial({ color: denim ? '#C9A14E' : shade(bottomDef.color, 0.7), roughness: 0.8 });
    const tucked = state.top === 'shirt'; // 빼 입은 상의 아래로 주머니·리벳이 비치지 않게
    if (tucked) for (const side of [-1, 1]) {
      const a = onBody(4.72, side * 0.52, 0.068), b = onBody(4.36, side * 0.9, 0.068);
      g.add(segment(a, b, 0.007, 0.007, stitch, false));
      if (denim) { // 리벳
        const rv = new THREE.Mesh(new THREE.SphereGeometry(0.018 * U, 10, 8), new THREE.MeshStandardMaterial({ color: '#B07A45', roughness: 0.3, metalness: 0.8 }));
        rv.position.copy(onBody(4.7, side * 0.56, 0.072));
        g.add(rv);
      }
    }
    // 앞 지퍼 덧단 스티치: 허리 밴드 아래로 내려오다 가운데로 휘는 J자 (데님은 머스터드, 슬랙스는 톤온톤)
    if (tucked) {
      const fly = [];
      for (let k = 0; k <= 14; k++) {
        const t = k / 14, y = 4.6 - 0.42 * t;
        const ph = t < 0.7 ? 0.14 : 0.14 * Math.cos((t - 0.7) / 0.3 * Math.PI / 2);
        fly.push(onBody(y, ph, 0.07));
      }
      const flyMat = denim ? stitch : new THREE.MeshStandardMaterial({ color: shade(bottomDef.color, 0.8), roughness: 0.9 });
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fly), 28, 0.005 * U, 4, false), flyMat));
    }
    // 슬랙스 앞 주름(턱): 허리에서 아래로 접힌 짧은 선
    if (!denim && tucked) for (const side of [-1, 1]) g.add(segment(onBody(4.7, side * 0.27, 0.066), onBody(4.36, side * 0.3, 0.068), 0.006, 0.006, new THREE.MeshStandardMaterial({ color: shade(bottomDef.color, 0.8), roughness: 0.9 }), false));
    // 데님 뒤 요크: 가운데로 내려가는 V자 이음새, 머스터드 2줄 스티치
    if (denim && tucked) for (const dy of [0, 0.03]) {
      const pts = [];
      for (let k = 0; k <= 24; k++) { const d = -1.1 + 2.2 * k / 24; pts.push(onBody(4.48 + dy + 0.12 * Math.abs(d) / 1.1, Math.PI + d, 0.07)); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.005 * U, 4, false), stitch));
    }
    // 뒷주머니: 데님은 패치 주머니 + 스티치, 슬랙스는 가로 웰트
    if (tucked) for (const side of [-1, 1]) {
      const ph = Math.PI + side * 0.5;
      if (denim) {
        // 오각형 패치 주머니(아래가 뾰족): 평평한 판 하나에 스티치를 같은 평면으로 붙임
        // (몸 곡면 기준으로 스티치를 띄우면 엉덩이 위쪽에서 판 뒤로 숨었음)
        const w = 0.26, h = 0.3, sh = new THREE.Shape();
        sh.moveTo(-w / 2 * U, h / 2 * U); sh.lineTo(w / 2 * U, h / 2 * U); sh.lineTo(w / 2 * U, (-h / 2 + 0.06) * U);
        sh.lineTo(0, -h / 2 * U); sh.lineTo(-w / 2 * U, (-h / 2 + 0.06) * U); sh.closePath();
        const pk = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012 * U, bevelEnabled: false }), fabric({ color: shade(bottomDef.color, 1.1) }, 1, 'denim'));
        pk.position.copy(onBody(4.28, ph, 0.07));
        pk.rotation.set(0, Math.atan2(Math.sin(ph) * DEPTH, Math.cos(ph)), 0);
        pk.castShadow = true;
        const ins = 0.025, ol = [[-w / 2 + ins, h / 2 - ins], [w / 2 - ins, h / 2 - ins], [w / 2 - ins, -h / 2 + 0.06], [0, -h / 2 + ins * 1.4], [-w / 2 + ins, -h / 2 + 0.06]];
        const sp = ol.map(([x, y]) => new THREE.Vector3(x * U, y * U, 0.016 * U));
        pk.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp, true, 'catmullrom', 0.05), 60, 0.005 * U, 4, true), stitch));
        g.add(pk);
      } else {
        patch(0.22, 0.03, 4.3, ph, 0.068, new THREE.MeshStandardMaterial({ color: shade(bottomDef.color, 0.75), roughness: 0.85 }));
        if (side < 0) { // 캐릭터 오른쪽 뒷주머니 단추
          const wb = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * U, 0.02 * U, 0.01 * U, 12), new THREE.MeshStandardMaterial({ color: '#2B211C', roughness: 0.35 }));
          wb.rotation.set(Math.PI / 2, 0, 0);
          wb.position.copy(onBody(4.272, ph, 0.072));
          g.add(wb);
        }
      }
    }
    if (denim && tucked) { // 동전 주머니 (캐릭터 오른쪽 앞주머니 안쪽)
      patch(0.105, 0.012, 4.6, -0.84, 0.085, stitch); // 앞주머니 사선 바깥쪽, 허리 밴드 바로 아래
      for (const dp of [-0.06, 0.06]) patch(0.012, 0.09, 4.553, -0.84 + dp, 0.085, stitch);
    }
    if (denim && tucked) { // 허리 밴드 스티치
      const ws = new THREE.Mesh(new THREE.TorusGeometry((R(4.64) + 0.062) * U, 0.005 * U, 6, 64), stitch);
      ws.scale.set(1, DEPTH, 1); ws.rotation.x = Math.PI / 2; ws.position.y = 4.64 * U;
      g.add(ws);
    }
  }
  // 벨트 고리 (벨트가 보일 때만)
  if (state.top === 'shirt') for (const ph of [-1.25, -0.62, 0.62, 1.25, Math.PI]) patch(0.05, 0.15, 4.78, ph, 0.11, bottomMat);
  }

  // ---------- 상의 ----------
  slot = isDress ? 'dress' : 'top';
  const sleeveFor = (kind) => fabric(topDef, 3, kind);
  if (top === 'shirt') {
    const shirt = fabric(topDef, 10), sleeve = sleeveFor('cotton');
    for (const a of arms) {
      const { E, C, ru, re, rw } = a;
      upperSleeve(a, ru + 0.07, re + 0.06, sleeve);
      g.add(segment(E, C, re + 0.06, rw + 0.055, sleeve, false, { at: 0.85, width: 0.16, amp: 0.09, n: 9 })); // 소맷부리 주름
      g.add(segment(C, C.clone().add(v(0, 0.12, 0)), rw + 0.07, rw + 0.07, shirt, false)); // 커프스
      g.add(cuffRim(C, rw + 0.07, shirt, 0.012));
      // 커프스 위 소매가 살짝 모이는 주름과 커프스 단추
      g.add(segment(C.clone().add(v(0, 0.12, 0)), C.clone().add(v(0, 0.2, 0)), rw + 0.075, rw + 0.065, sleeve, false));
      const cb = new THREE.Mesh(new THREE.SphereGeometry(0.022 * U, 10, 8), new THREE.MeshStandardMaterial({ color: '#E9E4DA', roughness: 0.4 }));
      cb.scale.set(0.4, 1, 1);
      cb.position.copy(C).add(v(a.s * (rw + 0.072), 0.06, 0.02));
      g.add(cb);
      // 소매 트임 덧단(건틀릿): 커프스 위 손등 쪽으로 올라가는 좁은 띠와 작은 단추
      const out = new THREE.Vector3(a.s * 0.62, 0, -0.78).normalize();
      const onSleeve = t => { const r = (rw + 0.055 + (re + 0.06 - rw - 0.055) * t + 0.008) * U; return C.clone().lerp(E, t).add(out.clone().multiplyScalar(r)); };
      g.add(segment(onSleeve(0.07), onSleeve(0.36), 0.016, 0.016, shirt, true));
      const gb = new THREE.Mesh(new THREE.SphereGeometry(0.017 * U, 8, 6), cb.material);
      gb.position.copy(onSleeve(0.22)).add(out.clone().multiplyScalar(0.014 * U));
      g.add(gb);
    }
    // 셔츠: 몸통 케이지 + 0.07 (밑단은 하의 안으로)
    // 넣어 입은 셔츠는 허리 위로 살짝 부풀게 (블라우징)
    const shirtProf = offset(body, 0.07, 4.4, 6.34).concat([[R(4.95) + 0.115, 4.95], [0.3, 6.38]]).sort((a, b) => a[1] - b[1]);
    g.add(lathe(shirtProf, DEPTH, shirt));
    sideSeams(shirtProf, 4.45, 5.7, shirt);
    g.add(hemRim(5.95, R(5.95) + 0.075, seamOf(shirt), { gap: Math.PI - 1.15, tube: 0.006 })); // 뒤 요크 솔기
    for (const dp of [-0.07, 0.07]) g.add(segment(onBody(5.93, Math.PI + dp, 0.076), onBody(5.55, Math.PI + dp * 1.3, 0.074), 0.005, 0.005, seamOf(shirt), false)); // 요크 아래 등 주름(박스 플리츠)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * U, 0.27 * U, 0.17 * U, 40, 1, true), fabric(topDef, 3));
    collar.material.side = THREE.DoubleSide;
    collar.scale.z = 0.9;
    collar.position.copy(v(0, 6.4, 0.01));
    const topBtn = new THREE.Mesh(new THREE.SphereGeometry(0.02 * U, 10, 8), new THREE.MeshStandardMaterial({ color: '#E9E4DA', roughness: 0.4 }));
    topBtn.scale.set(1, 1, 0.4);
    topBtn.position.copy(v(0, 6.37, 0.238)); // 칼라 단추
    g.add(topBtn);
    collar.castShadow = true;
    g.add(collar);
    // 셔츠 깃: 스탠드 칼라 위로 접혀 내려오는 두 장, 앞쪽 끝이 뾰족하게
    const collarMat = fabric(topDef, 1);
    for (const side of [-1, 1]) {
      g.add(lapelStrip(6.24, 6.47, y => 0.12 + (y - 6.24) * 0.4, y => 0.2 + (y - 6.24) * 5.2,
        y => 0.285 + (6.47 - y) * 0.75, 0.9, collarMat, side));
    }
    const btnMat = new THREE.MeshStandardMaterial({ color: '#E9E4DA', roughness: 0.4 });
    for (let y = 4.9; y <= 6.1; y += 0.3) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 * U, 10, 8), btnMat);
      b.scale.z = 0.4;
      b.position.copy(v(0, y, zFront(y, 0.07) + 0.005));
      g.add(b);
    }
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.12 * U, 1.3 * U, 0.02 * U), fabric(topDef, 0.6)); // 몸판과 같은 원단(스트라이프가 이어지게)
    placket.position.copy(v(0, 5.6, zFront(5.6, 0.07) - 0.005)); // 벨트 위에서 끝남(버클이 보이게)
    g.add(placket);
    for (const dx of [-0.05, 0.05]) { // 앞여밈 양쪽 상침
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.006 * U, 1.28 * U, 0.004 * U), seamOf(shirt));
      st.position.copy(v(dx, 5.6, zFront(5.6, 0.07) + 0.007));
      g.add(st);
    }
    patch(0.2, 0.22, 5.62, 0.38, 0.082, fabric({ color: shade(topDef.color, 0.96), stripe: topDef.stripe }, 1)); // 가슴 주머니 (캐릭터 왼쪽)
  } else {
    // 티셔츠·니트: 밑단을 하의 밖으로 내어 입음
    const knit = top === 'knit';
    const off = knit ? 0.13 : 0.09;
    const mat = fabric(topDef, 10, knit ? 'knit' : 'cotton');
    const hemY = knit ? 4.22 : 4.3;
    const prof = [[R(hemY) + off + 0.02, hemY], ...offset(body, off, hemY + 0.01, 6.3), [0.3, 6.34]];
    g.add(lathe(prof, DEPTH, mat));
    if (!knit && !isDress) {
      g.add(hemRim(hemY, R(hemY) + off + 0.02, mat, { tube: 0.014 }));
      g.add(hemRim(hemY + 0.07, R(hemY + 0.07) + off + 0.008, seamOf(mat), { tube: 0.005 })); // 밑단 박음질(커버 스티치)
      // 가슴 패치 주머니 (캐릭터 왼쪽)와 주머니 입구 접단
      patch(0.2, 0.23, 5.6, 0.36, off + 0.008, fabric({ color: shade(topDef.color, 0.97), stripe: topDef.stripe }, 1));
      patch(0.2, 0.014, 5.7, 0.36, off + 0.02, seamOf(mat));
    }
    sideSeams(prof, hemY + 0.02, 5.7, mat);
    const neck = new THREE.Mesh(new THREE.TorusGeometry(0.27 * U, (knit ? 0.05 : 0.034) * U, 10, 40), knit ? fabric(topDef, 4, 'knit') : fabric({ color: shade(topDef.color, 0.93) }, 4, 'knit')); // 티셔츠 넥은 골지 밴드(살짝 어둡게)
    neck.rotation.x = Math.PI / 2;
    neck.scale.set(1, 0.85, 1);
    neck.position.y = 6.32 * U;
    g.add(neck);
    if (knit) { // 앞판 가운데 꽈배기(케이블) 무늬와 양옆 굵은 골
      const cable = fabric({ color: shade(topDef.color, 1.03) }, 1, 'knit');
      for (let y = 4.42, k = 0; y < 6.02; y += 0.11, k++) {
        const tw = new THREE.Mesh(new THREE.SphereGeometry(0.05 * U, 12, 8), cable);
        tw.scale.set(1, 1.45, 0.45);
        tw.rotation.z = k % 2 ? 0.55 : -0.55;
        tw.position.copy(onBody(y, k % 2 ? 0.035 : -0.035, off + 0.005));
        g.add(tw);
      }
      for (const ph of [-0.17, 0.17]) {
        const pts = [];
        for (let y = 4.4; y <= 6.05; y += 0.1) pts.push(onBody(y, ph, off + 0.006));
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.016 * U, 6, false), cable));
      }
    }
    if (knit && !isDress) { // 골지 밑단
      g.add(hemRim(4.06, R(4.1) + off - 0.01, fabric(topDef, 14, 'knit'), { tube: 0.02 }));
      g.add(lathe([[R(4.1) + off - 0.01, 4.06], [R(4.22) + off + 0.01, 4.24]], DEPTH, fabric(topDef, 14, 'knit')));
    }
    for (const a of arms) {
      const { S, E, C, ru, re, rw } = a;
      const sl = sleeveFor(knit ? 'knit' : 'cotton');
      if (knit) {
        upperSleeve(a, ru + 0.085, re + 0.09, sl);
        g.add(segment(E, C, re + 0.09, rw + 0.075, sl, false, { at: 0.82, width: 0.18, amp: 0.06, n: 7 }));
        // 소매 앞쪽 꽈배기: 앞판 케이블과 이어지는 작은 꼬임
        const cab = fabric({ color: shade(topDef.color, 1.03) }, 1, 'knit');
        for (let k = 0; k < 6; k++) {
          const t = 0.08 + k * 0.105, r = (re + 0.09) + (rw + 0.075 - re - 0.09) * t;
          const tw = new THREE.Mesh(new THREE.SphereGeometry(0.036 * U, 10, 6), cab);
          tw.scale.set(1, 1.45, 0.45);
          tw.rotation.z = k % 2 ? 0.55 : -0.55;
          tw.position.copy(E.clone().lerp(C, t)).add(v(k % 2 ? 0.022 : -0.022, 0, r + 0.004));
          g.add(tw);
        }
        g.add(segment(C, C.clone().add(v(0, 0.13, 0)), rw + 0.055, rw + 0.06, sl, false)); // 소맷단
      } else {
        const P = S.clone().lerp(E, 0.45);
        g.add(segment(S, P, ru + 0.08, ru * 0.85 + 0.08, sl, false));
        const sh = new THREE.Mesh(new THREE.SphereGeometry((ru + 0.08) * U, 28, 18), sl);
        sh.scale.set(1, 0.8, 0.94);
        sh.position.copy(S).add(v(0, -0.035, 0));
        g.add(sh);
        // 소매 밑단 접단
        g.add(segment(P.clone().lerp(S, 0.12), P, ru * 0.87 + 0.088, ru * 0.85 + 0.088, sl, false));
        // 접단 박음질: 소매 축에 맞춰 기울인 고리
        const ring = new THREE.Mesh(new THREE.TorusGeometry((ru * 0.868 + 0.093) * U, 0.005 * U, 5, 40), seamOf(mat));
        ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), S.clone().sub(P).normalize());
        ring.position.copy(P.clone().lerp(S, 0.09));
        g.add(ring);
      }
    }
  }

  // ---------- 원피스 스커트 ----------
  if (isDress) {
    const knitD = top === 'knit';
    const dMat = fabric(topDef, 10, knitD ? 'knit' : 'cotton');
    const hipR = R(4.1) + (knitD ? 0.13 : 0.09);
    const hemY = knitD ? 2.35 : 2.45;
    // 셔츠 원피스: 허리끈 아래로 개더 A라인 / 니트 원피스: 상체 밑단에서 그대로 이어지는 일자 미디
    const prof = knitD
      ? [[hipR + 0.06, hemY], [hipR + 0.03, 3.2], [hipR, 4.1], [R(4.22) + 0.15, 4.22], [R(4.3) + 0.13, 4.3]]
      : [[hipR + 0.3, hemY], [hipR + 0.13, 3.3], [hipR, 4.1], [R(4.5) + 0.085, 4.5], [R(4.82) + 0.08, 4.82]];
    const ripple = knitD ? () => 0 : y => 0.035 * Math.min(1, Math.max(0, (4.6 - y) / 1.8));
    const skirt = shapedLathe(prof, DEPTH, dMat, { ripple, folds: 18 });
    g.add(skirt);
    if (knitD) {
      // 골지 밑단 밴드
      const rib = fabric(topDef, 14, 'knit');
      g.add(lathe([[hipR + 0.075, hemY - 0.02], [hipR + 0.07, hemY + 0.18]], DEPTH, rib));
      g.add(hemRim(hemY - 0.02, hipR + 0.075, rib, { tube: 0.02 }));
      // 앞판 케이블이 스커트 아래까지 이어짐
      const cable = fabric({ color: shade(topDef.color, 1.03) }, 1, 'knit');
      for (const ph of [-0.17, 0.17]) {
        const pts = [];
        for (let y = 4.4; y >= hemY + 0.25; y -= 0.15) pts.push(new THREE.Vector3((radiusAt(prof, y) + 0.006) * U * Math.sin(ph), y * U, (radiusAt(prof, y) + 0.006) * U * Math.cos(ph) * DEPTH));
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.016 * U, 6, false), cable));
      }
    } else {
      g.add(hemRim(hemY, hipR + 0.3, dMat, { ripple: 0.035, folds: 18, tube: 0.016 }));
      g.add(hemRim(hemY + 0.08, radiusAt(prof, hemY + 0.08) + 0.004, seamOf(dMat), { ripple: 0.034, folds: 18, tube: 0.005 })); // 밑단 박음질
      // 허리 솔기와 허리끈(같은 원단): 앞 살짝 옆에서 묶은 매듭과 늘어진 두 끈
      const sashMat = fabric({ color: shade(topDef.color, 0.94) }, 4);
      g.add(lathe([[R(4.72) + 0.1, 4.72], [R(4.8) + 0.11, 4.8], [R(4.88) + 0.105, 4.88]], DEPTH, sashMat)); // 허리끈 띠(폭 있게)
      g.add(hemRim(4.72, R(4.72) + 0.1, sashMat, { tube: 0.01 }));
      g.add(hemRim(4.88, R(4.88) + 0.105, sashMat, { tube: 0.01 }));
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.075 * U, 14, 10), sashMat);
      knot.scale.set(1.25, 0.85, 0.55);
      knot.position.copy(onBody(4.8, 0.32, 0.14));
      g.add(knot);
      for (const [dp, len] of [[0.28, 0.55], [0.38, 0.45]]) {
        const a = onBody(4.77, dp, 0.15), b = new THREE.Vector3(a.x + (dp - 0.33) * 0.05, a.y - len * U, 0);
        b.z = (radiusAt(prof, b.y / U) + 0.03) * U * Math.cos(dp) * DEPTH;
        g.add(segment(a, b, 0.04, 0.034, sashMat, true));
      }
      // 앞여밈: 스커트 위로 이어지는 단추와 양쪽 상침
      const btnMat = new THREE.MeshStandardMaterial({ color: '#E9E4DA', roughness: 0.4 });
      const zAt = (y, d) => (radiusAt(prof, y) + d) * U * DEPTH * (1 + ripple(y));
      for (let y = 4.5; y >= 3.2; y -= 0.3) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 * U, 10, 8), btnMat);
        b.scale.z = 0.4;
        b.position.set(0, y * U, zAt(y, 0.012));
        g.add(b);
      }
      for (const dx of [-0.05, 0.05]) {
        const pts = [];
        for (let y = 4.72; y >= hemY + 0.02; y -= 0.1) pts.push(new THREE.Vector3(dx * U, y * U, zAt(y, 0.006)));
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.005 * U, 4, false), seamOf(dMat)));
      }
    }
  }

  // ---------- 아우터 ----------
  slot = 'outer';
  if (hasOuter) {
    const trench = state.outer === 'trench';
    const off = trench ? 0.21 : 0.18;
    const mat = fabric(outerDef, 6, 'wool');
    const hemY = trench ? 2.25 : 3.85;
    const hipR = R(4.1) + off;
    // 몸판: 어깨~엉덩이(블레이저) 또는 무릎 아래(트렌치), 뒷목은 칼라처럼 세움
    const prof = trench
      ? [[hipR + 0.3, hemY], [hipR + 0.12, 3.3], [hipR + 0.02, 4.1], ...offset(body, off, 4.3, 6.28), [0.36, 6.46]]
      : [[hipR + 0.03, hemY], [hipR, 4.1], ...offset(body, off, 4.3, 6.28), [0.35, 6.44]];
    const gap = trench
      ? y => (y < 5.65 ? 0.03 + Math.max(0, 4.2 - y) * 0.06 : 0.03 + ((y - 5.65) / 0.8) ** 1.3 * 0.8)
      : y => (y < 4.75 ? 0.05 + (4.75 - y) * 0.2 : 0.05 + ((y - 4.75) / 1.6) ** 1.25 * 0.8);
    g.add(shapedLathe(prof, DEPTH, mat, { gap }));
    // 밑단과 앞여밈 가장자리에 두께 (한 겹 면이라 가장자리가 종이처럼 보였음)
    const edgeMat = fabric({ color: shade(outerDef.color, 0.92) }, 6, 'wool');
    g.add(hemRim(hemY, prof[0][0], edgeMat, { gap: gap(hemY), tube: 0.02 }));
    const lapStart = trench ? 5.6 : 4.85;
    for (const side of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 24; k++) {
        const y = hemY + (lapStart - hemY) * k / 24, r = radiusAt(prof, y) * U, ph = side * gap(y);
        pts.push(new THREE.Vector3(r * Math.sin(ph), y * U, r * Math.cos(ph) * DEPTH));
      }
      const edge = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.02 * U, 6, false), edgeMat);
      edge.castShadow = true;
      g.add(edge);
    }
    // 뒤판: 가운데 솔기와 트임(벤트)
    {
      const seamTop = trench ? 5.7 : 6.15, pts = [];
      for (let k = 0; k <= 24; k++) {
        const y = hemY + (seamTop - hemY) * k / 24, r = (radiusAt(prof, y) + 0.004) * U;
        pts.push(new THREE.Vector3(0, y * U, -r * DEPTH));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.008 * U, 5, false), edgeMat));
      const ventTop = trench ? 3.4 : 4.3;
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.06 * U, (ventTop - hemY) * U, 0.02 * U), mat);
      vent.position.set(0.03 * U, (hemY + ventTop) / 2 * U, -(radiusAt(prof, (hemY + ventTop) / 2) + 0.012) * DEPTH * U);
      vent.castShadow = true;
      g.add(vent);
    }
    if (trench) { // 등판 요크(스톰 플랩): 어깨 뒤를 덮는 한 겹
      const yokeGap = Math.PI - 1.05;
      const yp = [[R(5.6) + off + 0.025, 5.6], [R(5.9) + off + 0.025, 5.9], [R(6.12) + off + 0.025, 6.12], [0.5 + off, 6.26]];
      g.add(shapedLathe(yp, DEPTH, mat, { gap: () => yokeGap }));
      g.add(hemRim(5.6, R(5.6) + off + 0.025, edgeMat, { gap: yokeGap, tube: 0.016 }));
    }
    // 라펠: V 라인을 따라 접힌 깃
    const lapTop = 6.22, lapBot = trench ? 5.6 : 4.85;
    const width = y => { const t = (y - lapBot) / (lapTop - lapBot); return (trench ? 0.42 : 0.34) * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) * (t > 0.85 ? 0.7 : 1); };
    // 라펠은 몸판보다 아주 조금 밝게 해서 어두운 색에서도 깃 모양이 읽히게
    const lapelMat = fabric({ color: shade(outerDef.color, 1.12) }, 6, 'wool');
    for (const side of [-1, 1]) g.add(lapelStrip(lapBot, lapTop, gap, y => gap(y) + width(y), y => R(y) + off, DEPTH, lapelMat, side));
    if (trench) { // 목 여밈 탭(스로트 래치): 캐릭터 오른쪽 라펠 위쪽에 단추로 고정된 작은 띠
      const ty = 6.02, tph = -(gap(ty) + width(ty) * 0.55);
      patch(0.17, 0.055, ty, tph, off + 0.05, mat, 0.25);
      const tb = new THREE.Mesh(new THREE.SphereGeometry(0.022 * U, 10, 8), new THREE.MeshStandardMaterial({ color: '#2B211C', roughness: 0.35 }));
      tb.scale.set(1, 1, 0.45);
      tb.position.copy(onBody(ty, tph - 0.05, off + 0.064));
      g.add(tb);
    }
    // 라펠 바깥 가장자리 상침과 왼쪽 라펠 단춧구멍(부토니에르)
    const lapAt = (y, phi, lift) => { const r = (R(y) + off + lift) * U; return new THREE.Vector3(r * Math.sin(phi), y * U, r * Math.cos(phi) * DEPTH); };
    const pickMat = new THREE.MeshStandardMaterial({ color: shade(outerDef.color, 0.8), roughness: 0.9 });
    for (const side of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 20; k++) {
        const y = lapBot + 0.06 + (lapTop - 0.04 - lapBot - 0.06) * k / 20, w = width(y);
        const t = w > 0.06 ? (w - 0.035) / w : 0.4; // 바깥 끝에서 조금 안쪽
        pts.push(lapAt(y, side * (gap(y) + w * t), 0.045 - 0.037 * t + 0.006));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.005 * U, 4, false), pickMat));
    }
    {
      const y = lapTop - 0.3, w = width(y);
      const a = lapAt(y + 0.02, gap(y) + w * 0.45, 0.045 - 0.037 * 0.45 + 0.008), b = lapAt(y - 0.02, gap(y) + w * 0.75, 0.045 - 0.037 * 0.75 + 0.008);
      g.add(segment(a, b, 0.011, 0.011, pickMat, false));
    }
    // 소매: 셔츠 커프스가 살짝 보이게 손목 위에서 끝
    for (const a of arms) {
      const { E, C, ru, re, rw } = a;
      const end = C.clone().add(v(0, 0.04, 0));
      upperSleeve(a, ru + 0.13, re + 0.12, mat);
      g.add(segment(E, end, re + 0.12, rw + 0.1, mat, false, { at: 0.12, width: 0.14, amp: 0.06, n: 3 })); // 팔꿈치 안쪽 주름
      g.add(cuffRim(end, rw + 0.1, edgeMat, 0.016));
      if (trench) {
        g.add(segment(end, end.clone().add(v(0, 0.1, 0)), rw + 0.115, rw + 0.115, dark, false)); // 소매 스트랩
        const sbk = new THREE.Mesh(new THREE.TorusGeometry(0.045 * U, 0.011 * U, 6, 4), new THREE.MeshStandardMaterial({ color: '#B9B4AA', roughness: 0.3, metalness: 1 }));
        sbk.rotation.set(Math.PI / 4, Math.PI / 2, 0, 'YXZ'); // 바깥쪽을 향한 사각 버클
        sbk.position.copy(end).add(v(a.s * (rw + 0.13), 0.05, 0));
        g.add(sbk);
      }
      else for (let k = 0; k < 3; k++) { // 블레이저 소매 단추
        const sb = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * U, 0.022 * U, 0.012 * U, 12), new THREE.MeshStandardMaterial({ color: '#2B211C', roughness: 0.35 }));
        sb.rotation.z = Math.PI / 2;
        sb.position.copy(end).add(v(a.s * (rw + 0.098), 0.07 + k * 0.055, -0.01));
        g.add(sb);
      }
    }
    const btnMat = new THREE.MeshStandardMaterial({ color: '#2B211C', roughness: 0.35 });
    const btn = (x, y, offZ) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * U, 0.035 * U, 0.015 * U, 16), btnMat);
      b.rotation.x = Math.PI / 2;
      const r = (R(y) + off) * U, ph = x;
      b.position.set(r * Math.sin(ph), y * U, r * Math.cos(ph) * DEPTH + offZ);
      g.add(b);
    };
    if (trench) {
      for (const y of [4.45, 5.05]) for (const ph of [-0.2, 0.2]) btn(ph, y, 0.004);
      // 건 플랩: 캐릭터 오른쪽 가슴에 덧댄 한 겹 (트렌치의 비대칭 포인트)
      g.add(lapelStrip(5.3, 5.95, () => 0.24, () => 0.92, y => R(y) + off + 0.012, DEPTH, mat, -1));
      { // 플랩 아래 가장자리
        const pts = [];
        for (let k = 0; k <= 12; k++) { const ph = -(0.24 + 0.68 * k / 12), r = (R(5.3) + off + 0.012 + (k === 0 ? 0.045 : 0.045 - 0.037 * k / 12)) * U; pts.push(new THREE.Vector3(r * Math.sin(ph), 5.3 * U, r * Math.cos(ph) * DEPTH)); }
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012 * U, 5, false), edgeMat));
      }
      const belt = new THREE.Mesh(new THREE.TorusGeometry((R(4.78) + off + 0.02) * U, 0.05 * U, 10, 64), mat);
      belt.scale.set(1, DEPTH, 1);
      belt.rotation.x = Math.PI / 2;
      belt.position.y = 4.78 * U;
      g.add(belt);
      // 버클과 견장
      const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.075 * U, 0.016 * U, 8, 4), btnMat);
      buckle.rotation.z = Math.PI / 4;
      buckle.position.copy(onBody(4.78, 0, off + 0.08));
      g.add(buckle);
      for (const ph of [-1.2, 1.2]) patch(0.06, 0.17, 4.78, ph, off + 0.075, mat); // 벨트 고리
      patch(0.1, 0.32, 4.6, 0.14, off + 0.065, mat, 0.12); // 버클 아래로 늘어진 벨트 끝
      for (const y of [4.66, 4.57, 4.48]) { // 벨트 끝의 금속 구멍(아일릿)
        const ey = new THREE.Mesh(new THREE.TorusGeometry(0.014 * U, 0.005 * U, 5, 12), new THREE.MeshStandardMaterial({ color: '#B9B4AA', roughness: 0.3, metalness: 1 }));
        ey.position.copy(onBody(y, 0.14 + (4.6 - y) * 0.1, off + 0.077));
        ey.rotation.y = 0.14;
        g.add(ey);
      }
      for (const a of arms) {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.34 * U, 0.025 * U, 0.12 * U), mat);
        ep.position.copy(a.S).add(v(-a.s * 0.18, 0.2, 0));
        ep.rotation.z = a.s * -0.32;
        ep.castShadow = true;
        g.add(ep);
      }
      for (const ph of [-0.72, 0.72]) patch(0.3, 0.08, 4.15, ph, off + 0.04, mat); // 주머니 플랩
    } else {
      btn(0, 4.68, 0.006);
      // 앞판 다트: 허리 주머니에서 가슴 쪽으로 올라가는 세로 박음질(허리선을 잡아 줌)
      const dartMat = new THREE.MeshStandardMaterial({ color: shade(outerDef.color, 0.84), roughness: 0.9 });
      for (const ph of [-0.78, 0.78]) {
        const pts = [];
        for (let y = 4.32; y <= 5.15; y += 0.083) pts.push(onBody(y, ph * (1 - (y - 4.32) * 0.12), off + 0.006));
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.006 * U, 4, false), dartMat));
      }
      // 허리 주머니 플랩과 가슴 웰트 주머니
      for (const ph of [-0.78, 0.78]) patch(0.32, 0.08, 4.25, ph, off + 0.012, mat);
      patch(0.2, 0.06, 4.47, -0.74, off + 0.012, mat); // 티켓 포켓(캐릭터 오른쪽 주머니 위 작은 플랩)
      patch(0.2, 0.035, 5.55, 0.62, off + 0.01, mat);
      // 포켓 스퀘어: 웰트 위로 두 끝이 살짝 올라옴
      const sq = new THREE.MeshStandardMaterial({ color: '#F3F0E8', roughness: 0.8 });
      patch(0.09, 0.09, 5.6, 0.6, off + 0.004, sq, 0.35);
      patch(0.08, 0.08, 5.6, 0.65, off + 0.002, sq, -0.3);
    }
  }

  // 케이지 보기
  slot = 'cage';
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

// ---------- 옷만 GLB로 내보내기 (Blender 등) ----------
// 템플릿마다 한 번씩 만들어서 그 슬롯의 부품만 떼어 냄. 다른 슬롯은 디테일이 다 보이는 조합으로 둠
// (하의는 셔츠를 넣어 입은 상태라 벨트·주머니까지, 양말은 스커트일 때만 생기므로 스커트로)
const EXPORT_LIST = [
  ...TOPS.map(t => ({ name: `Top_${t.id}`, slot: 'top', set: { top: t.id, outer: 'none', dress: 'none' } })),
  ...DRESSES.filter(d => d.id !== 'none').map(d => ({ name: `Dress_${d.id}`, slot: 'dress', set: { dress: d.id, outer: 'none' } })),
  ...OUTERS.filter(o => o.id !== 'none').map(o => ({ name: `Outer_${o.id}`, slot: 'outer', set: { outer: o.id } })),
  ...BOTTOMS.map(b => ({ name: `Bottom_${b.id}`, slot: 'bottom', set: { bottom: b.id, top: 'shirt', dress: 'none' } })),
  ...SHOES.map(sh => ({ name: `Shoes_${sh.id}`, slot: 'shoes', set: { shoes: sh.id } })),
  { name: 'Socks_crew_white', slot: 'socks', set: { bottom: 'skirt', shoes: 'sneaker', dress: 'none' } },
  { name: 'Socks_dark', slot: 'socks', set: { bottom: 'skirt', shoes: 'loafer', dress: 'none' } },
];
async function exportGarments() {
  const saved = { ...state };
  const root = new THREE.Group();
  root.name = 'Garments';
  const groups = {};
  let i = 0;
  for (const item of EXPORT_LIST) {
    Object.assign(state, saved, item.set);
    build();
    avatar.updateMatrixWorld(true);
    const piece = new THREE.Group();
    piece.name = item.name;
    for (const c of avatar.children) if (c.userData.slot === item.slot) piece.add(c.clone(true));
    // 옷마다 원래 높이 그대로, 옆으로 0.75m씩 한 줄로 늘어놓음 (정면에서 겹치지 않게)
    piece.position.set(i++ * 0.75, 0, 0);
    if (!groups[item.slot]) { groups[item.slot] = new THREE.Group(); groups[item.slot].name = item.slot[0].toUpperCase() + item.slot.slice(1); root.add(groups[item.slot]); }
    groups[item.slot].add(piece);
  }
  Object.assign(state, saved);
  build();
  return new GLTFExporter().parseAsync(root, { binary: true });
}
window.__exportGarments = exportGarments;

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
chips(document.getElementById('tops'), TOPS, 'top', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('outers'), OUTERS, 'outer', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('outerColors'), OUTER_COLORS, 'outerColor', (b, it) => { b.className = 'sw'; b.style.background = it.color; b.title = it.label; b.setAttribute('aria-label', '아우터 ' + it.label); });
chips(document.getElementById('dresses'), DRESSES, 'dress', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('dressColors'), DRESS_COLORS, 'dressColor', (b, it) => { b.className = 'sw'; b.style.background = it.color; b.title = it.label; b.setAttribute('aria-label', '원피스 ' + it.label); });
chips(document.getElementById('bottoms'), BOTTOMS, 'bottom', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('shoes'), SHOES, 'shoes', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('shirts'), SHIRTS, 'shirt', (b, it) => {
  b.className = 'sw'; b.title = it.label; b.setAttribute('aria-label', it.label);
  b.style.background = it.stripe ? `repeating-linear-gradient(90deg, ${it.stripe} 0 3px, ${it.color} 3px 9px)` : it.color;
});
chips(document.getElementById('pants'), PANTS, 'pants', (b, it) => { b.className = 'sw'; b.style.background = it.color; b.title = it.label; b.setAttribute('aria-label', it.label); });
chips(document.getElementById('hairs'), HAIRS, 'hair', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('hairColors'), HAIR_COLORS, 'hairColor', (b, it) => { b.className = 'sw'; b.style.background = it; b.setAttribute('aria-label', '헤어 컬러 ' + it); });
chips(document.getElementById('brows'), BROWS, 'brow', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('eyeSizes'), EYE_SIZES, 'eyeSize', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
document.getElementById('freckles').addEventListener('change', e => { state.freckles = e.target.checked; build(); });
chips(document.getElementById('faces'), FACES, 'face', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('lips'), LIPS, 'lip', (b, it) => { b.className = 'sw'; b.style.background = it.color; b.title = it.label; b.setAttribute('aria-label', '립 컬러 ' + it.label); });
chips(document.getElementById('eyes'), EYES, 'eye', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
chips(document.getElementById('exprs'), EXPRS, 'expr', (b, it) => { b.className = 'chip'; b.textContent = it.label; });
document.getElementById('blush').addEventListener('change', e => { state.blush = e.target.checked; build(); });
document.getElementById('faceCam').addEventListener('change', e => setFaceCam(e.target.checked));
document.getElementById('cage').addEventListener('change', e => { state.cage = e.target.checked; if (cageMesh) cageMesh.visible = state.cage; });
document.getElementById('spin').addEventListener('change', e => { state.spin = e.target.checked; });
document.getElementById('grid').addEventListener('change', e => { state.grid = e.target.checked; if (gridLines) gridLines.visible = state.grid; });

function setFaceCam(on) {
  state.faceCam = on;
  document.getElementById('faceCam').checked = on;
  const dir = camera.position.clone().sub(controls.target).setY(0).normalize();
  const target = on ? new THREE.Vector3(0, 6.95 * U, 0) : new THREE.Vector3(0, 0.92, 0);
  const dist = on ? 1.0 : 5.2;
  controls.target.copy(target);
  camera.position.copy(target).addScaledVector(dir, dist).setY(on ? 6.98 * U : 1.05);
  controls.minDistance = on ? 0.6 : 1.6;
}

// URL 파라미터로 초기 상태 지정 (예: ?preset=B5&shirt=black&spin=0)
const q = new URLSearchParams(location.search);
for (const k of ['preset', 'shirt', 'pants', 'hair', 'eye', 'expr', 'face', 'lip', 'brow', 'eyeSize', 'top', 'outer', 'outerColor', 'bottom', 'shoes', 'dress', 'dressColor']) if (q.get(k)) state[k] = q.get(k);
if (q.get('hc')) state.hairColor = HAIR_COLORS[+q.get('hc')] ?? state.hairColor;
if (q.get('freckles') === '1') { state.freckles = true; document.getElementById('freckles').checked = true; }
if (q.get('blush') === '0') { state.blush = false; document.getElementById('blush').checked = false; }
if (q.get('spin') === '0') { state.spin = false; document.getElementById('spin').checked = false; }
if (q.get('cage') === '1') { state.cage = true; document.getElementById('cage').checked = true; }
if (q.get('angle')) { const a = parseFloat(q.get('angle')) * Math.PI / 180; camera.position.set(Math.sin(a) * 5.2, 1.05, Math.cos(a) * 5.2); }
for (const [id, key, list] of [['presets', 'preset', PRESETS], ['shirts', 'shirt', SHIRTS], ['pants', 'pants', PANTS],
  ['hairs', 'hair', HAIRS], ['hairColors', 'hairColor', HAIR_COLORS], ['eyes', 'eye', EYES], ['exprs', 'expr', EXPRS], ['faces', 'face', FACES], ['lips', 'lip', LIPS], ['brows', 'brow', BROWS], ['eyeSizes', 'eyeSize', EYE_SIZES],
  ['tops', 'top', TOPS], ['outers', 'outer', OUTERS], ['outerColors', 'outerColor', OUTER_COLORS], ['bottoms', 'bottom', BOTTOMS], ['shoes', 'shoes', SHOES]]) {
  [...document.getElementById(id).children].forEach((c, i) => c.setAttribute('aria-pressed', String((list[i].id ?? list[i]) === state[key])));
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
if (q.get('cam') === 'face') setFaceCam(true);
// 옷 클로즈업용 시점: cam=top(상반신), cam=feet(발)
if (q.get('cam') === 'top' || q.get('cam') === 'feet') {
  const top = q.get('cam') === 'top', a = parseFloat(q.get('angle') || '0') * Math.PI / 180;
  const ty = (top ? 5.3 : 0.6) * U, d = top ? 2.1 : 1.3;
  controls.target.set(0, ty, 0);
  camera.position.set(Math.sin(a) * d, ty + (top ? 0.05 : 0.25), Math.cos(a) * d);
  controls.minDistance = 0.6;
}

// 앰비언트 오클루전(GTAO): 깃 아래, 벨트, 주머니, 겹친 옷 사이에 옅은 접촉 그림자
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1, 1);
gtao.updateGtaoMaterial({ radius: 0.12, distanceExponent: 1.5, thickness: 1, scale: 1, samples: 16 });
gtao.blendIntensity = 0.8;
// 넓은 바닥은 AO 계산에서 빼서 지평선에 어두운 띠가 생기지 않게 (발밑은 그림자와 받침대가 맡음)
const gtaoRender = gtao.render.bind(gtao);
gtao.render = (...args) => { floor.visible = false; gtaoRender(...args); floor.visible = true; };
composer.addPass(gtao);
composer.addPass(new OutputPass());
function resizeComposer() {
  const w = stage.clientWidth, h = stage.clientHeight, pr = renderer.getPixelRatio();
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
}
new ResizeObserver(resizeComposer).observe(stage);
resizeComposer();
// 후처리 경로에서는 배경색도 톤매핑을 거쳐 바닥 끝과 배경 사이에 띠가 생김.
// 톤매핑 결과가 원래 배경색이 되도록 배경색을 거꾸로 맞춰 둔다.
function neutralTone(c) {
  const start = 0.76, desat = 0.15, x = Math.min(c.r, c.g, c.b), off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  let r = c.r - off, g = c.g - off, b = c.b - off;
  const peak = Math.max(r, g, b);
  if (peak < start) return new THREE.Color(r, g, b);
  const d = 1 - start, np = 1 - d * d / (peak + d - start), k = np / peak;
  r *= k; g *= k; b *= k;
  const t = 1 - 1 / (desat * (peak - np) + 1);
  return new THREE.Color(r + (np - r) * t, g + (np - g) * t, b + (np - b) * t);
}
const bgDirect = scene.background.clone(), bgComposed = bgDirect.clone();
for (let i = 0; i < 60; i++) { const o = neutralTone(bgComposed); bgComposed.r += bgDirect.r - o.r; bgComposed.g += bgDirect.g - o.g; bgComposed.b += bgDirect.b - o.b; }
const fogDirect = scene.fog.color.clone();
function setAO(on) { state.ao = on; scene.background = on ? bgComposed : bgDirect; scene.fog.color.copy(on ? bgComposed : fogDirect); }
if (q.get('ao') === '0') document.getElementById('ao').checked = false;
setAO(document.getElementById('ao').checked);
document.getElementById('ao').addEventListener('change', e => setAO(e.target.checked));
document.getElementById('exportGlb').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true; btn.textContent = '내보내는 중…';
  try {
    const buf = await exportGarments();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }));
    a.download = 'avatar-garments.glb';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } finally { btn.disabled = false; btn.textContent = '옷만 GLB로 내보내기'; }
});

renderer.setAnimationLoop(() => {
  if (state.spin && avatar) avatar.rotation.y += 0.004;
  controls.update();
  if (state.ao) composer.render(); else renderer.render(scene, camera);
});
window.__avatarReady = true;
