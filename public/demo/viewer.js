// Visualizador 3D dos produtos nas páginas do site (home: banner, WaaS, cartões das linhas, Acquafy Media).
// Um único WebGL desenha cada produto visível no seu próprio <canvas> 2D (components/site/Product3D.tsx),
// então a página pode ter muitos produtos sem abrir um contexto WebGL por imagem.
// Estúdio e acertos de material: os mesmos da demonstração (public/demo/engine.js) — mudou lá, mude aqui.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm";
import { RectAreaLightUniformsLib } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/lights/RectAreaLightUniformsLib.js/+esm";
import { DRACOLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/DRACOLoader.js/+esm";

const DRACO = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/";
const DPR = Math.min(devicePixelRatio || 1, 1.5);
const MAX_PX = 1800; // lado máximo de um quadro (em pixels de tela × DPR)
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

let renderer, scene, camera, shadow, metalEnv, metalEnvEscuro, metalEnvPlat, metalEnvSoft, neonLights = [];
const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(DRACO));
const models = new Map(); // url → Promise<{ root, size, screen }>
const textures = new Map(); // url → Texture
const views = new Set();
// cede o fio principal ao navegador (um quadro) entre etapas pesadas, para a página e as animações não travarem
// (com um prazo de 120 ms: em aba escondida o quadro não vem e o carregamento não pode parar)
const tick = () =>
  new Promise((r) => {
    let done = false;
    const go = () => !done && ((done = true), r());
    requestAnimationFrame(() => setTimeout(go, 0));
    setTimeout(go, 120);
  });

/* ── Estúdio (igual ao da demonstração) ───────────────────────── */
function studio() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(10, 48, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 top = vec3(0.62); vec3 mid = vec3(0.3); vec3 low = vec3(0.05);" +
          "vec3 c = h > 0.0 ? mix(mid, top, smoothstep(0.0, 0.6, h)) : mix(mid, low, smoothstep(0.0, -0.5, h)); gl_FragColor = vec4(c, 1.0); }",
      }),
    ),
  );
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
    strip.rotation.y = (side * -Math.PI) / 2.4;
    env.add(strip);
  }
  const back = glow(4, 2.2, 1.2);
  back.position.set(0, 2, -5);
  env.add(back);
  scene.environment = pmrem.fromScene(env, 0.035).texture;

  // Ambiente só dos metais: estúdio de alto contraste (faixa escura no horizonte, painéis e tiras muito brilhantes),
  // que é o que faz o cromo e o aço escovado ficarem "marcantes" como nas fotos. "teto" = brilho do hemisfério de cima
  // (o que uma bandeja vista de cima reflete); "painel" = força do painel de luz do teto.
  const metalScene = (teto, painel, brilho = 0, piso = 0.55) => {
    const menv = new THREE.Scene();
    menv.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(10, 48, 24),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          uniforms: { teto: { value: teto }, piso: { value: piso } },
          vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
          fragmentShader:
            "uniform float teto; uniform float piso; varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c;" +
            "if (h > 0.18) c = vec3(teto); else if (h > 0.04) c = mix(vec3(0.03), vec3(teto), smoothstep(0.04, 0.18, h));" +
            "else if (h > -0.12) c = vec3(0.02); else c = mix(vec3(0.02), vec3(piso), smoothstep(-0.12, -0.5, h));" +
            "gl_FragColor = vec4(c, 1.0); }",
        }),
      ),
    );
    for (const side of [-1, 1]) {
      const st = glow(0.9, 6, 7);
      st.position.set(side * 4.4, 1.2, 1.4);
      st.rotation.y = (side * -Math.PI) / 2.3;
      menv.add(st);
    }
    const roof = glow(3.2, 1.6, painel);
    roof.position.set(0, 4.6, 0.8);
    roof.rotation.x = Math.PI / 2;
    menv.add(roof);
    const bar = glow(7, 0.7, 8);
    bar.position.set(0, 0.9, 5);
    bar.rotation.y = Math.PI;
    menv.add(bar);
    if (brilho > 0) {
      // faixa suave atrás do produto, na altura que uma bandeja vista de cima reflete: dá o brilho leve que separa o metal de uma peça pintada
      const sheen = glow(8, 2.4, brilho);
      sheen.position.set(0, 1.0, -5.5);
      menv.add(sheen);
    }
    return pmrem.fromScene(menv, 0.01).texture;
  };
  metalEnv = metalScene(0.35, 9); // UP e Max
  metalEnvPlat = metalScene(0.22, 4, 5, 0.26); // Platinum e Media: chão escuro → o que olha para baixo (o beiral de cima dos vãos) fica escuro e aparece
  metalEnvSoft = metalScene(0.34, 1.6, 3, 0.3); // aço acetinado dos Platinum: degradê amplo, sem listras brancas fortes
  metalEnvEscuro = metalScene(0.18, 4, 5); // Fit, Touch, Plus, Smart H₂ e Ultra: o metal visto de cima reflete menos o teto e fica como o do Max

  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(-1.5, 3, 2); // luz mais forte à esquerda: o lado que o produto mostra (direita) fica com a cor fiel, sem lavar
  const fill = new THREE.DirectionalLight(0xf5f7ff, 0.3);
  fill.position.set(2, 1.5, 1.5);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdfe4ea, 0.55), key, fill);
  // luz azul do neon (2 fixas, sem custo de recompilar ao trocar de produto): o LED também ilumina o aço em volta
  // (luz de área em linha: o bastão de LED reflete uma faixa, não uma bolha)
  RectAreaLightUniformsLib.init();
  neonLights = [0, 1].map(() => { const l = new THREE.RectAreaLight(0x4a8cff, 0, 0.006, 0.1); scene.add(l); return l; }); // luz ambiente (antes 0,14)

  // sombra de contato suave, em azul, sob o produto
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(10,30,70,.22)");
  grd.addColorStop(0.55, "rgba(10,30,70,.09)");
  grd.addColorStop(1, "rgba(10,30,70,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.001;
  scene.add(shadow);
}

/** Mosaico da frente com linhas mais grossas: no tamanho do site as linhas finas do arquivo somem na filtragem
 *  e a frente fica lisa; nas fotos o desenho aparece nítido. */
function boldLines(src) {
  const img = src.image;
  const w = img?.width, h = img?.height;
  if (!w || !h) return src;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h);
  // raio da dilatação das linhas escuras, em pixels: ladrilho de um cubo (554 px) ou adesivo inteiro do UP (2048 px)
  const R = w > 1000 ? 4 : 7;
  const lum = new Uint8ClampedArray(w * h);
  for (let i = 0; i < w * h; i++) lum[i] = d.data[i * 4];
  const tmp = new Uint8ClampedArray(w * h);
  // mínimo separável (horizontal e vertical), com volta nas bordas (a textura se repete)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let m = 255;
      for (let k = -R; k <= R; k++) m = Math.min(m, lum[y * w + ((x + k + w) % w)]);
      tmp[y * w + x] = m;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let m = 255;
      for (let k = -R; k <= R; k++) m = Math.min(m, tmp[((y + k + h) % h) * w + x]);
      const i = (y * w + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = m;
    }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = src.colorSpace;
  t.flipY = src.flipY;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.userData.bold = true;
  return t;
}

/** Modelo assado: o atlas de textura tem vazios pretos entre as ilhas de UV. Ao longe (mipmap) esse preto escorre para a
 *  borda das ilhas finas e aparece como riscos escuros nas laterais. Preenche os vazios: cor com a cor média do plástico
 *  e o mapa ORM com "sem sombra" (AO = 1), em vez de preto. */
function fixAtlas(m) {
  const canvasOf = (img) => {
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    return { c, g, d: g.getImageData(0, 0, c.width, c.height) };
  };
  const tex = (c, src, color) => {
    const t = new THREE.CanvasTexture(c);
    t.flipY = src.flipY;
    t.channel = src.channel;
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = src.wrapS;
    t.wrapT = src.wrapT;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.userData.atlasFixed = true;
    return t;
  };
  if (m.map && m.map.image && !m.map.userData.atlasFixed) {
    const { c, g, d } = canvasOf(m.map.image);
    const a = d.data;
    let sr = 0, sg = 0, sb = 0, n = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i] + a[i + 1] + a[i + 2] > 60) { sr += a[i]; sg += a[i + 1]; sb += a[i + 2]; n++; }
    const r = n ? sr / n : 235, gg = n ? sg / n : 235, b = n ? sb / n : 238;
    for (let i = 0; i < a.length; i += 4) if (a[i] + a[i + 1] + a[i + 2] <= 60) { a[i] = r; a[i + 1] = gg; a[i + 2] = b; }
    g.putImageData(d, 0, 0);
    m.map = tex(c, m.map, true);
  }
  const orm = m.aoMap || m.roughnessMap || m.metalnessMap;
  if (orm && orm.image && !orm.userData.atlasFixed) {
    const { c, g, d } = canvasOf(orm.image);
    const a = d.data;
    // vazio = AO, rugosidade e metal todos em zero → AO 1, rugosidade média, metal 0
    for (let i = 0; i < a.length; i += 4) {
      if (a[i] + a[i + 1] + a[i + 2] < 12) { a[i] = 255; a[i + 1] = 90; a[i + 2] = 0; }
      // sombra de contato assada: nas emendas entre as carcaças ela vira uma linha escura (a emenda é rente, sem degrau) → limita a 80%
      else if (a[i] < 205) a[i] = 205;
    }
    g.putImageData(d, 0, 0);
    const t = tex(c, orm, false);
    if (m.aoMap) m.aoMap = t;
    if (m.roughnessMap) m.roughnessMap = t;
    if (m.metalnessMap) m.metalnessMap = t;
  }
  m.needsUpdate = true;
}

/** Linhas do mosaico bem visíveis, mas finas e de borda lisa (sem o serrilhado do engrossamento quadrado):
 *  engrossa o traço original em ~2 px de cada lado, num círculo, mantendo o preto do adesivo. */
function fineLines(src, R = 2) {
  const img = src.image;
  const w = img?.width, h = img?.height;
  if (!w || !h) return src;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "darken";
  g.drawImage(img, 0, 0);
  for (let a = 0; a < 16; a++) {
    const t = (a / 16) * Math.PI * 2;
    g.drawImage(img, Math.cos(t) * R, Math.sin(t) * R);
    g.drawImage(img, Math.cos(t) * R * 0.5, Math.sin(t) * R * 0.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = src.colorSpace;
  t.flipY = src.flipY;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.userData.bold = true;
  return t;
}

/** Fios verticais do escovado: variação leve de tom por coluna (multiplica a cor do aço). */
let brushedTex = null;
let brushedSoft = null;
function brushed(soft = false) {
  if (soft ? brushedSoft : brushedTex) return soft ? brushedSoft : brushedTex;
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 64;
  const g = c.getContext("2d");
  const d = g.createImageData(1024, 64);
  for (let x = 0; x < 1024; x++) {
    const b = 222 + (Math.random() - 0.5) * (soft ? 30 : 44);
    for (let y = 0; y < 64; y++) {
      const v = b + (Math.random() - 0.5) * (soft ? 7 : 8);
      const i = (y * 1024 + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (soft) brushedSoft = t; else brushedTex = t;
  return t;
}

/** UV de caixa para o aço (as malhas vêm sem UV): em cada face, "u" corre na horizontal e "v" na vertical,
 *  então os fios ficam verticais nas laterais e na frente (≈ 1 repetição a cada 4 cm). */
function brushUV(g) {
  if (g.userData.brushUV) return;
  g.userData.brushUV = true;
  const p = g.attributes.position, n = g.attributes.normal;
  if (!p || !n) return;
  const uv = new Float32Array(p.count * 2), K = 25;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); }
    else if (ax >= az) { u = p.getZ(i); v = p.getY(i); }
    else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u * K;
    uv[i * 2 + 1] = v * K;
  }
  if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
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
    // No visualizador o rótulo original só sai quando a página pede um nome (o modelo é compartilhado entre os quadros)
    let swap = null;
    if (!whole && g.index) {
      const idx = g.index.array, keep = [];
      for (let t = 0; t < idx.length; t += 3) if (!(isLow(idx[t]) && isLow(idx[t + 1]) && isLow(idx[t + 2]))) keep.push(idx[t], idx[t + 1], idx[t + 2]);
      swap = { full: g.index, part: new THREE.BufferAttribute(new (idx.constructor)(keep), 1) };
    }
    var hide = { mesh: o, whole, swap };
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
    found = { center: c, normal: n, up, right, cap: h1 - h0, width: r1 - r0, mats: new Map(), hide };
  });
  // N800 (TOUCH, PLUS, SMART H₂): o arquivo só traz o "NEO" (Rotulo_NEO), sem nome no pé. O nome vai no pé, como nas
  // fotos e no FIT (mesma família: o "NEO" fica no mesmo lugar e o nome do FIT fica 0,247 abaixo dele), na mesma altura
  // de letra do "NEO"; o "NEO" continua.
  if (found && found.hide.whole && found.hide.mesh.name === "Rotulo_NEO") {
    const o = found.hide.mesh;
    const toW = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld);
    const from = toW(0, 0.2677 - 0.247, 0.4), dir = toW(0, 0.2677 - 0.247, 0).sub(from).normalize();
    const targets = [];
    root.traverse((x) => x.isMesh && x.visible && x !== o && targets.push(x));
    const hit = new THREE.Raycaster(from, dir).intersectObjects(targets, false)[0];
    if (hit) {
      const n = dir.clone().negate();
      const up = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize();
      const right = new THREE.Vector3().crossVectors(up, n).normalize();
      found = { center: hit.point.clone(), normal: n, up, right, cap: found.cap, width: found.width, mats: new Map(), hide: null };
    }
  }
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

const LABEL_DARK = 0x0a0a0d;
// corpo escuro (ex.: Azul Petróleo, Cinza Metrópole) → nome do produto em branco
function darkColour(hex) {
  const c = new THREE.Color(hex);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.25;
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
  g.fillStyle = "#ffffff"; // texto branco: a cor vem do material (preto, ou branco nas cores escuras do corpo)
  let x = pad;
  for (const q of parts) { g.font = font(q.px); g.fillText(q.t, x, pad + cap + q.dy); x += q.w; }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return { t, aspect: c.width / c.height, capFrac: cap / c.height, capCenter: (pad + cap / 2) / c.height };
}

/** Vidro por cima da tela: Clarear (Screen) + Superexposição Linear com 20% de transparência (80% de opacidade). */
const vidroMat = (nome, src, dst, opacity, env = 0) => new THREE.MeshPhysicalMaterial({ name: nome, color: 0x000000, roughness: 0.65, metalness: 0, clearcoat: 0, transparent: true, opacity, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: src, blendDst: dst, depthWrite: false, envMap: metalEnv, envMapIntensity: env, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
function screenGlass(root) {
  const list = [];
  root.traverse((o) => o.isMesh && o.material?.name === "Tela_UI" && list.push(o));
  list.forEach((o) => {
    const a = new THREE.Mesh(o.geometry, vidroMat("Vidro_frente", THREE.OneFactor, THREE.OneMinusSrcColorFactor, 1));
    const b = new THREE.Mesh(o.geometry, vidroMat("Vidro_frente_dodge", THREE.SrcAlphaFactor, THREE.OneFactor, 0.8, 0));
    a.renderOrder = 4; b.renderOrder = 5;
    b.material.polygonOffsetFactor = b.material.polygonOffsetUnits = -3;
    o.add(a, b);
  });
}

/** Neo INFINITY: a frente de cima é uma placa de acrílico preto de lado a lado (cantos de cima arredondados) e a tela fica
 *  dentro dela, com margem nas laterais. O arquivo 3D traz só a tela, larga demais e sem o acrílico.
 *  Medidas tiradas da vista frontal do projeto (corpo de 0,28 m de largura). */
function infinityFront(root) {
  let scr = null;
  root.traverse((o) => o.isMesh && o.material.name === "Tela_UI" && (scr = o));
  if (!scr) return;
  const A = { x0: -0.1375, x1: 0.1395, y0: 0.215, y1: 0.605, r: 0.024, z: 0.1846 };
  // tela = painel de LED (7 mm para dentro do acrílico, em cima e embaixo), na proporção da imagem
  const S = { h: 0.3716, cy: 0.4122, z: 0.1851, aspect: 1024 / 1673 };
  // acrílico
  const w = A.x1 - A.x0, h = A.y1 - A.y0, r = A.r;
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  sh.lineTo(w, 0);
  sh.lineTo(w, h - r);
  sh.quadraticCurveTo(w, h, w - r, h);
  sh.lineTo(r, h);
  sh.quadraticCurveTo(0, h, 0, h - r);
  sh.lineTo(0, 0);
  const acr = new THREE.Mesh(
    new THREE.ShapeGeometry(sh, 12),
    new THREE.MeshPhysicalMaterial({ name: "Acrilico_Frente", color: 0x000000, roughness: 1, metalness: 0, clearcoat: 0, envMap: metalEnv, envMapIntensity: 0 }),
  );
  acr.position.set(A.x0, A.y0, A.z);
  root.add(acr);
  // vidro por cima da tela: transparente (a tela aparece por baixo) e só soma o reflexo do ambiente, como o acrílico real sobre o painel
  // duas camadas de vidro: Clarear (Screen) e Superexposição Linear com 20% de transparência (80% de opacidade)
  const vidro = new THREE.Mesh(acr.geometry, vidroMat("Vidro_frente", THREE.OneFactor, THREE.OneMinusSrcColorFactor, 1)); // Clarear
  vidro.position.set(A.x0, A.y0, A.z + 0.0012);
  vidro.renderOrder = 4;
  root.add(vidro);
  const vidro2 = new THREE.Mesh(acr.geometry, vidroMat("Vidro_frente_dodge", THREE.SrcAlphaFactor, THREE.OneFactor, 0.8, 0)); // Superexposição Linear, 80%
  vidro2.position.set(A.x0, A.y0, A.z + 0.0014);
  vidro2.renderOrder = 5;
  root.add(vidro2);
  // tela: centrada na largura, na proporção da imagem
  const g = scr.geometry;
  g.computeBoundingBox();
  const b = g.boundingBox;
  const sw = S.h * S.aspect;
  const c = b.getCenter(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z);
  g.scale(sw / (b.max.x - b.min.x), S.h / (b.max.y - b.min.y), 1);
  g.translate((A.x0 + A.x1) / 2, S.cy, S.z);
}

/** Medidas (m, sistema do projeto: X lateral, Y profundidade, Z altura) dos modelos que compartilham o corpo do UP: UP e Fit
 *  (parede de trás em y = 112,2 mm) e N800 (Touch, Plus, Smart H₂; 145,7 mm). Tudo medido por raios nos projetos. O molde de isopor
 *  dá a distância entre o furo do pé de trás e o da frente (UP e Fit: 85 mm; N800: 153 mm) e cada furo tem 24 mm de profundidade. */
const CORPO_UP = {
  "neo-up.glb": { wall: 0.1122, vent: [0.007, 0.063], gap: 0.085 },
  "neo-fit.glb": { wall: 0.1122, vent: [0.007, 0.063], gap: 0.085 },
  "neo-n800.glb": { wall: 0.1457, vent: [-0.031, 0.097], gap: 0.153 },
  // Ultra e Max: só os pés da frente (sem os furos de parafuso e a saída de ar do UP). Anéis de trás medidos no 3D (Ø16 mm):
  // Ultra em x = −115,5 e +125,5 / y = +218 mm; Max em x = ±113 / y = +211 mm; vão do molde N1000 = 353 mm.
  "neo-ultra.glb": { feetOnly: true, feetX: [-0.1155, 0.1255], rearY: 0.218, gap: 0.353, ring: [0.008, 0.006] },
  "neo-max.glb": { feetOnly: true, feetX: [-0.113, 0.113], rearY: 0.211, gap: 0.353, ring: [0.008, 0.006] },
};
const corpoUp = (url) => CORPO_UP[(url.match(/([^/]+\.glb)$/) || [])[1]];

/** Neo UP: o arquivo de origem não tem parafusos. Os 9 furos de fixação da traseira (grade 3 × 3) têm um rebaixo de Ø7 mm,
 *  4,2 mm de fundo (parede a 112,2 mm, fundo do rebaixo a 108,0 mm, furo de Ø3 mm depois disso — medidos no projeto por
 *  raios). Cada parafuso é de cabeça reta com cruz em X (Phillips), prata clara, Ø6,6 mm, assentado no fundo do rebaixo e rente à parede.
 *  Medidas em metros no sistema do projeto (X lateral, Y profundidade, Z altura). */
function upScrews(root, c) {
  // cabeça reta (chata): cilindro que preenche o rebaixo e termina rente à parede (112,2 mm), com um chanfro fino na borda
  const R = 0.0033, H = 0.0041, FLOOR = c.wall - 0.0042; // rebaixo de 4,2 mm de fundo
  const prof = [[0, 0], [R, 0], [R, H - 0.0004], [R - 0.0003, H], [0, H]].map(([x, y]) => new THREE.Vector2(x, y));
  const head = new THREE.LatheGeometry(prof, 36); // eixo Y, cabeça para +Y
  const mat = new THREE.MeshStandardMaterial({ name: "Parafuso", color: 0xcfd3d9, metalness: 0.95, roughness: 0.26, envMapIntensity: 1.8 });
  const recess = new THREE.MeshStandardMaterial({ color: 0x4a4e55, metalness: 0.6, roughness: 0.6 });
  const arm = new THREE.BoxGeometry(R * 0.78, 0.0003, R * 0.2); // braço da cruz em X
  const grp = new THREE.Group();
  grp.name = "Parafusos_traseira";
  for (const x of [-0.0628, 0, 0.0628]) {
    for (const z of [0.153, 0.268, 0.383]) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(head, mat));
      for (const rot of [0, Math.PI / 2]) {
        const a1 = new THREE.Mesh(arm, recess);
        a1.position.y = H - 0.00004;
        a1.rotation.y = rot;
        g.add(a1);
      }
      g.rotation.x = -Math.PI / 2; // cabeça para trás (−Z do glTF)
      g.position.set(x, z, -FLOOR);
      grp.add(g);
    }
  }
  root.add(grp);
}

/** Neo PRESTIGE: 6 furos escareados na placa traseira (raio 3,0 mm na superfície, cone de 45° até o furo de Ø1,9 mm; medidos por raios no
 *  arquivo do projeto, placa em y = 161,5 mm). Parafuso de cabeça chata escareada, rente à placa, com cruz Phillips (X). */

function prestigeScrews(root, pts, plateY) {
  const prof = [[0, -0.0021], [0.00095, -0.00205], [0.003, -0.0001], [0.0029, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  const head = new THREE.LatheGeometry(prof, 32);
  const mat = new THREE.MeshStandardMaterial({ name: "Parafuso", color: 0xcfd3d9, metalness: 0.95, roughness: 0.26, envMapIntensity: 1.8 });
  const recess = new THREE.MeshStandardMaterial({ color: 0x4a4e55, metalness: 0.6, roughness: 0.6 });
  const arm = new THREE.BoxGeometry(0.0022, 0.0003, 0.0005);
  const grp = new THREE.Group();
  grp.name = "Parafusos_traseira";
  for (const [x, z] of pts) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(head, mat));
    for (const rot of [Math.PI / 4, -Math.PI / 4]) {
      const a = new THREE.Mesh(arm, recess);
      a.position.y = 0.00002;
      a.rotation.y = rot;
      g.add(a);
    }
    g.rotation.x = -Math.PI / 2;
    g.position.set(x, z, -plateY);
    grp.add(g);
  }
  root.add(grp);
}

/** Neo UP: pelas ranhuras de ar da lateral esquerda (x = −147 mm; y de 7 a 63 mm, z de 79 a 217 mm, medidos por raios) se vê o
 *  interior do aparelho, que o arquivo 3D mantém em plástico branco. Uma chapa preta fosca, só do tamanho dessa saída de ar
 *  (com 2 mm de folga) e logo atrás da parede (face de dentro em x = −143,8 mm), esconde o que há lá dentro — o mesmo que o
 *  forro preto da ventilação traseira do projeto. */
function upVentLiner(root, c) {
  const span = c.vent[1] - c.vent[0] + 0.004; // 2 mm de folga de cada lado
  const geo = new THREE.BoxGeometry(0.0006, 0.142, span); // x (espessura), altura (z do projeto), profundidade (y do projeto)
  const mat = new THREE.MeshStandardMaterial({ name: "Forro_preto_lateral", color: 0x050506, metalness: 0, roughness: 0.9 });
  const liner = new THREE.Mesh(geo, mat);
  liner.name = "Forro_preto_lateral";
  // projeto (x, y, z) → glTF (x, z, −y): centro em x = −0,1432, y = 0,035, z = 0,148
  liner.position.set(-0.1432, 0.148, -(c.vent[0] + c.vent[1]) / 2);
  root.add(liner);
}

/** Neo UP: só os pés de trás vêm no arquivo. A posição dos da frente vem do projeto do molde de isopor (4 pés = 4 furos de
 *  26 × 24 mm, 2 em cada lado; 85 mm de vão entre o furo de trás e o da frente): o de trás tem centro em y = +92,2 mm
 *  (medido no 3D: anel de Ø18,5 mm, parede de 2 mm, 8 mm de altura, em x = ±133 mm), então o da frente fica a
 *  24 + 85 = 109 mm dele, em y = −16,8 mm. O pé da frente é igual ao de trás: anel de borracha preta. */
function upFeet(root, c) {
  const H = 0.008;
  // centro do pé de trás: 20 mm da parede; o da frente fica 24 mm (furo) + vão adiante
  const yF = (c.rearY ?? c.wall - 0.02) - 0.024 - c.gap;
  // perfil do pé de trás, medido no projeto (Purificador Neo UP_28, centro em x ±133 mm): anel cônico, furo de Ø13 mm, base Ø16,6 mm → topo Ø20 mm, altura 8 mm
  const prof = [[0.0065, 0], [0.0083, 0], [0.01, H], [0.0065, H], [0.0065, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(prof, 48);
  // igual ao pé de trás: o material do corpo (mesmo nome → segue a cor escolhida, branco ou escura)
  const mat = new THREE.MeshPhysicalMaterial({ name: "Plastico_Branco", color: 0xeef0f2, metalness: 0, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  const grp = new THREE.Group();
  grp.name = "Pes_frente";
  for (const x of c.feetX ?? [-0.133, 0.133]) {
    const f = new THREE.Mesh(geo, mat);
    f.position.set(x, 0, -yF); // projeto (x, y, z) → glTF (x, z, −y)
    grp.add(f);
  }
  root.add(grp);
}

/* ── Modelo: os mesmos acertos de material da demonstração ────── */

/** Halo do neon: o neon é uma faixa fina que só mostrava o miolo claro. Cada faixa (peça separada da malha) ganha um
 *  halo suave, aditivo, que acompanha a câmera, e o miolo fica mais saturado — como a luz de um LED num ambiente real. */
let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 512;
  const g = c.getContext("2d");
  g.shadowColor = "rgba(255,255,255,1)";
  for (const [blur, a] of [[44, 0.55], [26, 0.7], [12, 0.9], [4, 1]]) {
    g.shadowBlur = blur;
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.fillRect(64 - 4, 80, 8, 352);
  }
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}
function neonGlow(mesh, mat, out) {
  const g = mesh.geometry;
  const pos = g.attributes.position;
  const idx = g.index;
  if (!pos) return;
  const n = pos.count;
  // peças separadas: vértices ligados pelos triângulos (união por índice; vértices na mesma posição também contam)
  const parent = new Int32Array(n).map((_, i) => i);
  const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
  const tri = idx ? idx.count / 3 : n / 3;
  for (let t = 0; t < tri; t++) {
    const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    uni(a, b); uni(b, c);
  }
  const key = new Map();
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
    if (key.has(k)) uni(i, key.get(k)); else key.set(k, i);
  }
  const boxes = new Map();
  for (let i = 0; i < n; i++) {
    const r = find(i);
    let b = boxes.get(r);
    if (!b) boxes.set(r, (b = new THREE.Box3()));
    b.expandByPoint(new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
  }
  const col = mat.userData.turq ? new THREE.Color(0.02, 0.4, 0.38) : new THREE.Color(0.06, 0.22, 1.0); // halo turquesa na Media
  boxes.forEach((b) => {
    const s = b.getSize(new THREE.Vector3());
    const long = Math.max(s.x, s.y, s.z);
    if (long < 0.01) return; // pontinhos (LEDs minúsculos) ficam sem halo
    const vertical = s.y >= s.x && s.y >= s.z;
    const thick = Math.max(0.0015, vertical ? Math.max(s.x, s.z) : Math.max(s.y, s.z), Math.min(s.x, s.y, s.z));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: col.clone().multiplyScalar(2.4), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
    sp.material.rotation = vertical ? 0 : Math.PI / 2;
    sp.center.set(0.5, 0.5);
    b.getCenter(sp.position);
    const c0 = sp.position.clone();
    // a faixa ocupa 8/128 da largura e 352/512 da altura da textura
    const wid = Math.max(thick, 0.003) / (8 / 128);
    const hei = long / (352 / 512);
    sp.scale.set(vertical ? wid : hei, vertical ? hei : wid, 1);
    sp.renderOrder = 5;
    sp.userData.glow = true;
    sp.userData.line = vertical ? { long, thin: Math.max(Math.min(s.x, s.z), 0.002), axis: s.x <= s.z ? "x" : "z" } : null;
    mesh.add(sp);
    sp.userData.seg = vertical ? { a: new THREE.Vector3(c0.x, b.min.y, c0.z), b: new THREE.Vector3(c0.x, b.max.y, c0.z) } : null;
    out.push(sp);
  });
}

/** Media: as faces de cima (tampa e chapas) são o mesmo aço, mas refletiam o teto do ambiente e ficavam num cinza diferente das chapas verticais.
 *  Para o reflexo, a normal que olha para cima é virada para a horizontal voltada à câmera: a tampa fica no mesmo tom da chapa em que encosta
 *  (o arredondado das quinas segue uma mistura gradual, sem degrau). */
const MEDIA_SEAMS = { value: new THREE.Vector2(-9, -9) }; // y (m) da borda de baixo do painel de cima e da borda de cima do painel de baixo, na traseira
function mediaTopNormal(sh) {
  // "aSeam" (só na faixa de cima, que antes era o Interno): sombra leve e macia na emenda entre as peças, sem mudar a cor do aço
  // "aPanel" + uSeams: linha fina (~2 mm) e escura na emenda de cada painel da traseira com o corpo, no próprio material (sem peça por cima)
  sh.uniforms.uSeams = MEDIA_SEAMS;
  sh.vertexShader = "attribute float aSeam; attribute float aPanel; varying float vSeam; varying float vPanel; varying vec3 vMP;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSeam = aSeam; vPanel = aPanel; vMP = position;");
  sh.fragmentShader = "varying float vSeam; varying float vPanel; varying vec3 vMP; uniform vec2 uSeams;\n" + sh.fragmentShader
    .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - 0.3 * vSeam;\n{ float dl = min(abs(vMP.y - uSeams.x), abs(vMP.y - uSeams.y)); float ln = vPanel * step(vMP.z, -0.148) * (1.0 - smoothstep(0.0011, 0.0024, dl)); diffuseColor.rgb *= 1.0 - 0.55 * ln; }")
    .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{ vec3 upV = normalize(mat3(viewMatrix) * vec3(0.0, 1.0, 0.0)); float ny = dot(normal, upV); vec3 hz = normalize(vec3(0.0, 0.0, 1.0) - upV * upV.z); normal = normalize(mix(normal, hz, smoothstep(0.25, 0.9, ny))); }");
}

/** Luz do neon nas paredes do vão, COM máscara: o brilho azul é calculado no próprio material do aço, só dentro da caixa do vão
 *  (entre as duas faixas, na profundidade do vão). Luz de verdade acendia também as laterais de fora; com a máscara não vaza. */
function neonWash(root, glows, turq = false) {
  const segs = glows.map((g) => g.userData.seg).filter(Boolean);
  if (!segs.length) return;
  const A0 = segs[0], A1 = segs[1] ?? segs[0];
  const two = segs.length > 1;
  const xs = segs.flatMap((q) => [q.a.x]);
  const min = new THREE.Vector3(Math.min(...xs) - (two ? 0.004 : 0.06), Math.min(...segs.map((q) => q.a.y)) - 0.03, segs[0].a.z - (turq ? 0.07 : 0.06));
  const max = new THREE.Vector3(Math.max(...xs) + (two ? 0.004 : 0.06), Math.max(...segs.map((q) => q.b.y)) + 0.03, segs[0].a.z + (turq ? 0.07 : 0.02));
  const U = { uA0: { value: A0.a }, uB0: { value: A0.b }, uA1: { value: A1.a }, uB1: { value: A1.b }, uMin: { value: min }, uMax: { value: max }, uCol: { value: turq ? new THREE.Color(0.02, 0.62, 0.58) : new THREE.Color(0.06, 0.24, 1.0) }, uStr: { value: turq ? 1.1 : 0 } }; // Media: brilho turquesa do neon espalhado pelo aço da lateral
  root.traverse((o) => {
    if (!o.isMesh) return;
    [].concat(o.material).forEach((m) => {
      if (!/^(Aco_|Inox_|Cromo)/.test(m.name) || m.userData.wash) return;
      m.userData.wash = true;
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = "varying vec3 vOPos;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvOPos = transformed;");
        sh.fragmentShader =
          "varying vec3 vOPos; uniform vec3 uA0,uB0,uA1,uB1,uMin,uMax,uCol; uniform float uStr;\n" +
          "float segD(vec3 p, vec3 a, vec3 b){ vec3 ab=b-a; float t=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.); return length(p-(a+ab*t)); }\n" +
          sh.fragmentShader
            .replace(
              "#include <lights_fragment_begin>",
              THREE.ShaderChunk.lights_fragment_begin.replace(
                "RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );",
                "{ ReflectedLight rl2; rl2.directDiffuse = vec3(0.0); rl2.directSpecular = vec3(0.0); rl2.indirectDiffuse = vec3(0.0); rl2.indirectSpecular = vec3(0.0);" +
                  " RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, rl2 );" +
                  " vec3 ib = step(uMin, vOPos) * step(vOPos, uMax); float mkR = ib.x * ib.y * ib.z;" +
                  " reflectedLight.directDiffuse += rl2.directDiffuse * mkR; reflectedLight.directSpecular += rl2.directSpecular * mkR; }",
              ),
            )
            .replace(
            "#include <emissivemap_fragment>",
            "#include <emissivemap_fragment>\n" +
              "{ vec3 q = vOPos; vec3 i1 = step(uMin, q) * step(q, uMax); float mk = i1.x*i1.y*i1.z;" +
              " float w = exp(-segD(q,uA0,uB0)/0.013) + exp(-segD(q,uA1,uB1)/0.013);" +
              " totalEmissiveRadiance += uCol * uStr * mk * w * 0.9; }",
          );
        if (m.userData.mediaTop) mediaTopNormal(sh);
      };
      m.customProgramCacheKey = () => (m.userData.mediaTop ? "wash-mt" : "wash");
      m.needsUpdate = true;
    });
  });
}

/** Sensor de proximidade (ativa a dispersão de água): dois, encaixados nos furos de Ø12 mm da parede do fundo do vão
 *  (posições medidas por raios em cada projeto; x, altura, e z = 0,0906 / 0,095 = face da parede). */
const SENSORES = [
  [/neo-infinity\.glb$/, 0.0906, [[-0.0583, 0.1295], [0.0593, 0.1295]]],
  [/neo-prestige\.glb$/, 0.095, [[0.0901, 0.188], [0.1702, 0.188]]],
  [/neo-prime\.glb$/, 0.095, [[0.0901, 0.171], [0.1701, 0.171]]],
  [/neo-media\.glb$/, 0.035, [[-0.1, 0.8895], [0.1, 0.8895]], 0.017], // raio 17 mm (Ø34, medido na imagem base do totem); o furo da parede é Ø~10 // Media: furos Ø~11 mm na parede do fundo do reservatório (face a 35 mm da frente do eixo), medidos por raios
];
let sensorPromise = null;
async function addSensors(root, url) {
  const cfg = SENSORES.find(([re]) => re.test(url));
  if (!cfg) return;
  sensorPromise ||= loader.loadAsync("/demo/models/sensor-proximidade.glb");
  const g = await sensorPromise;
  const k = (cfg[3] ?? 0.006) / 0.0136; // raio externo do sensor 13,6 mm → Ø12 mm, igual ao furo (a Media usa o tamanho da imagem base)
  cfg[2].forEach(([x, y]) => {
    const s = g.scene.clone(true);
    s.scale.setScalar(k);
    s.position.set(x, y, cfg[1] - 0.0003);
    s.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      if (o.material.metalness > 0.3 && metalEnvSoft) o.material.envMap = metalEnvSoft;
      if (/^Neon_/.test(o.material.name)) { o.material.emissiveIntensity = 1.2; o.material.toneMapped = false; }
    });
    root.add(s);
  });
}

async function prepare(root, url = "") {
  const G = { uCtr: { value: new THREE.Vector3() }, uR: { value: 1 }, uK: { value: 0.2 } }; // degradê de luz do aço (fixo na câmera)
  const steel = new Set(); // aço do corpo dos Platinum e da Media (a parte de trás leva sombra mais forte)
  const neons = []; // faixas de neon: ganham um halo de luz
  const jobs = []; // processamentos de textura (pesados): rodam um por quadro, depois do percurso dos materiais
  let screen = null;
  root.traverse((o) => {
    if (!o.isMesh) return;
    [].concat(o.material).forEach((m) => {
      if ("envMapIntensity" in m) m.envMapIntensity = m.metalness >= 0.9 ? 1.25 : 1.0;
      // inox com mapas assados (UP): precisa refletir o ambiente de verdade, senão lê como plástico cinza
      if (/^Inox_/.test(m.name) && m.metalnessMap && !m.userData.vivid) {
        // inox assado (UP), como nas fotos: o polido (calha, borda da bandeja) é cromo espelhado, com faixas pretas e brilhos
        // fortes; o escovado (grade da bandeja) é aço prateado vivo. Usam o ambiente de alto contraste; a rugosidade vem do mapa assado.
        m.userData.vivid = true;
        // a grade da bandeja (Escovado) leva o mesmo acabamento da calha (Polido): mesma cor, mesmo reflexo e mesma rugosidade (0,09 / 0,245 × 0,37)
        // o mapa de cor assado do Escovado é mais claro que o do Polido (0,87 contra 0,68) → compensa para a cor final ser a mesma
        if (/Polido/.test(m.name)) m.color.setRGB(0.97, 0.98, 1);
        else m.color.setRGB(0.76, 0.77, 0.8);
        m.envMapIntensity = 1.25;
        if (metalEnv) m.envMap = metalEnv;
        m.roughness = /Polido/.test(m.name) ? 1 : 0.37;
        if ("anisotropy" in m) m.anisotropy = 0;
        // o mapa de normal assado do inox deixa riscos pretos nas bordas das aberturas da bandeja → sem ele (a forma vem da malha)
        m.normalMap = null;
      }
      // demais modelos (Essentials e Professional; os Platinum e a Media têm aço próprio): a calha e a bandeja levam o mesmo cromo
      // do UP: mesmo ambiente de alto contraste, mesma cor e rugosidade, sem a textura de escovado
      if (/^(Inox_Polido|Inox_Escovado|Aluminio_|Parafuso$|Cromo)/.test(m.name) && !m.metalnessMap && !m.userData.chrome && !(/^(Aluminio_|Parafuso$|Cromo)/.test(m.name) && /neo-(infinity|prime|prestige)\.glb$/.test(url))) { // a Media leva bicos e bandeja do mesmo jeito que Essentials e Professional
        m.userData.chrome = true;
        // no UP o mapa de cor assado (≈ 0,68) multiplica a cor 0,97 → refletância final ≈ 0,66; aqui não há mapa, então a cor já é essa
        // (com 0,97 a bandeja ficava ~45% mais clara que a do UP)
        m.color.setRGB(0.66, 0.67, 0.7);
        m.roughness = 0.09;
        m.metalness = 1;
        m.map = null;
        if ("anisotropy" in m) m.anisotropy = 0;
        m.envMapIntensity = 1.25;
        // parafusos: mesma cor do metal, mas aço fosco (de frente o espelho refletia a faixa clara e a cabeça virava um ponto branco); a cruz (Parafuso_Fenda) segue a do arquivo
        if (m.name === "Parafuso") { m.roughness = 0.34; m.envMapIntensity = 0.9; }
        // o Max já reflete a faixa escura do horizonte (a bandeja dele fica na altura da câmera); os demais, vistos de cima, usam o ambiente de teto escuro
        const env = /neo-max\.glb$/.test(url) ? metalEnv : metalEnvEscuro;
        if (env) m.envMap = env;
        m.needsUpdate = true;
      }
      // Platinum (Infinity, Prestige, Prime): o aço do corpo reflete o mesmo ambiente de alto contraste do metal dos Essentials e Professional
      // (faixas escuras e brilhos fortes), mantendo o escovado e a rugosidade do arquivo
      if (/^(Aco_Escovado|Aco_Escovado_Claro|Inox_Escovado)$/.test(m.name) && /neo-(infinity|prime|prestige|media)\.glb$/.test(url) && !(m.name === "Inox_Escovado" && /neo-media\.glb$/.test(url)) && !m.userData.platinum) {
        m.userData.platinum = true;
        steel.add(m);
        // luz que cai aos poucos (em vez de chapada por face): degradê suave no espaço da câmera, claro em cima à esquerda e mais escuro embaixo à direita
        const mediaSteel = /neo-media\.glb$/.test(url);
        m.onBeforeCompile = (sh) => {
          sh.uniforms.uCtr = G.uCtr; sh.uniforms.uR = G.uR; sh.uniforms.uK = G.uK;
          sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uCtr; uniform float uR, uK;")
            .replace("#include <color_fragment>", "#include <color_fragment>\n{ vec3 gp = -vViewPosition - uCtr; float gt = dot(gp.xy, vec2(-0.5, 0.86)) / uR; gt = gt / (1.0 + abs(gt)) * 2.0; gt += 0.18 * (gp.z / uR); diffuseColor.rgb *= 1.0 + uK * gt; }");
          if (mediaSteel) mediaTopNormal(sh);
        };
        m.userData.mediaTop = mediaSteel;
        m.customProgramCacheKey = () => (mediaSteel ? "steelgrad-media" : "steelgrad");
        if (!m.map) m.map = brushed(true); // escovado bem mais suave nos Platinum e na Media
        m.metalness = 1;
        m.envMapIntensity = 1.25;
        if (/neo-media\.glb$/.test(url)) m.roughness = Math.min(m.roughness, 0.3); // mesma rugosidade do aço do Infinity (a Media vinha fosca e quase branca)
        if (metalEnvSoft) m.envMap = metalEnvSoft;
        m.needsUpdate = true;
      }
      // cilindro de CO₂: metalizado (cromo acetinado), com o ambiente de alto contraste
      if (m.name === "Cilindro_CO2" && !m.userData.co2) {
        m.userData.co2 = true;
        m.map = null;
        m.metalness = 1;
        m.roughness = 0.22;
        m.color.setRGB(0.82, 0.83, 0.86);
        m.envMapIntensity = 1.6;
        if (metalEnvSoft) m.envMap = metalEnvSoft;
        m.needsUpdate = true;
      }
      // torneiras (Cromo) dos Platinum e da Media: cromo espelhado, com as faixas escuras e os brilhos fortes do ambiente de alto contraste
      // (com o ambiente macio do estúdio pareciam plástico)
      if (m.name === "Cromo" && !m.userData.chrome2 && !/neo-media\.glb$/.test(url)) {
        m.userData.chrome2 = true;
        m.metalness = 1;
        m.roughness = 0.2; // aço acetinado, como nas fotos (anéis das torneiras com brilho suave)
        m.color.setRGB(0.8, 0.81, 0.84);
        m.envMapIntensity = 1.3;
        if (metalEnvSoft) m.envMap = metalEnvSoft;
        m.needsUpdate = true;
      }
      // plástico branco assado: o mapa de normal deixava linhas escuras nas emendas das laterais → sem ele (a forma vem da malha)
      if (m.name === "Plastico_Branco" && m.normalMap && /neo-up\.glb$/.test(url)) jobs.push(() => fixAtlas(m));
      // mesma iluminação do FIT: sem a sombra assada (AO) e com a rugosidade constante do FIT (0,22), em vez do mapa ORM do UP
      if (m.name === "Plastico_Branco" && m.normalMap && /neo-up\.glb$/.test(url)) {
        m.aoMap = null;
        m.roughnessMap = null;
        m.metalnessMap = null;
        m.roughness = 0.22;
        m.metalness = 0;
        m.needsUpdate = true;
      }
      // Aço escovado: a anisotropia precisa de tangentes, que as malhas não trazem → calcula aqui (com UV e índice);
      // sem como calcular, a anisotropia sai (senão o three deixa as laterais pretas)
      if (m.anisotropy) {
        const g = o.geometry;
        if (g.index && g.attributes.uv && g.attributes.normal) g.attributes.tangent || g.computeTangents();
        else m.anisotropy = 0;
      }
      // Aço e inox escovados: um pouco mais escuros e com os fios do escovado, como nas fotos (o arquivo não traz textura)
      if (/Escovado/.test(m.name) && !m.userData.brushed && !m.userData.chrome && !m.userData.vivid) {
        m.userData.brushed = true;
        m.color.multiplyScalar(0.84);
        // modelo com mapas assados (bake): o escovado já vem na textura e a UV é a do bake → não substitui
        if (!m.map) m.map = brushed();
        m.needsUpdate = true;
      }
      if (/Escovado/.test(m.name) && (m.map === brushedTex || m.map === brushedSoft)) brushUV(o.geometry);
      if (/^Neon_/.test(m.name)) {
        // Media: turquesa saturado, como na foto base do totem (nos outros Platinum o miolo é ciano claro)
        const turq = /neo-media\.glb$/.test(url); // valores em espaço linear: (0,62; 0,60) viram ~ (20, 200, 200) na tela
        if (turq) { m.emissive.setRGB(0.01, 0.62, 0.6); m.userData.turq = true; } else m.emissive.setRGB(0.42, 0.86, 0.98);
        m.emissiveIntensity = turq ? 1.1 : 1.5; m.toneMapped = false; neons.push([o, m]);
      }
      if (/^(Acrilico_Arte|Modulo_Tela|Tela_UI)$/.test(m.name)) {
        m.roughness = Math.max(m.roughness, 0.45); // tela antirreflexiva: reflexo fosco e difuso, sem brilho de vidro
        if ("clearcoat" in m) {
          // o verniz do vidro refletia o estúdio inteiro e deixava a tela esmaecida: continua vidro, mas com bem menos véu
          m.clearcoat = 0;
          m.clearcoatRoughness = 1;
        }
        m.envMapIntensity = 0; // antirreflexiva: nenhum reflexo do ambiente na tela, em todos os modelos
        if (m.name === "Tela_UI") m.emissiveIntensity = /neo-media\.glb$/.test(url) ? MEDIA_SCREEN.k : 0.74; // com a exposição 1,3 a imagem do painel sai com o brilho original, sem estourar
      }
      // capa branca do botão do UP: verniz e reflexo do ambiente desenhavam um "fantasma" claro (borrão em forma de gota) atrás da gota metalizada → branco fosco e uniforme
      if (m.name === "Acrilico_Branco") { if ("clearcoat" in m) m.clearcoat = 0; m.roughness = 0.5; m.envMapIntensity = 0.3; m.needsUpdate = true; }
      if (m.name === "Plastico_Branco" && "clearcoat" in m) {
        m.clearcoat = Math.max(m.clearcoat || 0, 0.5);
        m.clearcoatRoughness = 0.1;
      }
      // mosaico (todos os modelos): linhas bem visíveis mas finas e de borda lisa
      if (m.name === "Hex_Frontal" && m.map && !m.map.userData.bold) jobs.push(() => { if (m.map && !m.map.userData.bold) m.map = fineLines(m.map, m.map.image?.width > 1000 ? 2 : 3); });
      if (m.name === "Hex_Frontal" && m.map) {
        m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping;
        m.map.needsUpdate = true;
        // UP: a textura é o adesivo inteiro da frente (286,4 × 212,5 mm, UV de 0 a 1), não um ladrilho → fica como veio
      }
      if (m.name === "Tela_UI") screen = m;
    });
  });
  if (screen) {
    screen.userData.own = screen.emissiveMap;
    if (screen.emissiveMap) jobs.push(() => { if (/neo-media\.glb$/.test(url)) screen.emissiveMap.userData.sat = MEDIA_SCREEN.sat; enhanceScreen(screen.emissiveMap); });
  }
  // texturas nítidas de lado (o mosaico da frente sumia com o produto girado)
  root.traverse((o) => o.isMesh && [].concat(o.material).forEach((m) => ["map", "emissiveMap", "normalMap", "roughnessMap", "metalnessMap"].forEach((k) => m[k] && (m[k].anisotropy = renderer.capabilities.getMaxAnisotropy()))));
  const semMescla = /neo-(up|fit|n800|ultra|max|media)\.glb$/.test(url); // Essentials, Professional e Media: sem vidro em modo de mesclagem (somado à arte clara da Media deixava a tela estridente)
  if (/neo-infinity\.glb$/.test(url)) infinityFront(root);
  else if (!semMescla) screenGlass(root);
  else root.traverse((o) => {
    if (o.isMesh && o.material?.name === "Tela_UI") {
      o.material.color.set(0x000000); // só a imagem emissiva: sem luz difusa nem brilho especular somando por cima
      if ("specularIntensity" in o.material) o.material.specularIntensity = 0;
      o.material.blending = THREE.NormalBlending;
      o.material.transparent = false;
      // Media: a arte clara passava pelo tone mapping do pós-processamento (ACES, exposição 1,3) e saía estridente e desbotada. A tela sai com
      // as cores da própria arte: o pixel vai marcado (valor negativo) para o pós-processamento, que o deixa fora do tone mapping
      if (/neo-media\.glb$/.test(url)) {
        o.material.onBeforeCompile = (sh) => {
          sh.uniforms.uRawScr = RAW_SCREEN;
          sh.fragmentShader = "uniform float uRawScr;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", "#include <dithering_fragment>\nif (uRawScr > 0.5) gl_FragColor.rgb = -gl_FragColor.rgb - 0.0001;");
        };
        o.material.customProgramCacheKey = () => "raw-screen";
      }
      o.material.needsUpdate = true;
    }
  });
  await addSensors(root, url);
  // inox sobre peças brancas quase no mesmo plano (bandeja, placa sob a cabeça): o inox ganha a disputa de profundidade. Sem isso a borda da bandeja
  // aparece serrilhada ("dentes") onde o inox e o plástico se sobrepõem.
  root.traverse((o) => { if (o.isMesh && o.material && o.material.name === "Inox_Escovado") { o.material.polygonOffset = true; o.material.polygonOffsetFactor = 0; o.material.polygonOffsetUnits = -2; } }); // só unidades: o fator escala com a inclinação e, de lado, puxava o aço para fora do branco
  // furos escareados da placa traseira (medidos por raios em cada projeto)
  if (/neo-prestige\.glb$/.test(url)) prestigeScrews(root, [[-0.1978, 0.2345], [-0.1978, 0.3602], [-0.1699, 0.2345], [-0.1699, 0.3602], [-0.1879, 0.1665], [-0.188, 0.4282]], 0.1615);
  if (/neo-prime\.glb$/.test(url)) prestigeScrews(root, [[-0.1978, 0.2174], [-0.1978, 0.3432], [-0.1698, 0.2174], [-0.1699, 0.3432], [-0.1877, 0.1496], [-0.1878, 0.411]], 0.162);
  // parede lateral do compartimento dos filtros (Prestige): com a porta aberta, vista de lado, a fresta junto à borda direita da abertura mostrava o interior do aparelho
  if (/neo-(prestige|prime)\.glb$/.test(url)) {
    const dz = /prime/.test(url) ? -0.016 : 0; // o Prime é o mesmo compartimento, 16 mm mais baixo
    let aco = null;
    root.traverse((o) => { if (o.isMesh && o.name === "Mat_Aco_Escovado") aco = o.material; });
    if (aco) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.416, 0.315), aco);
      wall.name = "Parede_compartimento";
      wall.position.set(0.0215, 0.234 + dz, 0.0005); // projeto x 0,0205..0,0225; z 0,026..0,442; y −0,157..0,158
      root.add(wall);
    }
  }
  const cu = corpoUp(url);
  if (cu) {
    if (!cu.feetOnly) { upScrews(root, cu); upVentLiner(root, cu); }
    // Ultra e Max já trazem os 4 pés (2 atrás e 2 na frente) no arquivo: nada a acrescentar (os anéis extras apareciam como 2 pés a mais na frente)
    if (!cu.feetOnly) upFeet(root, cu);
  }
  for (const j of jobs) {
    await tick();
    j();
  }
  const label = findLabel(root);
  const box = new THREE.Box3().setFromObject(root);
  const c = box.getCenter(new THREE.Vector3());
  root.position.x -= c.x;
  root.position.z -= c.z;
  root.position.y -= box.min.y;
  const s = box.getSize(new THREE.Vector3());
  // corpo que troca de cor (Essentials e Professional): o plástico branco
  const body = new Set();
  const glows = [];
  // o neon fica no rasgo da parede; sai 1,3 mm até o plano da parede, para ser visto como linha de luz (a luz é só dele)
  neons.forEach(([o]) => {
    const p = o.geometry.attributes.position;
    if (!p) return;
    o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox;
    if (b.max.x - b.min.x < 0.05) return; // só as duas faixas (uma em cada parede)
    const cx = (b.min.x + b.max.x) / 2;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + (p.getX(i) < cx ? 0.0013 : -0.0013));
    p.needsUpdate = true;
    o.geometry.computeBoundingBox();
  });
  neons.forEach(([o, m]) => neonGlow(o, m, glows));
  // Media: a faixa de cima da peça (as paredes e a placa rente à tampa, ~9 cm do topo) vinha no material "Interno" (cinza claro, fosco) e aparecia
  // numa cor diferente do aço ao redor. Esses triângulos passam a usar o material do aço, o mesmo da tampa e das chapas: é o mesmo aço, mesma cor.
  // Só reagrupa triângulos da própria malha (mesmos vértices); não acrescenta placa nem forma.
  if (/neo-media\.glb$/.test(url)) {
    let aco = null, inner = null;
    root.traverse((o) => {
      if (!o.isMesh || Array.isArray(o.material)) return;
      if (o.material.name === "Aco_Escovado" && !aco) aco = o.material;
      if (o.material.name === "Interno" && !inner) inner = o;
    });
    if (aco && inner && inner.geometry.index && inner.geometry.attributes.normal) {
      const g = inner.geometry, idx = g.index, p = g.attributes.position, n = g.attributes.normal;
      g.computeBoundingBox();
      const yTop = g.boundingBox.max.y - 0.09;
      const keep = [], top = [];
      for (let t = 0; t < idx.count; t += 3) {
        const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2);
        const y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3, z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
        // painel de baixo da traseira (o mesmo rebaixo da faixa de cima, z = −155 mm, ~4 a 12 cm do chão): também é o aço do corpo
        (y > yTop || (z < -0.148 && y < 0.3) ? top : keep).push(a, b, c);
      }
      // emendas dos dois painéis da traseira com o corpo: a borda de baixo do painel de cima e a de cima do painel de baixo
      let yA = 9, yB = -9;
      for (let i = 0; i < top.length; i++) {
        const v = top[i], y = p.getY(v);
        if (p.getZ(v) > -0.15) continue;
        if (y > 1) yA = Math.min(yA, y); else yB = Math.max(yB, y);
      }
      if (yA < 9 && yB > -9) MEDIA_SEAMS.value.set(yA, yB);
      if (top.length) {
        const gt = g.clone();
        gt.setIndex(top);
        // o Interno não tem UV: o escovado do aço entra na mesma escala do topo da tampa (25 voltas por metro), projetado conforme a direção da face
        const uv = new Float32Array(p.count * 2);
        for (let i = 0; i < p.count; i++) {
          const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
          if (ay >= ax && ay >= az) { uv[i * 2] = p.getX(i) * 25; uv[i * 2 + 1] = p.getZ(i) * 25; }
          else if (ax >= az) { uv[i * 2] = p.getZ(i) * 25; uv[i * 2 + 1] = p.getY(i) * 25; }
          else { uv[i * 2] = p.getX(i) * 25; uv[i * 2 + 1] = p.getY(i) * 25; }
        }
        gt.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        // sombra da emenda: nas paredes (faces de lado), escurece suavemente a borda de cima da faixa, onde ela encosta na tampa
        const seam = new Float32Array(p.count);
        for (let i = 0; i < p.count; i++) {
          const k = Math.min(1, Math.max(0, (p.getY(i) - (g.boundingBox.max.y - 0.06)) / 0.06)), vert = Math.abs(n.getY(i)) < 0.5 ? 1 : 0;
          seam[i] = k * k * (3 - 2 * k) * vert;
        }
        gt.setAttribute("aSeam", new THREE.BufferAttribute(seam, 1));
        gt.setAttribute("aPanel", new THREE.BufferAttribute(new Float32Array(p.count).fill(1), 1));
        g.setIndex(keep);
        const mt = new THREE.Mesh(gt, aco);
        mt.name = "Placa_topo_Media";
        mt.position.copy(inner.position); mt.quaternion.copy(inner.quaternion); mt.scale.copy(inner.scale);
        inner.parent.add(mt);
      }
    }
  }
  neonWash(root, glows, /neo-media\.glb$/.test(url));
  // placa sob a cabeça (Fit, N800, UP, Ultra, Max): uma peça só (material Inox_Placa no arquivo), com a mesma cor e o mesmo acabamento da base do
  // copo (a bandeja, Inox_Escovado). O boleado da borda aparecia facetado: as normais passam a ser suavizadas (ângulo de vinco de 35°), sem
  // acrescentar peças nem mudar a forma.
  {
    let bandeja = null;
    root.traverse((o) => { if (o.isMesh && o.material?.name === "Inox_Escovado" && !bandeja) bandeja = o.material; });
    const placas = [];
    root.traverse((o) => { if (o.isMesh && o.material?.name === "Inox_Placa") placas.push(o); });
    if (placas.length) {
      const { toCreasedNormals } = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/BufferGeometryUtils.js/+esm");
      for (const o of placas) {
        if (bandeja) { o.material = bandeja.clone(); o.material.name = "Inox_Placa"; o.material.envMapIntensity = 0.85; o.material.roughness = 0.2; } // cor e metal da base do copo; reflexo do teto reduzido, senão a chapa plana lê como branca
        else {
          o.material.metalness = 1; o.material.roughness = 0.09; o.material.color.setRGB(0.66, 0.67, 0.7); o.material.map = null;
          o.material.envMapIntensity = 1.25;
          if (metalEnvEscuro) o.material.envMap = /neo-max\.glb$/.test(url) ? metalEnv : metalEnvEscuro;
        }
        o.geometry = toCreasedNormals(o.geometry, (35 * Math.PI) / 180);
      }
    }
  }
  // pés de borracha (Ultra, Max): do mesmo material do corpo, para terem a cor do produto (e trocarem junto com ela)
  {
    let pb = null;
    root.traverse((o) => { if (o.isMesh && o.material?.name === "Plastico_Branco" && !pb) pb = o.material; });
    if (pb) root.traverse((o) => {
      if (!o.isMesh || o.material?.name !== "Borracha_Preta") return;
      o.geometry.computeBoundingBox();
      if (o.geometry.boundingBox.max.y - o.geometry.boundingBox.min.y < 0.03) o.material = pb;
    });
  }
  root.traverse((o) => o.isMesh && [].concat(o.material).forEach((x) => x.name === "Plastico_Branco" && body.add(x)));
  // tinta preta impressa no corpo (ex.: "NEO"): vira branca nas cores escuras
  const ink = new Set();
  root.traverse((o) => o.isMesh && [].concat(o.material).forEach((x) => x.name === "Rotulo_Preto" && ink.add(x)));
  // UP: os filtros ficavam afundados no furo (a alça de girar abaixo da borda). Sobem 16 mm: a base da alça (topo do cilindro, z=399 mm) fica rente à borda do furo (z=415 mm) e a alça sai para fora
  if (/neo-up\.glb$/.test(url)) root.traverse((o) => { if (o.isMesh && [].concat(o.material).some((x) => x.name === "Filtro_Branco")) o.position.y += 0.016; });
  let lid = null; // tampa dos filtros (Fit, N800, UP): peça separada que o site anima
  root.traverse((o) => { if (o.name === "Tampa_filtros") lid = o; });
  if (lid) lid.userData.home = lid.position.clone();
  let lidOpen = null; // caixa da tampa toda aberta (para o enquadramento nunca cortar a tampa)
  if (lid) { root.updateMatrixWorld(true); lidOpen = new THREE.Box3().setFromObject(lid).translate(new THREE.Vector3(0, 0.1, 0.1)); }
  // porta de giro (Platinum): peças "Porta_giro_<lado da dobradiça>_n" (+ a tela, quando a dobradiça é à esquerda de quem olha de frente) giram juntas em torno da dobradiça
  let door = null;
  const doors = [];
  root.traverse((o) => { if (o.isMesh && /^Porta_giro_/.test(o.name)) doors.push(o); });
  if (doors.length) {
    const hMin = /_min_/.test(doors[0].name), backs = [];
    if (hMin) root.traverse((o) => { if (o.isMesh && o.name === "Tela_UI") { doors.push(o); [].concat(o.material).forEach((x) => (x.side = THREE.FrontSide)); backs.push(o); } }); // a imagem só aparece na face de fora da porta
    root.updateMatrixWorld(true);
    const bx = new THREE.Box3();
    doors.forEach((d) => bx.expandByObject(d));
    const mc = root.worldToLocal(new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3()));
    const dc = root.worldToLocal(bx.getCenter(new THREE.Vector3()));
    const pl = root.worldToLocal(new THREE.Vector3(hMin ? bx.min.x : bx.max.x, 0, (bx.min.z + bx.max.z) / 2));
    const pivot = new THREE.Group();
    pivot.position.set(pl.x, 0, pl.z);
    root.add(pivot);
    pivot.updateMatrixWorld(true);
    doors.forEach((d) => pivot.attach(d));
    const front = dc.z > mc.z;
    door = { pivot, front, sign: (hMin ? -1 : 1) * (front ? 1 : -1) };
    // caixa da porta toda aberta (para o enquadramento nunca cortar a porta)
    pivot.rotation.y = door.sign * THREE.MathUtils.degToRad(100);
    root.updateMatrixWorld(true);
    const ob = new THREE.Box3();
    doors.forEach((d) => ob.expandByObject(d));
    door.open = ob;
    pivot.rotation.y = 0;
    root.updateMatrixWorld(true);
  }
  // garrafa de CO2 (peças com "CO2" no nome): só aparece nas versões SPARK (o site passa co2: true/false; sem a opção, aparece)
  const co2 = [];
  root.traverse((o) => { if (o.isMesh && /CO2/.test(o.name)) co2.push(o); });
  return { root, screen, label, lid, lidOpen, door, co2, G, labels: new Map(), body: [...body], ink: [...ink], steel: [...steel], glows, size: { w: s.x, h: s.y, dz: s.z, r: Math.max(s.x, s.y, s.z) } };
}

/** Placa com o nome da versão no lugar do rótulo original (mesma conta da demonstração), em coordenadas do modelo. */
/** Perfil da superfície sob o nome do produto (a curva da bandeja na largura): 49 raios por modelo, uma única vez, em fatias de
 *  ~12 ms por quadro (a tela segue fluida). Todos os nomes do modelo (UP, ULTRA SPARK H₂…) usam esse perfil, sem novos raios. */
async function labelProfile(m) {
  if (m.prof) return m.prof;
  const L = m.label;
  const X0 = -0.14, STEP = 0.0057, N = 50;
  const origin = m.root.position.clone();
  m.root.updateMatrixWorld(true);
  const cw = L.center.clone().add(origin); // centro do nome no mundo
  // 1) só os triângulos que tocam uma fatia fina em volta do nome (±16 cm na largura, ±3 cm na altura, ±5 cm de profundidade):
  //    raio contra a malha inteira custava dezenas de ms por raio; contra a fatia, nada
  const tri = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const loc = (p, out) => out.set(p.clone().sub(cw).dot(L.right), p.clone().sub(cw).dot(L.up), p.clone().sub(cw).dot(L.normal));
  const la = new THREE.Vector3(), lb = new THREE.Vector3(), lc = new THREE.Vector3();
  const meshes = [];
  m.root.traverse((o) => o.isMesh && o.visible && o.material.name !== "Rotulo_Preto" && meshes.push(o));
  let t0 = performance.now();
  for (const o of meshes) {
    const pos = o.geometry.attributes.position, idx = o.geometry.index;
    const n = idx ? idx.count : pos.count;
    for (let i = 0; i < n; i += 3) {
      const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(o.matrixWorld);
      b.fromBufferAttribute(pos, i1).applyMatrix4(o.matrixWorld);
      c.fromBufferAttribute(pos, i2).applyMatrix4(o.matrixWorld);
      loc(a, la); loc(b, lb); loc(c, lc);
      const x0 = Math.min(la.x, lb.x, lc.x), x1 = Math.max(la.x, lb.x, lc.x);
      if (x1 < -0.16 || x0 > 0.16) continue;
      const y0 = Math.min(la.y, lb.y, lc.y), y1 = Math.max(la.y, lb.y, lc.y);
      if (y1 < -0.03 || y0 > 0.03) continue;
      const z0 = Math.min(la.z, lb.z, lc.z), z1 = Math.max(la.z, lb.z, lc.z);
      if (z1 < -0.05 || z0 > 0.05) continue;
      tri.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    }
    if (performance.now() - t0 > 12) {
      await tick();
      t0 = performance.now();
    }
  }
  // 2) 50 raios contra a fatia
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(tri), 3));
  const slab = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  slab.updateMatrixWorld(true);
  const rc = new THREE.Raycaster();
  const back = L.normal.clone().negate();
  const dn = [];
  for (let k = 0; k < N; k++) {
    const p = cw.clone().addScaledVector(L.right, X0 + k * STEP).addScaledVector(L.normal, 0.03);
    rc.set(p, back);
    rc.far = 0.06;
    const hit = rc.intersectObject(slab, false)[0];
    dn.push(hit ? 0.03 - hit.distance : 0);
  }
  g.dispose();
  m.prof = { X0, STEP, dn };
  return m.prof;
}
const profAt = (P, x) => {
  const f = Math.max(0, Math.min(P.dn.length - 1, (x - P.X0) / P.STEP));
  const i = Math.floor(f), j = Math.min(P.dn.length - 1, i + 1);
  return P.dn[i] + (P.dn[j] - P.dn[i]) * (f - i);
};

async function labelMesh(m, text) {
  const L = m.label;
  if (!L || !text) return null;
  if (m.labels.has(text)) return m.labels.get(text);
  await fontReady;
  const prof = await labelProfile(m);
  if (m.labels.has(text)) return m.labels.get(text);
  const tx = labelTexture(text);
  const mat = new THREE.MeshStandardMaterial({ color: LABEL_DARK, map: tx.t, transparent: true, roughness: 1, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const hWorld = L.cap / tx.capFrac;
  const geo = new THREE.PlaneGeometry(hWorld * tx.aspect, hWorld, 48, 1);
  geo.translate(0, (tx.capCenter - 0.5) * hWorld, 0);
  const basis = new THREE.Matrix4().makeBasis(L.right, L.up, L.normal);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    v.fromBufferAttribute(pos, i).applyMatrix4(basis).add(L.center);
    v.addScaledVector(L.normal, profAt(prof, x) + 0.0005);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  try { renderer.initTexture(tx.t); } catch {}
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 3;
  m.labels.set(text, mesh);
  return mesh;
}

/** Sobe as texturas para a placa de vídeo e compila os shaders antes de o modelo aparecer (uma etapa por quadro): sem isso o
 *  primeiro desenho do produto novo trava a tela por um instante. */
async function warm(m) {
  const seen = new Set(), texs = [];
  m.root.traverse((o) => o.isMesh && [].concat(o.material).forEach((x) => ["map", "normalMap", "aoMap", "roughnessMap", "metalnessMap", "emissiveMap"].forEach((k) => x[k] && !seen.has(x[k]) && (seen.add(x[k]), texs.push(x[k])))));
  for (const t of texs) {
    await tick();
    try { renderer.initTexture(t); } catch {}
  }
  // a compilação assíncrona pode demorar (ou nem andar, com a aba em segundo plano): espera no máximo 1,5 s e segue
  if (m.label) await labelProfile(m).catch(() => {});
  try { await Promise.race([renderer.compileAsync(m.root, camera, scene), new Promise((r) => setTimeout(r, 1500))]); } catch {}
}

function model(url) {
  if (!models.has(url)) {
    models.set(
      url,
      loader.loadAsync(url).then(async (g) => {
        const m = await prepare(g.scene, url);
        await warm(m);
        return m;
      }),
    );
  }
  return models.get(url);
}

/** Mais contraste e um pouco mais de brilho na imagem do painel (a imagem original fica lavada sob a luz do estúdio): curva em torno do
 *  meio-tom, que mantém o preto da tela e abre os claros. Troca a imagem da própria textura (as telas já ligadas continuam valendo). */
const MEDIA_SCREEN = { k: 1.0, sat: 1.0 }; // tela da Media: brilho (fora do tone mapping) e saturação da arte
function enhanceScreen(t) {
  const img = t.image;
  const w = img?.width, h = img?.height;
  if (!w || !h || t.userData.enh) return;
  t.userData.enh = true;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h);
  const a = d.data;
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) lut[i] = ((i / 255 - 0.5) * 1.05 + 0.5) * 255;
  const sat = t.userData.sat || 1; // Media: a arte clara saía sem vida; saturação extra para a tela ficar viva
  for (let i = 0; i < a.length; i += 4) {
    let r = lut[a[i]], gg = lut[a[i + 1]], bb = lut[a[i + 2]];
    if (sat !== 1) { const l = 0.299 * r + 0.587 * gg + 0.114 * bb; r = l + (r - l) * sat; gg = l + (gg - l) * sat; bb = l + (bb - l) * sat; }
    a[i] = r; a[i + 1] = gg; a[i + 2] = bb;
  }
  g.putImageData(d, 0, 0);
  t.image = c;
  t.needsUpdate = true;
}

function texture(url) {
  if (!textures.has(url)) {
    const t = new THREE.TextureLoader().load(url, () => {
      if (/media\.webp/.test(url)) textures.get(url).userData.sat = MEDIA_SCREEN.sat;
      enhanceScreen(textures.get(url));
      views.forEach((v) => (v.dirty = true));
    });
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.set(url, t);
  }
  return textures.get(url);
}

/* ── Enquadramento: a caixa do produto cabe no quadro (altura e largura), alinhada embaixo ou no centro ── */
const v3 = new THREE.Vector3();
function extents(m, dist, az, el, extra) {
  camera.position.set(Math.sin(az) * Math.cos(el) * dist, m.size.h * (m.ak ?? 0.5) + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(0, m.size.h * (m.ak ?? 0.5), 0);
  camera.updateMatrixWorld();
  let t = -Infinity, b = Infinity, l = Infinity, r = -Infinity;
  for (const x of [-m.size.w / 2, m.size.w / 2])
    for (const y of [0, m.size.h])
      for (const z of [-m.size.dz / 2, m.size.dz / 2]) {
        v3.set(x, y, z).project(camera);
        t = Math.max(t, v3.y); b = Math.min(b, v3.y); l = Math.min(l, v3.x); r = Math.max(r, v3.x);
      }
  if (extra)
    for (const x of [extra.min.x, extra.max.x])
      for (const y of [extra.min.y, extra.max.y])
        for (const z of [extra.min.z, extra.max.z]) {
          v3.set(x, y, z).project(camera);
          t = Math.max(t, v3.y); b = Math.min(b, v3.y); l = Math.min(l, v3.x); r = Math.max(r, v3.x);
        }
  return { t, b, l, r };
}

function draw(v, now) {
  const m = v.model;
  // 'Explore a linha': a câmera fica na altura da base (a base fica alinhada na horizontal); nos demais, no meio do produto
  m.ak = v.fit === "height" && v.align === "bottom" ? 0.06 : 0.5;
  const w = v.w, h = v.h;
  const t = reduce.matches ? 0 : now / 1000;
  // giro lento de um lado para o outro + o produto vira um pouco na direção do mouse
  v.turn += (v.target - v.turn) * (reduce.matches ? 1 : 0.06);
  // balanço leve sempre que ninguém está segurando: some suave ao arrastar e volta suave ao soltar,
  // em torno do ângulo que a pessoa escolheu
  v.amp += ((v.user ? 0 : 1) - v.amp) * (reduce.matches ? 1 : 0.04);
  const sway = (v.lastSway = Math.sin(t * 0.45 + v.phase) * 9 * v.amp);
  const az = THREE.MathUtils.degToRad(v.az + sway + v.turn * 22 + v.spin);
  // Tampa dos filtros (atrás, em cima): ao chegar na traseira a tampa sai para cima e para trás e a câmera desce por cima do produto
  // (a parte de cima fica mais aparente); no centro da traseira está tudo aberto e, ao seguir girando, volta ao normal.
  let aberto = 0;
  if (m.lid) {
    const dd = Math.abs((((az - Math.PI) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); // distância angular até o centro da traseira
    const k = Math.min(1, Math.max(0, (THREE.MathUtils.degToRad(70) - dd) / THREE.MathUtils.degToRad(60)));
    aberto = k * k * (3 - 2 * k);
    m.lid.position.copy(m.lid.userData.home).add(new THREE.Vector3(0, 0.1 * aberto, 0.1 * aberto));
    m.lid.updateMatrix();
  }
  let abertoP = 0;
  if (m.door) {
    const D = m.door, rad = THREE.MathUtils.degToRad;
    // sinal: graus a partir do centro (frente ou traseira); positivo = lado da vista padrão. Frente: aberta de -25° a +8°, começa a abrir a +32° (posição pedida) e,
    // do lado negativo, a partir de -70°.
    const sd = ((((az - (D.front ? 0 : Math.PI)) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) * 180 / Math.PI;
    let k;
    if (!D.front) k = Math.min(1, Math.max(0, (70 - Math.abs(sd)) / 60));
    else k = Math.min(1, Math.max(0, (32 - Math.abs(sd)) / 16)); // frente: começa a abrir a ±32° (posições pedidas) e abre por completo a ±16°
    abertoP = k * k * (3 - 2 * k);
    D.pivot.rotation.y = D.sign * rad(100) * abertoP;
  }
  const el = THREE.MathUtils.degToRad(v.el + 42 * aberto);
  // Platinum e Media: de costas o aço reflete menos o ambiente (parte de trás mais sombreada, como a face que não recebe a luz principal)
  if (m.steel?.length) {
    const back = (1 - Math.cos(az)) / 2;
    const k = 0.8 * (1 - 0.5 * Math.pow(back, 1.4));
    // laterais: o aço refletia só o horizonte escuro; uma luz difusa suave nas laterais tira o preto pesado, sem clarear frente e traseira
    const side = Math.abs(Math.sin(az));
    m.steel.forEach((x) => { x.envMapIntensity = k; x.emissive.setRGB(0.62, 0.64, 0.67); x.emissiveIntensity = 0.13 * Math.max(side * side, 0.85 * (1 - back * back * 0.5)); });
  }
  camera.aspect = w / h;
  camera.zoom = 1;
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
  // distância: escala até a altura (e a largura) caber na fração pedida do quadro
  let dist = m.size.r * 6;
  // fit "height": todos os produtos com a mesma altura na tela, medida no ângulo base (girar não muda o tamanho)
  const azFit = v.fit === "height" ? THREE.MathUtils.degToRad(v.az) : az;
  for (let k = 0; k < 2; k++) {
    const e = extents(m, dist, azFit, el);
    const hh = (e.t - e.b) / (2 * v.fill);
    dist *= v.fit === "height" ? hh : Math.max(hh, (e.r - e.l) / (2 * v.fill));
  }
  // fit "height": o posicionamento também é medido no ângulo base. Antes ele era refeito a cada ângulo, e a caixa do produto muda
  // na tela conforme gira (perspectiva) → o produto subia, descia, crescia e encolhia. Com o deslocamento fixo, o ponto de
  // apoio (a base, no eixo do produto) fica sempre no mesmo lugar da cena e o tamanho não varia ao girar.
  // zoom: a câmera se aproxima (a visão se mantém no produto) e, com zoom, o produto deixa de ficar colado embaixo
  v.zoom += (v.zoomT - v.zoom) * (reduce.matches ? 1 : 0.2);
  if (Math.abs(v.zoomT - v.zoom) > 0.002) v.dirty = true;
  else v.zoom = v.zoomT;
  const zm = v.zoom;
  // com zoom o dedo precisa deslocar a visão (não rolar a página); sem zoom a rolagem vertical da página continua
  if (v.dragOn) v.canvas.style.touchAction = v.zoomT > 1.02 ? "none" : "pan-y";
  // zoom ótico (a lente fecha) e não a câmera se aproximando: aproximar deformava o produto (perspectiva: embaixo menor, em cima maior)
  camera.zoom = zm;
  camera.updateProjectionMatrix();
  // tampa ou porta aberta: o conjunto (corpo + peça aberta) tem que caber inteiro no quadro, em cima, embaixo e dos lados
  const act = Math.max(aberto, abertoP), xt = m.door?.open ?? m.lidOpen;
  if (xt && act > 0) {
    const ew = extents(m, dist, az, el, xt);
    const need = Math.max((ew.r - ew.l) / (2 * 0.94), (ew.t - ew.b) / (2 * 0.94));
    dist *= 1 + (Math.max(1, need) - 1) * act;
  }
  let e = extents(m, dist, v.fit === "height" ? azFit : az, el);
  // extents() deixa a câmera no ângulo que mediu → recoloca a câmera no ângulo atual (sem isso o produto não gira)
  if (v.fit === "height") extents(m, dist, az, el);
  if (xt && act > 0) {
    // centraliza o conjunto na medida em que a peça abre
    const ew = extents(m, dist, az, el, xt);
    if (v.fit === "height") extents(m, dist, az, el);
    e = { t: e.t + (ew.t - e.t) * act, b: e.b + (ew.b - e.b) * act, l: e.l + (ew.l - e.l) * act, r: e.r + (ew.r - e.r) * act };
  }
  const cy = (e.t + e.b) / 2, cx = (e.r + e.l) / 2;
  const goalY = (v.align === "bottom" ? -1 + (e.t - e.b) / 2 + 0.02 : 0) * (1 - Math.min(1, zm - 1));
  // limite do deslocamento: dá para levar qualquer ponta do produto até dentro do quadro, com uma sobra vazia de 30% do quadro
  // além dela (antes o limite era fixo e, com zoom, parte do produto nunca aparecia)
  const SOBRA = 0.3, pw = e.r - e.l, ph = e.t - e.b;
  const yMin = Math.min(0, 1 - SOBRA - (goalY + ph / 2)); // produto desce até a ponta de cima aparecer (mais a sobra)
  const yMax = Math.max(0, -1 + SOBRA - (goalY - ph / 2)); // produto sobe até a ponta de baixo aparecer
  const xMin = Math.min(0, 1 - SOBRA - pw / 2); // produto vai para a esquerda até a lateral direita aparecer
  const xMax = Math.max(0, -1 + SOBRA + pw / 2); // produto vai para a direita até a lateral esquerda aparecer
  v.panY = Math.max(yMin, Math.min(yMax, v.panY));
  v.panX = Math.max(xMin, Math.min(xMax, v.panX));
  // desloca a imagem (em pixels) para o produto ficar no lugar certo do quadro
  // (janela deslocada para baixo = produto sobe; para a direita = produto vai para a esquerda)
  camera.setViewOffset(w, h, (cx * w) / 2 - (v.panX * w) / 2, ((goalY - cy) * h) / 2 + (v.panY * h) / 2, w, h);

  scene.add(m.root);
  m.root.updateMatrixWorld(true);
  // o neon fica no vão da frente: o halo e a luz azul só aparecem com a câmera do lado da frente (de costas, o halo vazava pela borda do corpo)
  const frente = Math.min(1, Math.max(0, (Math.cos(az) - 0.15) / 0.45));
  m.co2?.forEach((o) => (o.visible = v.co2 !== false));
  m.glows?.forEach((s) => (s.material.opacity = 0));
  neonLights.forEach((l, k) => {
    const s = m.glows?.[k];
    const ln = s?.userData.line;
    if (ln) {
      // a luz sai da faixa para dentro do vão (em direção ao centro do produto, no eixo fino da faixa)
      s.getWorldPosition(l.position);
      const sg = -Math.sign(l.position[ln.axis]) || 1;
      const dir = new THREE.Vector3(ln.axis === "x" ? sg : 0, 0, ln.axis === "z" ? sg : 0);
      l.position.addScaledVector(dir, 0.003);
      l.width = Math.max(0.006, ln.thin);
      l.height = ln.long;
      l.lookAt(l.position.clone().add(dir));
      l.intensity = 0; // a luz fica só no próprio neon, dentro do rasgo da parede
    } else l.intensity = 0;
  });
  // cor do corpo escolhida neste quadro (o modelo é compartilhado: aplica só durante o desenho)
  const keep = v.colour && m.body.length ? m.body.map((x) => x.color.clone()) : null;
  // O UP tem a cor do plástico em textura assada (cinza ≈ 0,935 sRGB = 0,86 linear, que multiplica a cor escolhida); os demais usam a cor
  // pura, ~16% mais clara. Sem esse fator o mesmo branco ficava mais estourado nos outros modelos, na mesma posição e com a mesma luz.
  if (keep) m.body.forEach((x) => (x.color.set(v.colour), !x.map && x.color.multiplyScalar(0.86)));
  const inkKeep = v.colour && darkColour(v.colour) && m.ink.length ? m.ink.map((x) => x.color.clone()) : null;
  if (inkKeep) m.ink.forEach((x) => x.color.set(0xffffff));
  const hd = v.labelMesh && m.label?.hide;
  if (v.labelMesh) {
    m.root.add(v.labelMesh);
    v.labelMesh.material.color.set(v.colour && darkColour(v.colour) ? 0xffffff : LABEL_DARK);
  }
  if (hd) hd.whole ? (hd.mesh.visible = false) : hd.swap && hd.mesh.geometry.setIndex(hd.swap.part);
  shadow.scale.set(m.size.w * 1.6, m.size.dz * 1.6, 1);
  if (m.screen) {
    const tex = v.screen ? texture(v.screen) : m.screen.userData.own;
    if (m.screen.emissiveMap !== tex) {
      m.screen.emissiveMap = tex;
      m.screen.needsUpdate = true;
    }
  }
  renderer.setViewport(0, 0, w, h);
  renderer.setScissor(0, 0, w, h);
  renderer.clear();
  if (m.G) {
    // centro e tamanho do produto no espaço da câmera, para o degradê acompanhar a vista
    camera.updateMatrixWorld();
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    const bb = new THREE.Box3().setFromObject(m.root);
    bb.getCenter(m.G.uCtr.value).applyMatrix4(camera.matrixWorldInverse);
    m.G.uR.value = Math.max(0.05, m.size.r * 0.7);
  }
  renderWithPost(w, h);
  if (v.labelMesh) m.root.remove(v.labelMesh);
  if (hd) hd.whole ? (hd.mesh.visible = true) : hd.swap && hd.mesh.geometry.setIndex(hd.swap.full);
  if (keep) m.body.forEach((x, k) => x.color.copy(keep[k]));
  if (inkKeep) m.ink.forEach((x, k) => x.color.copy(inkKeep[k]));
  scene.remove(m.root);
  const H = renderer.domElement.height;
  v.ctx.clearRect(0, 0, w, h);
  v.ctx.drawImage(renderer.domElement, 0, H - h, w, h, 0, 0, w, h);
  v.dirty = false;
}


/* ── Sombra de contato (oclusão ambiental em tela): escurece as frestas e os cantos entre as peças (porta/painel, moldura, vão),
 *  como nas imagens do site. A cena vai para um alvo com profundidade; um passe lê a profundidade, escurece e aplica o tom/cor de saída. */
let post = null, postFail = false;
function postSetup() {
  if (post || postFail) return post;
  try {
    const el = renderer.domElement;
    const rt = new THREE.WebGLRenderTarget(el.width, el.height, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(el.width, el.height) });
    const mat = new THREE.ShaderMaterial({
      uniforms: { tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, uRes: { value: new THREE.Vector2(el.width, el.height) }, uNear: { value: 0.02 }, uFar: { value: 60 }, uProj: { value: 3 }, uRad: { value: 0.01 }, uStr: { value: 0.26 } },
      vertexShader: "void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
        uniform sampler2D tColor, tDepth; uniform vec2 uRes; uniform float uNear, uFar, uProj, uRad, uStr;
        float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec2 uv = gl_FragCoord.xy / uRes;
          vec4 c = texture2D(tColor, uv);
          float d0 = texture2D(tDepth, uv).x;
          float ao = 0.0;
          if (d0 < 0.99999 && c.a > 0.5) {
            float z0 = lin(d0);
            float rpx = clamp(uRad * uProj * uRes.y * 0.5 / z0, 2.0, 36.0);
            float ang = hash(gl_FragCoord.xy) * 6.2831853;
            for (int i = 0; i < 14; i++) {
              float t = (float(i) + 0.5) / 14.0;
              float a = ang + float(i) * 2.39996;
              vec2 o = vec2(cos(a), sin(a)) * rpx * t / uRes;
              float z1 = lin(texture2D(tDepth, uv + o).x);
              float dz = z0 - z1;
              ao += smoothstep(0.0006, 0.004, dz) * (1.0 - smoothstep(uRad * 1.2, uRad * 3.0, dz));
            }
            ao /= 14.0;
          }
          vec3 u = c.a > 0.001 ? c.rgb / c.a : c.rgb;
          bool raw = u.r < 0.0 && u.g < 0.0 && u.b < 0.0; // tela marcada (Media): fica fora do tone mapping
          if (raw) u = max(-u - 0.0001, 0.0);
          u *= 1.0 - uStr * ao;
          gl_FragColor = vec4(u, 1.0);
          #include <tonemapping_fragment>
          if (raw) gl_FragColor.rgb = u;
          #include <colorspace_fragment>
          gl_FragColor = vec4(gl_FragColor.rgb * c.a, c.a);
        }`,
      depthTest: false, depthWrite: false, transparent: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    quad.frustumCulled = false;
    const sc = new THREE.Scene(); sc.add(quad);
    post = { rt, mat, sc, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  } catch (e) { postFail = true; post = null; }
  return post;
}
const RAW_SCREEN = { value: 0 }; // 1 quando o pós-processamento está ativo (é ele que desfaz a marca da tela da Media)
function renderWithPost(w, h) {
  const P = postSetup();
  RAW_SCREEN.value = P ? 1 : 0;
  if (!P) return renderer.render(scene, camera);
  const el = renderer.domElement;
  if (P.rt.width !== el.width || P.rt.height !== el.height) { P.rt.setSize(el.width, el.height); P.mat.uniforms.uRes.value.set(el.width, el.height); }
  P.mat.uniforms.uProj.value = camera.projectionMatrix.elements[5];
  P.mat.uniforms.uNear.value = camera.near; P.mat.uniforms.uFar.value = camera.far;
  renderer.setRenderTarget(P.rt);
  renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
  renderer.clear();
  renderer.render(P.sc, P.cam);
}

function frame(now) {
  requestAnimationFrame(frame);
  const list = [...views].filter((v) => v.visible && v.active && v.model && v.w > 0 && v.h > 0);
  if (!list.length) return;
  const W = Math.max(...list.map((v) => v.w)), H = Math.max(...list.map((v) => v.h));
  const el = renderer.domElement;
  if (el.width < W || el.height < H) renderer.setSize(Math.max(el.width, W), Math.max(el.height, H), false);
  for (const v of list) if (!reduce.matches || v.dirty) draw(v, now);
}

/* ── API para a página ────────────────────────────────────────── */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      const v = e.target.__view;
      if (!v) return;
      v.visible = e.isIntersecting;
      v.dirty = true;
      if (v.visible && !v.model && !v.loading) {
        v.loading = true;
        model(v.url)
          .then(async (m) => {
            // o nome entra junto com o modelo (sem o rótulo original aparecer antes e trocar depois)
            const lm = await labelMesh(m, v.label).catch(() => null);
            if (v.model) return; // um set() já trocou o produto enquanto este carregava
            v.labelMesh = lm;
            v.model = m;
            v.dirty = true;
            v.onReady?.();
          })
          .catch((err) => (console.warn("[viewer] falha ao carregar", v.url, err), v.onError?.()));
      }
    }),
  { rootMargin: "300px" },
);
const ro = new ResizeObserver((es) =>
  es.forEach((e) => {
    const v = e.target.__view;
    if (!v) return;
    const r = e.contentRect;
    const k = Math.min(DPR, MAX_PX / Math.max(1, r.width, r.height));
    v.w = v.canvas.width = Math.max(1, Math.round(r.width * k));
    v.h = v.canvas.height = Math.max(1, Math.round(r.height * k));
    v.dirty = true;
  }),
);

window.AcquafyViewer = {
  /** Baixa e prepara modelos (e telas) antes de aparecerem, para a troca ser imediata. */
  preload(urls = [], screens = []) {
    urls.forEach((u) => model(u).catch(() => {}));
    screens.forEach((u) => u && texture(u));
  },
  /** Liga um <canvas> a um modelo. opts: { url, screen, label, colour, drag, az, el, fill, fit, align, active, onReady, onError }. */
  add(canvas, opts) {
    const v = {
      canvas,
      ctx: canvas.getContext("2d"),
      url: opts.url,
      screen: opts.screen ?? null,
      co2: opts.co2,
      label: opts.label ?? null,
      colour: opts.colour ?? null,
      az: opts.az ?? 26,
      el: opts.el ?? 10,
      fill: opts.fill ?? 0.94,
      fit: opts.fit ?? "box",
      align: opts.align ?? "center",
      active: opts.active ?? true,
      phase: Math.random() * 6.28,
      turn: 0,
      target: 0,
      spin: 0,
      amp: 1,
      user: false,
      dragOn: !!opts.drag,
      zoom: 1, // zoom atual (suavizado) e o pedido
      zoomT: 1,
      panX: 0, // deslocamento da visão com zoom, em unidades do quadro (−1…1)
      panY: 0,
      onReady: opts.onReady,
      onError: opts.onError,
      visible: false,
      dirty: true,
    };
    canvas.__view = v;
    views.add(v);
    io.observe(canvas);
    ro.observe(canvas);
    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      v.target = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    };
    const leave = () => (v.target = 0);
    const host = canvas.parentElement;
    // drag: girar o produto com o mouse ou o dedo (360°, só na horizontal; a rolagem vertical da página continua)
    let x0 = null, y0 = 0, panMode = false;
    const pts = new Map(); // dedos/ponteiros ativos (2 = pinça: zoom e deslocamento)
    let pinch = null;
    const zoomOn = opts.zoom !== false; // zoom: false → só girar arrastando (sem Ctrl + roda, pinça, duplo clique nem botões)
    const clampZ = (z) => (zoomOn ? Math.max(1, Math.min(3.2, z)) : 1);
    const down = (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      v.user = true;
      v.amp = 0;
      v.target = 0;
      canvas.setPointerCapture?.(e.pointerId);
      if (zoomOn && pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: v.zoomT, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
        x0 = null;
        return;
      }
      x0 = e.clientX;
      y0 = e.clientY;
      panMode = e.shiftKey || e.button === 1 || e.button === 2; // Shift ou botão direito: desloca a visão (com zoom)
      // o balanço do momento vira parte do ângulo: o produto não pula ao segurar
      v.spin += v.lastSway || 0;
      canvas.style.cursor = "grabbing";
    };
    const pan = (dx, dy) => {
      v.panX += (dx * 2) / Math.max(v.w, 1);
      v.panY -= (dy * 2) / Math.max(v.h, 1);
      v.dirty = true;
    };
    const drag = (e) => {
      const p = pts.get(e.pointerId);
      if (p) { p.x = e.clientX; p.y = e.clientY; }
      if (pinch && pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        v.zoomT = clampZ(pinch.z * (d / pinch.d));
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (v.zoomT > 1.02) pan(mx - pinch.mx, my - pinch.my);
        pinch.mx = mx;
        pinch.my = my;
        v.dirty = true;
        return;
      }
      if (x0 === null) return;
      // soltou o botão fora do quadro (ou o navegador perdeu o "soltar"): sai do modo "segurando", senão o balanço fica parado
      if (e.buttons === 0) return up(e);
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (panMode && v.zoomT > 1.02) pan(dx, dy);
      else {
        v.spin -= dx * 0.45; // arrastar para a direita gira a frente do produto para a direita
        if (v.zoomT > 1.02) pan(0, dy); // com zoom, o movimento vertical desloca a visão (o giro é só horizontal)
      }
      x0 = e.clientX;
      y0 = e.clientY;
      v.dirty = true;
    };
    const up = (e) => {
      if (e && e.pointerId !== undefined) pts.delete(e.pointerId);
      else pts.clear();
      pinch = null;
      if (pts.size === 1) {
        // sobrou um dedo: volta a girar a partir dele
        const [r] = [...pts.values()];
        x0 = r.x;
        y0 = r.y;
        return;
      }
      x0 = null;
      v.user = false;
      canvas.style.cursor = "grab";
    };
    // Ctrl + roda (e o gesto de pinça do trackpad, que chega assim) dá zoom sem tirar a rolagem normal da página; duplo clique volta ao início
    const wheel = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      v.zoomT = clampZ(v.zoomT * Math.exp(-e.deltaY * 0.01));
      v.dirty = true;
    };
    const reset = () => {
      v.zoomT = 1;
      v.panX = v.panY = 0;
      v.dirty = true;
    };
    const noMenu = (e) => e.preventDefault();
    if (opts.drag) {
      canvas.style.cursor = "grab";
      canvas.style.touchAction = "pan-y";
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointermove", drag);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
      canvas.addEventListener("lostpointercapture", up);
      if (zoomOn) {
        canvas.addEventListener("wheel", wheel, { passive: false });
        canvas.addEventListener("dblclick", reset);
      }
      canvas.addEventListener("contextmenu", noMenu);
      addEventListener("blur", up);
    } else {
      host?.addEventListener("pointermove", move);
      host?.addEventListener("pointerleave", leave);
    }
    return {
      /** Troca o produto no mesmo quadro: o atual continua na tela até o novo (modelo + nome) estar pronto. */
      async set(o) {
        const tok = (v.tok = (v.tok || 0) + 1);
        if (o.screen) texture(o.screen);
        const m = await model(o.url);
        const lm = await labelMesh(m, o.label ?? null).catch(() => null);
        if (tok !== v.tok) return;
        v.url = o.url;
        v.screen = o.screen ?? null;
        v.label = o.label ?? null;
        v.labelMesh = lm;
        v.colour = o.colour ?? null;
        v.co2 = o.co2;
        const first = !v.model;
        v.model = m;
        v.dirty = true;
        if (first) v.onReady?.();
      },
      /** Cor do corpo (hex) sem trocar o produto. */
      setColour(c) {
        v.colour = c || null;
        v.dirty = true;
      },
      setActive(on) {
        v.active = on;
        v.dirty = true;
      },
      /** Zoom por fator (botões + e −); com zoom 1 o produto volta ao enquadramento original. */
      zoomBy(f) {
        v.zoomT = clampZ(v.zoomT * f);
        if (v.zoomT <= 1.001) v.panX = v.panY = 0;
        v.dirty = true;
      },
      zoomReset: reset,
      zoomLevel: () => v.zoomT,
      remove() {
        views.delete(v);
        io.unobserve(canvas);
        ro.unobserve(canvas);
        host?.removeEventListener("pointermove", move);
        host?.removeEventListener("pointerleave", leave);
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointermove", drag);
        canvas.removeEventListener("pointerup", up);
        canvas.removeEventListener("pointercancel", up);
        canvas.removeEventListener("lostpointercapture", up);
        canvas.removeEventListener("wheel", wheel);
        canvas.removeEventListener("dblclick", reset);
        canvas.removeEventListener("contextmenu", noMenu);
        removeEventListener("blur", up);
      },
    };
  },
};

try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3; // brancos e cores como nas fotos (antes 1,05: cinza e apagado)
  renderer.setClearColor(0x000000, 0);
  renderer.setScissorTest(true);
  renderer.setSize(512, 512, false);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(22, 1, 0.02, 60);
  studio();
  requestAnimationFrame(frame);
  dispatchEvent(new Event("acquafy-viewer-ready"));
} catch (err) {
  console.warn("[viewer] sem WebGL", err);
  window.AcquafyViewer = null;
  dispatchEvent(new Event("acquafy-viewer-ready"));
}
