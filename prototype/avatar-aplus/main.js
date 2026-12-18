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
  hair: 'bob', hairColor: HAIR_COLORS[0], eye: 'round', expr: 'basic', blush: true, faceCam: false, face: 'oval', lip: 'natural', brow: 'arch', eyeSize: 'M', freckles: false };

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
  const shirtDef = SHIRTS.find(s => s.id === state.shirt);
  const pantsDef = PANTS.find(s => s.id === state.pants);
  const shirt = fabric(shirtDef, 10);
  const sleeve = fabric(shirtDef, 3);
  const pants = fabric(pantsDef);
  const dark = new THREE.MeshStandardMaterial({ color: '#2A2522', roughness: 0.6 });
  const leather = new THREE.MeshStandardMaterial({ color: '#4A2F22', roughness: 0.32, metalness: 0 }); // 광택은 옷 소재에만
  const DEPTH = 0.62;

  const g = new THREE.Group();
  const body = bodyProfile(p);

  // 몸통 (셔츠·바지에 대부분 가려짐)
  g.add(lathe(body, DEPTH, skin));

  // 목·머리·얼굴·헤어
  g.add(segment(v(0, 6.2), v(0, 6.62), 0.2, 0.18, skin));
  buildHead(g, skin);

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
  // 스탠드 칼라: 짧은 원통이라 스트라이프가 세로로 이어짐
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * U, 0.27 * U, 0.17 * U, 40, 1, true), fabric(shirtDef, 3));
  collar.material.side = THREE.DoubleSide;
  collar.scale.z = 0.9;
  collar.position.copy(v(0, 6.4, 0.01));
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
for (const k of ['preset', 'shirt', 'pants', 'hair', 'eye', 'expr', 'face', 'lip', 'brow', 'eyeSize']) if (q.get(k)) state[k] = q.get(k);
if (q.get('hc')) state.hairColor = HAIR_COLORS[+q.get('hc')] ?? state.hairColor;
if (q.get('freckles') === '1') { state.freckles = true; document.getElementById('freckles').checked = true; }
if (q.get('blush') === '0') { state.blush = false; document.getElementById('blush').checked = false; }
if (q.get('spin') === '0') { state.spin = false; document.getElementById('spin').checked = false; }
if (q.get('cage') === '1') { state.cage = true; document.getElementById('cage').checked = true; }
if (q.get('angle')) { const a = parseFloat(q.get('angle')) * Math.PI / 180; camera.position.set(Math.sin(a) * 5.2, 1.05, Math.cos(a) * 5.2); }
for (const [id, key, list] of [['presets', 'preset', PRESETS], ['shirts', 'shirt', SHIRTS], ['pants', 'pants', PANTS],
  ['hairs', 'hair', HAIRS], ['hairColors', 'hairColor', HAIR_COLORS], ['eyes', 'eye', EYES], ['exprs', 'expr', EXPRS], ['faces', 'face', FACES], ['lips', 'lip', LIPS], ['brows', 'brow', BROWS], ['eyeSizes', 'eyeSize', EYE_SIZES]]) {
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

renderer.setAnimationLoop(() => {
  if (state.spin && avatar) avatar.rotation.y += 0.004;
  controls.update();
  renderer.render(scene, camera);
});
window.__avatarReady = true;
