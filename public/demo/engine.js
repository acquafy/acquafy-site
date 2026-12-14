// Motor 3D da demonstração (/demo). A página (components/demo/ProductDemo.tsx) carrega este módulo e fala com ele
// por window.AcquafyDemo. A câmera, o enquadramento, a luz e os efeitos dependem só da posição da rolagem:
// rolar para frente ou para trás dá sempre o mesmo quadro.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm";
import { DRACOLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/DRACOLoader.js/+esm";

const DRACO = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/";
const DPR_CAP = 1.5;

// Enquadramento por tipo de capítulo. az = azimute (0 = frente), el = elevação, d = distância em "tamanhos do produto",
// y = altura do alvo em fração da altura do produto; up / upd = sobe o produto na tela no celular / no computador, em fração da altura (padrão 0,18 / 0). O lado do texto vem da página (data-side) e empurra o produto para o outro lado.
const SHOTS = {
  hero: { az: 28, el: 18, d: 4.1, y: 0.5, up: -0.04, upd: -0.05 },
  agua: { az: -30, el: 20, d: 3.5, y: 0.5 },
  painel: { az: -8, el: 24, d: 2.5, y: 0.72 },
  ai: { az: 32, el: 22, d: 3.1, y: 0.6 },
  app: { az: 148, el: 28, d: 3.5, y: 0.5 },
  filtros: { az: 90, el: 16, d: 3.4, y: 0.5 },
  waas: { az: -90, el: 18, d: 3.4, y: 0.5 },
  numeros: { az: 210, el: 34, d: 3.6, y: 0.5 },
  cores: { az: -34, el: 20, d: 3.3, y: 0.5 },
  versoes: { az: 24, el: 19, d: 3.9, y: 0.5, up: 0.24 },
};

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

let renderer, scene, camera, product, reflection, size = { h: 0.44, w: 0.3, dz: 0.3, r: 0.3 };
let bodyMats = [];
let screenMat = null;
let shine, key, fill, rim, hemi;
let anchors = [];
let needs = true;
let lastY = -1;
let loadToken = 0;
const targetColour = new THREE.Color("#ffffff");
const draco = new DRACOLoader().setDecoderPath(DRACO);
const loader = new GLTFLoader().setDRACOLoader(draco);
const cache = new Map(); // modelo já carregado → reaproveita a instância ao voltar para o produto
let listener = () => {};

/* ── Rolagem → quadro ──────────────────────────────────────── */

function measure() {
  const vh = innerHeight;
  anchors = [...document.querySelectorAll("[data-shot]")].map((el) => {
    const top = el.getBoundingClientRect().top + scrollY;
    const kind = el.dataset.shot;
    let y = top + Math.max(0, el.offsetHeight - vh) * 0.35;
    if (kind === "hero") y = 0;
    if (kind === "versoes") y = Math.min(top, document.documentElement.scrollHeight - vh);
    const side = el.dataset.side === "right" ? -1 : el.dataset.side === "left" ? 1 : 0;
    return { kind, y, side, from: top - vh * 0.4, to: top + el.offsetHeight - vh * 0.6 };
  });
  fitHero();
  needs = true;
}

// Abertura: o produto ocupa o espaço entre o texto (nome, preço) e os botões, centralizado na vertical.
// A página marca os dois limites com data-hero-top e data-hero-bottom; aqui se calcula a distância e o deslocamento
// da câmera que fazem a caixa do produto caber nesse vão (88% da altura, sem passar de 90% da largura).
let heroFit = null;
const fitCam = new THREE.PerspectiveCamera();
function heroDist(d) {
  return d * size.r * Math.max(1, 0.95 / camera.aspect) * (innerWidth <= 820 ? 0.72 : 1);
}
function projectBox(dist) {
  const s = SHOTS.hero;
  fitCam.copy(camera);
  fitCam.clearViewOffset();
  const az = THREE.MathUtils.degToRad(s.az), el = THREE.MathUtils.degToRad(s.el);
  const ly = s.y * size.h;
  fitCam.position.set(Math.sin(az) * Math.cos(el) * dist, ly + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
  fitCam.lookAt(0, ly, 0);
  fitCam.updateMatrixWorld();
  const base = size.h * 0.035;
  let t = Infinity, b = -Infinity, l = Infinity, r = -Infinity;
  const v = new THREE.Vector3();
  for (const x of [-size.w / 2, size.w / 2])
    for (const y of [base, base + size.h])
      for (const z of [-size.dz / 2, size.dz / 2]) {
        v.set(x, y, z).project(fitCam);
        const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (0.5 - v.y * 0.5) * innerHeight;
        t = Math.min(t, sy); b = Math.max(b, sy); l = Math.min(l, sx); r = Math.max(r, sx);
      }
  return { t, b, l, r };
}
function fitHero() {
  heroFit = null;
  const top = document.querySelector("[data-hero-top]"), bottom = document.querySelector("[data-hero-bottom]");
  if (!top || !bottom || !camera || !product) return;
  const gapT = top.getBoundingClientRect().bottom + scrollY, gapB = bottom.getBoundingClientRect().top + scrollY;
  if (gapB - gapT < 80) return;
  const base = heroDist(SHOTS.hero.d);
  const p0 = projectBox(base);
  // a altura na tela cai na proporção inversa da distância: uma correção e uma conferência bastam
  let dist = base * Math.max((p0.b - p0.t) / ((gapB - gapT) * 0.88), (p0.r - p0.l) / (innerWidth * 0.9));
  const p1 = projectBox(dist);
  dist *= Math.max((p1.b - p1.t) / ((gapB - gapT) * 0.88), (p1.r - p1.l) / (innerWidth * 0.9));
  const p2 = projectBox(dist);
  const off = ((p2.t + p2.b) / 2 - (gapT + gapB) / 2) / innerHeight;
  heroFit = { d: dist / heroDist(1), up: off, upd: off };
}

function shotAt(y) {
  const pick = (a) => ({ up: 0.18, upd: 0, ...SHOTS[a.kind], ...(a.kind === "hero" && heroFit ? heroFit : null), side: a.side });
  if (!anchors.length) return { up: 0.18, upd: 0, ...SHOTS.hero, ...heroFit, side: 0 };
  let i = 0;
  while (i < anchors.length - 1 && y >= anchors[i + 1].y) i++;
  const a = anchors[i], b = anchors[Math.min(i + 1, anchors.length - 1)];
  if (a === b || reduce.matches) return pick(b !== a && y > (a.y + b.y) / 2 ? b : a);
  const t = smooth(clamp01((y - a.y) / Math.max(1, b.y - a.y)));
  const A = pick(a), B = pick(b);
  return { az: A.az + wrap(B.az - A.az) * t, el: lerp(A.el, B.el, t), d: lerp(A.d, B.d, t), y: lerp(A.y, B.y, t), side: lerp(A.side, B.side, t), up: lerp(A.up, B.up, t), upd: lerp(A.upd, B.upd, t) };
}

function weight(kind, y) {
  const a = anchors.find((x) => x.kind === kind);
  if (!a) return { w: 0, t: 0 };
  const vh = innerHeight;
  return {
    w: clamp01((y - a.from) / (vh * 0.35)) * clamp01((a.to - y) / (vh * 0.35)),
    t: clamp01((y - a.from) / Math.max(1, a.to - a.from)),
  };
}

/* ── Cena ──────────────────────────────────────────────────── */

function radial(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildScene(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, DPR_CAP));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; // mais contraste e cor que o AgX
  renderer.toneMappingExposure = 1.05;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);

  // Iluminação de estúdio no esquema da referência: quase toda a luz vem do ambiente refletido (softboxes),
  // com poucas luzes diretas e fracas. Isso dá brilho limpo nas curvas e linhas de luz nítidas, sem sombra dura.
  //  · teto: um softbox grande e suave + uma grade discreta de LEDs hexagonais (o reflexo assinatura da referência)
  //  · laterais: duas faixas verticais altas, que desenham as bordas do produto
  //  · fundo: degradê branco em cima e cinza-claro embaixo, como um estúdio infinito
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(10, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader:
        "varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 top = vec3(0.62); vec3 mid = vec3(0.3); vec3 low = vec3(0.05);" +
        "vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.6, h)) : mix(mid, low, smoothstep(0.0, -0.5, h)); gl_FragColor = vec4(c, 1.0); }",
    }),
  );
  env.add(sky);
  const glow = (w, h, power) => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    grd.addColorStop(0, "#fff");
    grd.addColorStop(0.7, "#fff");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, side: THREE.DoubleSide });
    m.color.setScalar(power);
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  };
  const top = glow(5, 3, 2.4);
  top.position.set(0, 4.5, 0.5);
  top.rotation.x = Math.PI / 2;
  env.add(top);
  const hexMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(3.2), side: THREE.DoubleSide });
  const hex = new THREE.CircleGeometry(0.2, 6);
  for (let r = -1; r <= 1; r++)
    for (let q = -2; q <= 2; q++) {
      const m = new THREE.Mesh(hex, hexMat);
      m.position.set(q * 0.46 + (r % 2 ? 0.23 : 0), 4.4, 2.2 + r * 0.4);
      m.rotation.x = Math.PI / 2;
      env.add(m);
    }
  for (const side of [-1, 1]) {
    const strip = glow(0.6, 5, 3.4);
    strip.position.set(side * 4.2, 1.6, 1.2);
    strip.rotation.y = side * -Math.PI / 2.4;
    env.add(strip);
  }
  const back = glow(4, 2.2, 1.2);
  back.position.set(0, 2, -5);
  env.add(back);
  scene.environment = pmrem.fromScene(env, 0.035).texture;

  hemi = new THREE.HemisphereLight(0xffffff, 0xdfe4ea, 0.14);
  key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(-1.5, 3, 2); // luz mais forte à esquerda: o lado que o produto mostra (direita) fica com a cor fiel, sem lavar
  fill = new THREE.DirectionalLight(0xf5f7ff, 0.3);
  fill.position.set(2, 1.5, 1.5);
  rim = new THREE.DirectionalLight(0xdfe7ff, 0);
  rim.position.set(-2, 1.6, -2.4);
  [hemi, key, fill, rim].forEach((l) => l.layers.enable(1));
  scene.add(hemi, key, fill, rim);

  buildWater();

  // Sombra de contato em duas camadas: uma curta e firme junto à base, outra larga e suave
  const shadowMat = (stops) => new THREE.MeshBasicMaterial({ map: radial(stops), transparent: true, depthWrite: false, toneMapped: false });
  const near = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat([[0, "rgba(10,30,70,.16)"], [0.55, "rgba(10,30,70,.08)"], [1, "rgba(10,30,70,0)"]]));
  const wide = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat([[0, "rgba(2,51,195,.10)"], [0.6, "rgba(2,51,195,.04)"], [1, "rgba(2,51,195,0)"]]));
  near.name = "shadow-near";
  wide.name = "shadow-wide";
  for (const m of [near, wide]) {
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.001;
    m.renderOrder = 2;
    scene.add(m);
  }

  // Luz de destaque: uma fonte suave que passa pela superfície do produto (filtragem: da esquerda para a direita; App e AI: de cima para baixo)
  shine = new THREE.PointLight(0xe6eeff, 0, 1, 0);
  shine.layers.enable(1);
  scene.add(shine);
}

/** Encaixa a imagem da tela dentro da moldura (a malha da tela é maior que a moldura em alguns modelos). */
function fitScreen(root) {
  let screen = null, frame = null;
  root.traverse((o) => {
    if (!o.isMesh) return;
    const names = [].concat(o.material).map((m) => m.name);
    if (names.includes("Tela_UI")) screen = o;
    if (names.includes("Modulo_Tela")) frame = o;
  });
  if (!screen || !frame) return;
  screen.geometry.computeBoundingBox();
  frame.geometry.computeBoundingBox();
  const s = screen.geometry.boundingBox, f = frame.geometry.boundingBox;
  const k = Math.min(1, ((f.max.x - f.min.x) * 0.9) / (s.max.x - s.min.x), ((f.max.y - f.min.y) * 0.9) / (s.max.y - s.min.y));
  if (k >= 1) return;
  const c = s.getCenter(new THREE.Vector3());
  screen.geometry.translate(-c.x, -c.y, -c.z);
  screen.geometry.scale(k, k, k);
  screen.geometry.translate(c.x, c.y, c.z);
}

function prepare(root, opts) {
  // a tela do GLB já vem no tamanho e no contorno da abertura (sem reduzir)
  const mats = new Set();
  let scr = null;
  root.traverse((o) => {
    if (!o.isMesh) return;
    [].concat(o.material).forEach((m) => {
      mats.add(m);
      if (m.name === "Tela_UI") scr = m;
    });
  });
  mats.forEach((m) => "envMapIntensity" in m && (m.envMapIntensity = m.metalness >= 0.9 ? 1.25 : 1.0));
  // O aço escovado vem com anisotropia, mas as malhas não têm tangentes: no three isso deixa as laterais pretas.
  mats.forEach((m) => {
    if (m.anisotropy) m.anisotropy = 0;
    // Neon azul/ciano dos Premium e do Media: com intensidade 8 ele estoura para branco; mais baixo, mantém a cor das fotos
    if (/^Neon_/.test(m.name)) m.emissiveIntensity = 1.6;
    // Acrílico preto e vidro da tela: lisos e brilhantes como nas fotos (refletem o estúdio)
    if (/^(Acrilico_Arte|Modulo_Tela|Tela_UI)$/.test(m.name)) {
      m.roughness = Math.min(m.roughness, 0.06);
      if ("clearcoat" in m) { m.clearcoat = 1; m.clearcoatRoughness = 0.03; }
    }
    // Plástico branco de todas as peças com verniz leve (antes só o corpo que troca de cor tinha)
    if (m.name === "Plastico_Branco" && "clearcoat" in m) { m.clearcoat = Math.max(m.clearcoat || 0, 0.5); m.clearcoatRoughness = 0.1; }
    // Mosaico da frente: é um ladrilho que se repete (o UP vem com a textura presa em uma só repetição)
    if (m.name === "Hex_Frontal" && m.map) {
      m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping;
      m.map.needsUpdate = true;
    }
  });
  mats.forEach((m) => ["map", "emissiveMap", "normalMap", "roughnessMap", "metalnessMap"].forEach((k) => m[k] && (m[k].anisotropy = renderer.capabilities.getMaxAnisotropy())));
  const body = [...mats].filter((m) => opts.body && m.name === opts.body);
  body.forEach((m) => {
    if ("clearcoat" in m) {
      m.clearcoat = Math.max(m.clearcoat || 0, 0.6);
      m.clearcoatRoughness = 0.08;
    }
  });
  if (scr) scr.userData.own = scr.emissiveMap; // tela que veio no GLB (usada quando a versão não pede outra)
  // UP: o UV do mosaico vai de 0 a 1 na frente toda; leva à mesma densidade dos outros Essentials (≈7,6 × 3,7 ladrilhos)
  root.traverse((o) => {
    if (!o.isMesh || o.material.name !== "Hex_Frontal") return;
    const uv = o.geometry.attributes.uv;
    let maxU = 0;
    for (let i = 0; i < uv.count; i++) maxU = Math.max(maxU, Math.abs(uv.getX(i)));
    if (maxU > 1.5) return;
    let maxV = 0;
    for (let i = 0; i < uv.count; i++) maxV = Math.max(maxV, uv.getY(i));
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7.56, (uv.getY(i) * 3.72) / maxV);
    uv.needsUpdate = true;
  });
  const label = findLabel(root);
  const box = new THREE.Box3().setFromObject(root);
  const sz = box.getSize(new THREE.Vector3());
  // centraliza o produto no eixo da câmera (alguns GLB não vêm com a origem no meio da peça)
  const ctr = box.getCenter(new THREE.Vector3());
  root.position.x -= ctr.x;
  root.position.z -= ctr.z;
  return { body, scr, label, size: { h: sz.y, w: sz.x, dz: sz.z, r: Math.max(sz.x, sz.y, sz.z) } };
}

/* ── Rótulo da bandeja: o nome da versão escolhida ──────────────
   Cada arquivo 3D traz um nome só (o Compact diz "FIT", as SPARK dizem o nome da versão base). O nome original sai da malha
   e entra uma placa com o nome da versão, na mesma fonte dos 3D (LT Energy Bold), mesma altura de letra e mesmo lugar. */
const LABEL_FONT = "LTEnergy";
const fontReady = new FontFace(LABEL_FONT, "url(/demo/fonts/LTEnergy.ttf)").load().then((f) => (document.fonts.add(f), true)).catch(() => false);

function findLabel(root) {
  root.updateMatrixWorld(true);
  let found = null;
  root.traverse((o) => {
    if (found || !o.isMesh || o.material.name !== "Rotulo_Preto") return;
    const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal;
    const w = new THREE.Vector3();
    let minY = Infinity;
    for (let i = 0; i < pos.count; i++) minY = Math.min(minY, w.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).y);
    // Premium: a malha é só o nome (Rotulo_PRESTIGE…). Essentials: a malha tem "NEO" em cima e o nome embaixo → só os triângulos de baixo
    const whole = /^Rotulo_/.test(o.name);
    const isLow = (i) => whole || w.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).y < minY + 0.04;
    const pts = [], n = new THREE.Vector3(), tmp = new THREE.Vector3();
    const nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < pos.count; i++)
      if (isLow(i)) {
        pts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
        if (nor) n.add(tmp.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize());
      }
    if (!pts.length) return;
    if (whole) o.visible = false;
    else if (g.index) {
      const idx = g.index.array, keep = [];
      for (let t = 0; t < idx.length; t += 3) if (!(isLow(idx[t]) && isLow(idx[t + 1]) && isLow(idx[t + 2]))) keep.push(idx[t], idx[t + 1], idx[t + 2]);
      g.setIndex(keep);
    }
    // plano do rótulo: o eixo de menor espalhamento dos pontos das letras (as letras são finas) é a normal;
    // o sentido "para fora" vem da média das normais. "Para cima" = vertical do mundo projetada no plano.
    const avgN = n.clone().normalize();
    const c = new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3());
    n.copy(planeNormal(pts));
    // "para fora": do centro da peça para o rótulo (as normais de alguns arquivos vêm invertidas)
    const mid = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3());
    const out = c.clone().sub(mid).setY(0);
    if (out.lengthSq() > 1e-8 ? n.dot(out) < 0 : n.dot(avgN) < 0) n.negate();
    const up = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y);
    if (up.lengthSq() < 0.01) up.set(0, 0, -1).addScaledVector(n, -n.z);
    up.normalize();
    const right = new THREE.Vector3().crossVectors(up, n).normalize();
    let h0 = Infinity, h1 = -Infinity, r0 = Infinity, r1 = -Infinity;
    for (const p of pts) {
      tmp.subVectors(p, c);
      h0 = Math.min(h0, tmp.dot(up)); h1 = Math.max(h1, tmp.dot(up));
      r0 = Math.min(r0, tmp.dot(right)); r1 = Math.max(r1, tmp.dot(right));
    }
    // centro pelo retângulo das letras no plano (não pela caixa do mundo)
    c.addScaledVector(up, (h0 + h1) / 2).addScaledVector(right, (r0 + r1) / 2);
    found = { center: c, normal: n, up, right, cap: h1 - h0, width: r1 - r0, mats: new Map() };
  });
  return found;
}

/** Normal do plano que melhor passa pelos pontos (autovetor do menor autovalor da covariância, por Jacobi). */
function planeNormal(pts) {
  const m = new THREE.Vector3();
  pts.forEach((p) => m.add(p));
  m.divideScalar(pts.length);
  const a = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of pts) {
    const d = [p.x - m.x, p.y - m.y, p.z - m.z];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) a[i][j] += d[i] * d[j];
  }
  const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let sweep = 0; sweep < 24; sweep++) {
    for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(a[p][q]) < 1e-18) continue;
      const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]);
      const c = Math.cos(th), s = Math.sin(th);
      for (let k = 0; k < 3; k++) {
        const akp = a[k][p], akq = a[k][q];
        a[k][p] = c * akp - s * akq;
        a[k][q] = s * akp + c * akq;
      }
      for (let k = 0; k < 3; k++) {
        const apk = a[p][k], aqk = a[q][k];
        a[p][k] = c * apk - s * aqk;
        a[q][k] = s * apk + c * aqk;
      }
      for (let k = 0; k < 3; k++) {
        const vkp = v[k][p], vkq = v[k][q];
        v[k][p] = c * vkp - s * vkq;
        v[k][q] = s * vkp + c * vkq;
      }
    }
  }
  let k = 0;
  for (let i = 1; i < 3; i++) if (a[i][i] < a[k][k]) k = i;
  return new THREE.Vector3(v[0][k], v[1][k], v[2][k]).normalize();
}

function labelTexture(text) {
  const F = 160;
  const c = document.createElement("canvas");
  const g = c.getContext("2d");
  const font = (px) => `bold ${px}px ${LABEL_FONT}, Impact, sans-serif`;
  // "H₂": a fonte não tem o ₂ → "2" menor e mais baixo
  const parts = text.split(/(₂)/).filter(Boolean).map((t) => (t === "₂" ? { t: "2", px: F * 0.62, dy: F * 0.12 } : { t, px: F, dy: 0 }));
  g.font = font(F);
  const cap = g.measureText("H").actualBoundingBoxAscent || F * 0.72;
  let wTot = 0;
  for (const q of parts) { g.font = font(q.px); q.w = g.measureText(q.t).width; wTot += q.w; }
  const pad = F * 0.1;
  c.width = Math.ceil(wTot + pad * 2);
  c.height = Math.ceil(cap + F * 0.24 + pad * 2);
  g.fillStyle = "#0a0a0d";
  let x = pad;
  for (const q of parts) { g.font = font(q.px); g.fillText(q.t, x, pad + cap + q.dy); x += q.w; }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return { t, aspect: c.width / c.height, capFrac: cap / c.height, capCenter: (pad + cap / 2) / c.height };
}

async function setLabel(entry, text) {
  const L = entry.label;
  if (!L) return;
  for (const m of [entry.labelMesh, entry.labelMirror]) m?.parent?.remove(m);
  entry.labelMesh = entry.labelMirror = null;
  if (!text) return;
  await fontReady;
  let mat = L.mats.get(text);
  if (!mat) {
    const tx = labelTexture(text);
    mat = new THREE.MeshStandardMaterial({ map: tx.t, transparent: true, roughness: 1, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    mat.userData = tx;
    L.mats.set(text, mat);
  }
  const { aspect, capFrac, capCenter } = mat.userData;
  const hWorld = L.cap / capFrac;
  const geo = new THREE.PlaneGeometry(hWorld * aspect, hWorld, 48, 4);
  // a placa é desenhada com a letra centrada no "centro da caixa-alta" do rótulo original
  geo.translate(0, (capCenter - 0.5) * hWorld, 0);
  // a frente da bandeja é curva: cada ponto da placa é projetado sobre a superfície da peça (pouco acima dela)
  const basis = new THREE.Matrix4().makeBasis(L.right, L.up, L.normal);
  const origin = entry.root.position.clone();
  entry.root.position.set(0, 0, 0);
  entry.root.updateMatrixWorld(true);
  const targets = [];
  entry.root.traverse((o) => o.isMesh && o.visible && o.material.name !== "Rotulo_Preto" && targets.push(o));
  const rc = new THREE.Raycaster();
  const back = L.normal.clone().negate();
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(basis).add(L.center);
    rc.set(v.clone().addScaledVector(L.normal, 0.03), back);
    rc.far = 0.06;
    const hit = rc.intersectObjects(targets, false)[0];
    if (hit) v.copy(hit.point);
    v.addScaledVector(L.normal, 0.0005);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  entry.root.position.copy(origin);
  entry.root.updateMatrixWorld(true);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 3;
  const mirror = mesh.clone();
  mirror.layers.set(1);
  entry.root.add(mesh);
  entry.mirror.add(mirror);
  entry.labelMesh = mesh;
  entry.labelMirror = mirror;
  needs = true;
}

/** Tela da versão escolhida (as SPARK e SPARK H₂ mostram outras opções de água). Sem URL: volta à tela do GLB. */
const screens = new Map();
function setScreen(url) {
  const m = screenMat;
  if (!m) return;
  const apply = (t) => {
    if (m !== screenMat) return;
    m.emissiveMap = t;
    m.emissive = new THREE.Color(0xffffff);
    m.needsUpdate = true;
    needs = true;
  };
  if (!url) return apply(m.userData.own ?? m.emissiveMap);
  if (screens.has(url)) return apply(screens.get(url));
  new THREE.TextureLoader().load(url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    screens.set(url, t);
    apply(t);
  });
}

/* ── Água interativa (abertura da referência: superfície clara que o mouse agita) ── */
// Simulação de altura na GPU (duas texturas que se alternam): r = altura, g = velocidade.
// O ponteiro solta "gotas" onde toca a água; as ondas se espalham, distorcem o reflexo do produto e ganham brilho iridescente.
const SIM = 256;
const WATER = { base: "#e5ecf0", deep: "#d2dce3", far: "#e8eef2" }; // cores cruas (sRGB), iguais ao fundo em CSS
let simA, simB, simMat, simScene, simCam, water, reflRT;
const drops = [];
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hit = new THREE.Vector3();
let waterSize = 3;
let lastDrop = null;

function buildWater() {
  const rt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  simA = new THREE.WebGLRenderTarget(SIM, SIM, rt);
  simB = new THREE.WebGLRenderTarget(SIM, SIM, rt);
  simMat = new THREE.ShaderMaterial({
    uniforms: { uPrev: { value: null }, uTexel: { value: new THREE.Vector2(1 / SIM, 1 / SIM) }, uDrop: { value: new THREE.Vector4(-9, -9, 0, 0.01) }, uDamp: { value: 0.975 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `
      uniform sampler2D uPrev; uniform vec2 uTexel; uniform vec4 uDrop; uniform float uDamp; varying vec2 vUv;
      void main(){
        vec4 c = texture2D(uPrev, vUv);
        float avg = (texture2D(uPrev, vUv + vec2(uTexel.x, 0.0)).r + texture2D(uPrev, vUv - vec2(uTexel.x, 0.0)).r +
                     texture2D(uPrev, vUv + vec2(0.0, uTexel.y)).r + texture2D(uPrev, vUv - vec2(0.0, uTexel.y)).r) * 0.25;
        c.g += (avg - c.r) * 1.2;
        c.g *= uDamp;
        c.r += c.g;
        c.r = mix(c.r, avg, 0.12) * 0.997; // viscosidade: a marca se espalha macia e some devagar
        vec2 d = vUv - uDrop.xy;
        c.r += uDrop.z * exp(-dot(d, d) / (uDrop.w * uDrop.w));
        float edge = smoothstep(0.0, 0.06, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
        c.rg *= mix(0.9, 1.0, edge);
        gl_FragColor = c;
      }`,
  });
  simScene = new THREE.Scene();
  simScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), simMat));
  simCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // Reflexo do produto: desenhado à parte (camada 1) e distorcido pelas ondas no shader da água
  reflRT = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType });

  water = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uHeight: { value: simA.texture },
        uTexel: { value: new THREE.Vector2(1 / SIM, 1 / SIM) },
        uSize: { value: waterSize },
        uRefl: { value: reflRT.texture },
        uRes: { value: new THREE.Vector2(1, 1) },
        uCam: { value: new THREE.Vector3() },
        uBase: { value: new THREE.Color(WATER.base) },
        uDeep: { value: new THREE.Color(WATER.deep) },
        uFar: { value: new THREE.Color(WATER.far) },
        uFade: { value: new THREE.Vector2(4, 16) },
        uReflFade: { value: new THREE.Vector2(0.2, 1.0) },
        uTime: { value: 0 },
      },
      vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `
        uniform sampler2D uHeight; uniform vec2 uTexel; uniform float uSize; uniform sampler2D uRefl; uniform vec2 uRes;
        uniform vec3 uCam; uniform vec3 uBase; uniform vec3 uDeep; uniform vec3 uFar; uniform vec2 uFade; uniform vec2 uReflFade;
        uniform float uTime;
        varying vec3 vW;
        // ondulação ambiente: quatro ondas largas e lentas (inclinação analítica)
        vec2 swell(vec2 p){
          vec2 g = vec2(0.0);
          vec2 d1 = normalize(vec2(1.0, 0.35)), d2 = normalize(vec2(-0.45, 1.0)), d3 = normalize(vec2(0.8, -0.6)), d4 = normalize(vec2(-1.0, -0.2));
          g += d1 * cos(dot(p, d1) * 3.1 + uTime * 0.35) * 0.035;
          g += d2 * cos(dot(p, d2) * 4.3 - uTime * 0.28) * 0.028;
          g += d3 * cos(dot(p, d3) * 6.7 + uTime * 0.45) * 0.016;
          g += d4 * cos(dot(p, d4) * 9.1 - uTime * 0.52) * 0.009;
          return g;
        }
        void main(){
          vec2 suv = vW.xz / uSize + 0.5;
          float inside = smoothstep(0.0, 0.1, min(min(suv.x, 1.0 - suv.x), min(suv.y, 1.0 - suv.y)));
          float hL = texture2D(uHeight, suv - vec2(uTexel.x, 0.0)).r, hR = texture2D(uHeight, suv + vec2(uTexel.x, 0.0)).r;
          float hD = texture2D(uHeight, suv - vec2(0.0, uTexel.y)).r, hU = texture2D(uHeight, suv + vec2(0.0, uTexel.y)).r;
          vec2 trail = vec2(hL - hR, hD - hU) * 24.0 * inside;
          vec3 n = normalize(vec3(swell(vW.xz) + trail, 1.0).xzy);
          vec3 V = normalize(uCam - vW);
          float fres = 0.02 + 0.98 * pow(1.0 - max(dot(n, V), 0.0), 5.0);

          // luz do céu claro: o lado da onda voltado para a luz clareia, o outro escurece um pouco
          float lit = dot(n.xz, normalize(vec2(-0.35, -0.9)));
          vec3 col = uBase + (uBase - uDeep) * lit * 1.3;
          // rastro do mouse: vidro (a marca refrata e ganha um brilho branco macio na crista)
          float t = length(trail);
          float tw = smoothstep(0.02, 0.3, t);
          col = mix(col, vec3(0.97, 0.98, 0.99), tw * 0.55);                 // crista clara, como vidro
          col -= (uBase - uDeep) * smoothstep(0.15, 0.5, t) * 0.5;           // borda da marca um pouco mais funda
          vec3 L = normalize(vec3(0.3, 1.0, 0.5));
          float spec = pow(max(dot(n, normalize(L + V)), 0.0), 60.0);
          col += vec3(0.98, 0.99, 1.0) * spec * 0.18;
          // reflexo do produto, deslocado pelas ondas
          vec2 sv = gl_FragCoord.xy / uRes + n.xz * 0.04;
          vec4 r = texture2D(uRefl, sv);
          vec3 rc = pow(clamp(r.rgb, 0.0, 1.0), vec3(1.0 / 2.2)) * vec3(0.86, 0.91, 1.0);
          float near = 1.0 - smoothstep(uReflFade.x, uReflFade.y, length(vW.xz));
          col = mix(col, rc, r.a * near * (0.2 + fres * 0.3));
          // longe, a água vira névoa na cor do fundo da página
          float far = smoothstep(uFade.x, uFade.y, length(vW.xz - uCam.xz));
          col = mix(col, uFar, far);
          gl_FragColor = vec4(col, 1.0 - far * far);
        }`,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.renderOrder = 1;
  scene.add(water);

  // Ponteiro → gotas onde ele cruza a água
  addEventListener("pointermove", (e) => {
    if (reduce.matches || !camera) return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(plane, hit)) return;
    const u = hit.x / waterSize + 0.5, v = hit.z / waterSize + 0.5;
    if (u < 0.02 || u > 0.98 || v < 0.02 || v > 0.98) return;
    // pontos intermediários: o rastro sai contínuo mesmo com o mouse rápido
    const from = lastDrop ?? { u, v };
    const dist = Math.hypot(u - from.u, v - from.v);
    const n = dist > 0.2 ? 1 : Math.max(1, Math.ceil(dist / 0.008));
    const s = Math.min(0.06, 0.02 + dist * 2);
    for (let i = 1; i <= n; i++) drops.push({ u: lerp(from.u, u, i / n), v: lerp(from.v, v, i / n), s: s / Math.sqrt(n) });
    lastDrop = { u, v };
    if (drops.length > 48) drops.splice(0, drops.length - 48);
  });
}

// Rolagem → ondas saindo da base do produto: enquanto a página rola, a água se mexe em volta do pé dele,
// como se ele girasse dentro dela (o mouse continua agitando a água onde passa)
let wakeA = 0, wakeY = null;
function scrollWake(y) {
  if (wakeY === null) wakeY = y;
  const dy = Math.abs(y - wakeY);
  wakeY = y;
  if (!dy || reduce.matches || !product) return;
  const n = Math.min(8, 2 + Math.floor(dy / 20));
  const s = Math.min(0.05, 0.016 + dy * 0.0004);
  const rx = (size.w / 2) * 1.2, rz = (size.dz / 2) * 1.2;
  for (let i = 0; i < n; i++) {
    wakeA += 0.55;
    const x = Math.cos(wakeA) * rx, z = Math.sin(wakeA) * rz;
    drops.push({ u: x / waterSize + 0.5, v: z / waterSize + 0.5, s });
  }
  if (drops.length > 48) drops.splice(0, drops.length - 48);
  lastDrop = null; // o próximo movimento do mouse começa um rastro novo (não liga ao ponto antigo)
}

function stepWater() {
  // dois passos por quadro, ou mais enquanto houver gotas na fila (até 12)
  const steps = Math.max(2, Math.min(12, drops.length));
  for (let i = 0; i < steps; i++) {
    const d = drops.shift();
    simMat.uniforms.uDrop.value.set(d ? d.u : -9, d ? d.v : -9, d ? d.s : 0, 0.022);
    simMat.uniforms.uPrev.value = simA.texture;
    renderer.setRenderTarget(simB);
    renderer.render(simScene, simCam);
    [simA, simB] = [simB, simA];
  }
  renderer.setRenderTarget(null);
  water.material.uniforms.uHeight.value = simA.texture;
}

/* ── Quadro a quadro ───────────────────────────────────────── */

const look = new THREE.Vector3();
const right = new THREE.Vector3();

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || !renderer) return;
  const y = scrollY;
  const s = shotAt(y);
  const narrow = innerWidth <= 820;
  const w = innerWidth, h = innerHeight;

  const az = THREE.MathUtils.degToRad(s.az), el = THREE.MathUtils.degToRad(s.el);
  // Em tela estreita o limite é a largura: afasta a câmera até o produto caber.
  const dist = s.d * size.r * Math.max(1, 0.95 / camera.aspect) * (narrow ? 0.72 : 1);
  look.set(0, s.y * size.h, 0);
  camera.position.set(Math.sin(az) * Math.cos(el) * dist, look.y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(look);
  if (narrow) camera.setViewOffset(w, h, 0, h * s.up, w, h);
  else camera.setViewOffset(w, h, -s.side * w * 0.24, h * s.upd, w, h);

  const f = weight("filtros", y), wa = weight("waas", y), p = weight("painel", y), a = weight("app", y), ai = weight("ai", y);
  const fs = f.w > wa.w ? f : wa;
  right.setFromMatrixColumn(camera.matrixWorld, 0);
  const scan = a.w > ai.w ? a : ai;
  const toCam = camera.position.clone().sub(look).setY(0).normalize();
  if (fs.w >= scan.w) {
    shine.position.copy(look).addScaledVector(right, lerp(-0.6, 0.6, fs.t) * size.r).setY(size.h * 0.55);
  } else {
    shine.position.copy(look).setY(lerp(1.0, 0.05, scan.t) * size.h);
  }
  shine.position.addScaledVector(toCam, size.r * 0.75);
  shine.distance = size.r * 1.1;
  shine.intensity = Math.max(fs.w, scan.w) * 1.6;
  if (screenMat) screenMat.emissiveIntensity = 0.55 + p.w * 0.45;

  // Mudanças de luz por capítulo, sempre leves: contraluz frio no App e na filtragem
  key.intensity = 1.5 - a.w * 0.3;
  rim.intensity = a.w * 0.9 + fs.w * 0.5;
  renderer.toneMappingExposure = 1.05 - a.w * 0.06;

  bodyMats.forEach((m) => {
    if (!m.color.equals(targetColour)) {
      m.color.lerp(targetColour, reduce.matches ? 1 : 0.14);
      const d = Math.abs(m.color.r - targetColour.r) + Math.abs(m.color.g - targetColour.g) + Math.abs(m.color.b - targetColour.b);
      if (d < 0.002) m.color.copy(targetColour);
      needs = true;
    }
  });


  // O produto flutua sobre a água, como a gema da referência; o reflexo acompanha
  const bob = reduce.matches ? 0 : Math.sin(now * 0.0011) * size.h * 0.012;
  if (product) {
    product.position.y = size.h * 0.035 + bob;
    reflection.position.y = -product.position.y;
  }
  if (!reduce.matches) {
    scrollWake(y);
    stepWater();
    needs = true;
  }

  if (needs || lastY !== y) {
    water.material.uniforms.uCam.value.copy(camera.position);
    water.material.uniforms.uTime.value = reduce.matches ? 0 : now / 1000;
    // passe do reflexo: só a cópia espelhada (camada 1), numa textura de meia resolução
    camera.layers.set(1);
    renderer.setRenderTarget(reflRT);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    camera.layers.set(0);
    renderer.render(scene, camera);
    needs = false;
    lastY = y;
    listener({ az: Math.round(((s.az % 360) + 360) % 360), el: Math.round(s.el) });
  }
}

function resize() {
  if (!renderer) return;
  renderer.setSize(innerWidth, innerHeight, false);
  const pr = renderer.getPixelRatio();
  reflRT.setSize(Math.round(innerWidth * pr * 0.5), Math.round(innerHeight * pr * 0.5));
  water.material.uniforms.uRes.value.set(innerWidth * pr, innerHeight * pr);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  measure();
}

/* ── API para a página ─────────────────────────────────────── */

window.AcquafyDemo = {
  /** Liga a cena no canvas. Devolve false se não houver WebGL (a página mostra a imagem de reserva). */
  start(canvas, onFrame) {
    try {
      buildScene(canvas);
    } catch (e) {
      console.warn("[demo] sem WebGL:", e);
      return false;
    }
    if (onFrame) listener = onFrame;
    addEventListener("resize", resize);
    reduce.addEventListener("change", () => (needs = true));
    resize();
    requestAnimationFrame(frame);
    return true;
  },

  /** Troca o produto. opts: { body, screen, colour }. Resolve true quando o modelo entrou em cena. */
  async load(url, opts = {}) {
    const token = ++loadToken;
    let entry = cache.get(url);
    if (!entry) {
      const gltf = await loader.loadAsync(url).catch((e) => (console.warn("[demo] falha ao carregar", url, e), null));
      if (!gltf) return false;
      entry = { root: gltf.scene, ...prepare(gltf.scene, opts) };
      // Reflexo: a mesma malha e os mesmos materiais, espelhados sob o piso (troca de cor vale para os dois)
      entry.mirror = gltf.scene.clone();
      entry.mirror.scale.y = -1;
      entry.mirror.traverse((o) => o.layers.set(1));
      cache.set(url, entry);
    }
    if (token !== loadToken) return false; // outro produto foi pedido no meio do caminho
    if (product) scene.remove(product, reflection);
    product = entry.root;
    reflection = entry.mirror;
    scene.add(reflection, product);
    bodyMats = entry.body;
    screenMat = entry.scr;
    setScreen(opts.screen);
    setLabel(entry, opts.label);
    size = entry.size;
    scene.getObjectByName("shadow-near").scale.set(size.w * 1.25, size.dz * 1.25, 1);
    scene.getObjectByName("shadow-wide").scale.set(size.w * 2.6, size.dz * 2.4, 1);
    waterSize = Math.max(2.4, size.r * 7);
    water.material.uniforms.uSize.value = waterSize;
    water.material.uniforms.uFade.value.set(size.r * 4, size.r * 14);
    water.material.uniforms.uReflFade.value.set(size.r * 0.35, size.r * 1.1);
    if (opts.colour) {
      targetColour.set(opts.colour);
      bodyMats.forEach((m) => m.color.copy(targetColour));
    }
    measure();
    needs = true;
    return true;
  },

  setColour(hex) {
    targetColour.set(hex);
    if (reduce.matches) bodyMats.forEach((m) => m.color.copy(targetColour));
    needs = true;
  },

  /** Recalcula as âncoras depois que a página muda (troca de produto, fontes carregadas). */
  refresh: measure,
  setScreen,

  /** Estado da água (para testes). */
  debug: () => ({ drops: drops.length, waterSize, last: lastDrop }),
};
window.dispatchEvent(new Event("acquafy-demo-ready"));
