// Filtros em 3D da home (tela 09): o filtro vem do modelo do Neo UP (material "Filtro_Branco", os 4 filtros
// juntos; aqui se separa um), com a estampa real de cada estágio (ACQ - MATERIAIS DE SUPORTE\ESTAMPA FILTROS)
// enrolada no corpo. A câmera enquadra da estampa ao topo do filtro.
// Ao trocar de estágio, o(s) filtro(s) novo(s) sobem de baixo para cima girando na horizontal até parar de frente;
// quando o bloco tem dois filtros lado a lado (UFF e ROF), os dois ficam centralizados.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm";
import { DRACOLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/DRACOLoader.js/+esm";

const MODEL = "/demo/models/neo-up.glb";
const DRACO = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/";
const OUT = Math.min(3, devicePixelRatio || 1); // canvas = pixels reais da tela (sem reescala do navegador)
const SS = OUT > 1.5 ? 2 : 3; // supersampling: o 3D sai em OUT×SS e é reduzido com suavização alta (estampa nítida, sem serrilhado)
// estampa no corpo do filtro: faixa vertical (fração da altura, de baixo para cima) e proporção real 686×1713
const LABEL_V = [0.27, 0.8]; // posição da foto de referência do filtro (logo a ~22% do topo, ícones a ~28% da base)
const LABEL_ASPECT = 686 / 1713;
const LABEL_W = 0.86; // a estampa no filtro real é um pouco mais estreita que a arte
const FRAME = [0.22, 1.16]; // faixa enquadrada (filtro = 0 a 1): da base da estampa ao topo, com folga em cima
const GAP = 0.26; // distância entre dois filtros no mesmo bloco
// animação (s, s, voltas, ângulo final em rad, s)
const DELAY = 0.22, DUR = 1.25, TURNS = 1, REST = -0.1, PAN = 0.6;

let shared;
function setup() {
  if (shared) return shared;
  shared = (async () => {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping; // sem tone mapping: branco limpo e preto da estampa sem lavar
    const scene = new THREE.Scene();
    // luz de estúdio suave (sem mapa de ambiente: o reflexo da sala fazia uma faixa escura no lado do filtro)
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(-2.5, 2, 4);
    const fill = new THREE.DirectionalLight(0xffffff, 0.55);
    fill.position.set(3, 1, 3);
    scene.add(key, fill, new THREE.HemisphereLight(0xffffff, 0xdfe6f0, 0.9));

    const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(DRACO));
    const gltf = await loader.loadAsync(MODEL);
    gltf.scene.updateMatrixWorld(true);
    let src;
    gltf.scene.traverse((o) => { if (!src && o.isMesh && [].concat(o.material).some((m) => m.name === "Filtro_Branco")) src = o; });
    if (!src) throw new Error("filtro não encontrado");
    return { renderer, scene, geo: oneFilter(src), maxAniso: renderer.capabilities.getMaxAnisotropy() };
  })();
  return shared;
}

// A malha tem os 4 filtros lado a lado (eixo x): fica só o primeiro, centrado, altura 1, com UV cilíndrico.
function oneFilter(mesh) {
  const g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld).toNonIndexed();
  const p = g.attributes.position, n = g.attributes.normal;
  g.computeBoundingBox();
  const bb = g.boundingBox, w = (bb.max.x - bb.min.x) / 4;
  const pos = [], nor = [];
  for (let t = 0; t < p.count; t += 3) {
    const cx = (p.getX(t) + p.getX(t + 1) + p.getX(t + 2)) / 3;
    if (cx > bb.min.x + w) continue;
    for (let k = t; k < t + 3; k++) {
      pos.push(p.getX(k), p.getY(k), p.getZ(k));
      nor.push(n.getX(k), n.getY(k), n.getZ(k));
    }
  }
  const f = new THREE.BufferGeometry();
  f.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  f.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  f.computeBoundingBox();
  const b = f.boundingBox, c = new THREE.Vector3();
  b.getCenter(c);
  const h = b.max.y - b.min.y;
  f.translate(-c.x, -b.min.y, -c.z);
  f.scale(1 / h, 1 / h, 1 / h);
  // raio do corpo: o raio mais comum entre os vértices do meio (o corpo é um cilindro liso, só tem anéis)
  const q = f.attributes.position;
  const hist = new Map();
  for (let k = 0; k < q.count; k++) {
    const y = q.getY(k);
    if (y < 0.12 || y > 0.95) continue;
    const rr = Math.round(Math.hypot(q.getX(k), q.getZ(k)) * 400) / 400;
    hist.set(rr, (hist.get(rr) || 0) + 1);
  }
  const r = [...hist.entries()].sort((x, y) => y[1] - x[1])[0][0];
  // corpo liso: normais radiais (as do modelo têm uma emenda dura que fazia uma faixa escura no lado do filtro)
  const nn = f.attributes.normal;
  for (let k = 0; k < q.count; k++) {
    const x = q.getX(k), y = q.getY(k), z = q.getZ(k), rr = Math.hypot(x, z);
    if (y > 0.1 && y < 0.97 && Math.abs(rr - r) < 0.006 && Math.abs(nn.getY(k)) < 0.5) nn.setXYZ(k, x / rr, 0, z / rr);
  }
  nn.needsUpdate = true;
  const span = (LABEL_W * LABEL_ASPECT * (LABEL_V[1] - LABEL_V[0])) / r; // ângulo coberto pela estampa
  const uv = [];
  for (let k = 0; k < q.count; k++) {
    const a = Math.atan2(q.getX(k), q.getZ(k)); // 0 = de frente (+z)
    uv.push(a / span + 0.5, (q.getY(k) - LABEL_V[0]) / (LABEL_V[1] - LABEL_V[0]));
  }
  f.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return f;
}

const ease = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const maps = new Map();

window.AcquafyFilters = {
  /** Um canvas 2D que mostra o estágio ativo. Devolve { show(labels, focus, animate), preload(labels), destroy() }. */
  async mount(canvas) {
    const { renderer, scene, geo, maxAniso } = await setup();
    const tl = new THREE.TextureLoader();
    const tex = (u) => {
      if (!maps.has(u)) maps.set(u, tl.loadAsync(u).then((m) => {
        m.colorSpace = THREE.SRGBColorSpace;
        m.anisotropy = maxAniso;
        m.wrapS = m.wrapT = THREE.ClampToEdgeWrapping;
        return m;
      }));
      return maps.get(u);
    };
    const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 20);
    const group = new THREE.Group();
    let items = [], key = "", t0 = 0, camX = 0, panFrom = 0, panTo = 0, panT0 = -1, raf = 0, entering = false;

    const draw = (now) => {
      const w = Math.round(canvas.clientWidth * OUT), h = Math.round(canvas.clientHeight * OUT);
      if (!w || !h) return false;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      let busy = false;
      const s = (now - t0) / 1000;
      items.forEach((it, k) => {
        const t = entering ? (s - k * DELAY) / DUR : 1;
        if (t < 1) busy = true;
        const e = ease(clamp01(t));
        it.mesh.position.y = -0.5 - (1 - e) * 1.2; // sobe de baixo
        it.mesh.rotation.y = REST - (1 - e) * TURNS * Math.PI * 2; // girando na horizontal
        it.mesh.visible = t > 0;
      });
      if (panT0 >= 0) {
        const t = clamp01((now - panT0) / 1000 / PAN);
        camX = panFrom + (panTo - panFrom) * (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        if (t < 1) busy = true; else panT0 = -1;
      }
      cam.aspect = w / h;
      const cy = (FRAME[0] + FRAME[1]) / 2 - 0.5;
      const dist = (FRAME[1] - FRAME[0]) / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      cam.position.set(camX, cy, dist);
      cam.lookAt(camX, cy, 0);
      cam.updateProjectionMatrix();
      renderer.setSize(w * SS, h * SS, false);
      scene.add(group);
      renderer.render(scene, cam);
      scene.remove(group);
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(renderer.domElement, 0, 0, w, h);
      return busy;
    };
    const loop = (now) => { raf = draw(now) ? requestAnimationFrame(loop) : 0; };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(() => draw(performance.now()));
    ro.observe(canvas);

    return {
      preload(labels) { labels.forEach(tex); },
      async show(labels, focus = 0, animate = true) {
        const k = labels.join("|");
        const xs = labels.map((_, i) => (i - (labels.length - 1) / 2) * GAP);
        if (k !== key) {
          key = k;
          const ms = await Promise.all(labels.map(tex));
          if (key !== k) return;
          items.forEach((it) => { group.remove(it.mesh); it.mesh.material.dispose(); });
          items = ms.map((map, i) => {
            const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.6, metalness: 0 }));
            mesh.position.x = xs[i];
            group.add(mesh);
            return { mesh };
          });
          entering = animate;
          t0 = performance.now();
          camX = panTo = 0; // dois filtros no mesmo cartão: os dois centralizados (a câmera não anda)
          panT0 = -1;
        }
        kick();
      },
      destroy() { cancelAnimationFrame(raf); ro.disconnect(); items.forEach((it) => it.mesh.material.dispose()); },
    };
  },
};
dispatchEvent(new Event("acquafy-filters-ready"));
