// Tablet e celular em 3D com modelos reais (GLB em /site/devices: iPad Pro 13" M4 e iPhone 17 Pro Max, do
// Sketchfab com licença Free Standard: uso comercial, sem crédito), com as telas do sistema Acquafy no lugar das telas originais. three.js do CDN (o mesmo do /demo).
// A cena cobre a foto do banner inteira (coordenadas = frações da foto), mas o canvas desenha só o recorte `view`
// (setViewOffset): os aparelhos ficam presos aos anéis da foto em qualquer tela.
// Arrastar sobre um aparelho gira ele; ao soltar, volta com um balanço leve. Fora disso não desenha nada.
// window.AcquafyDevices.mount(el, opts) devolve a função de desmontar.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js/+esm";

const loader = new GLTFLoader();
const cache = new Map();
const load = (url) => {
  if (!cache.has(url)) cache.set(url, loader.loadAsync(url));
  return cache.get(url);
};
const texCache = new Map();
const loadTex = (url) => {
  if (!texCache.has(url)) texCache.set(url, new THREE.TextureLoader().loadAsync(url));
  return texCache.get(url);
};

// eixos principais de um conjunto de pontos (o menor = normal do plano da tela)
function axes(pts) {
  const c = new THREE.Vector3();
  pts.forEach((p) => c.add(p));
  c.divideScalar(pts.length);
  const m = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const p of pts) {
    const d = [p.x - c.x, p.y - c.y, p.z - c.z];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j] += d[i] * d[j];
  }
  const mul = (v) => new THREE.Vector3(m[0] * v.x + m[1] * v.y + m[2] * v.z, m[3] * v.x + m[4] * v.y + m[5] * v.z, m[6] * v.x + m[7] * v.y + m[8] * v.z);
  let a = new THREE.Vector3(1, 0.3, 0.2).normalize();
  for (let k = 0; k < 60; k++) a = mul(a).normalize();
  let b = new THREE.Vector3(0.2, 1, 0.3);
  for (let k = 0; k < 60; k++) {
    b = mul(b);
    b.sub(a.clone().multiplyScalar(b.dot(a))).normalize();
  }
  return { c, n: new THREE.Vector3().crossVectors(a, b).normalize() };
}

// monta um aparelho: geometria toda no espaço do mundo, girada para a tela olhar para +Z com o "alto" em +Y,
// tela trocada pela imagem do sistema (ocupando a tela inteira, recorte tipo "cover"), base em y = 0, altura 1
async function device(it, renderer) {
  const { model: url, screenMat, screen: screenUrl, inset = 0, up: upAxis = [0, 1, 0], lift = 0 } = it;
  const [gltf, tex] = await Promise.all([load(url), loadTex(screenUrl)]);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const src = gltf.scene.clone(true);
  src.updateMatrixWorld(true);
  const meshes = [];
  src.traverse((o) => o.isMesh && meshes.push(o));
  const screen = meshes.find((o) => o.material.name === screenMat);
  // pontos da tela no mundo
  const sp = [];
  const pos = screen.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) sp.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(screen.matrixWorld));
  const { c, n } = axes(sp);
  // a tela fica na frente: a normal aponta para fora do aparelho
  const all = new THREE.Box3().setFromObject(src);
  if (n.dot(c.clone().sub(all.getCenter(new THREE.Vector3()))) < 0) n.negate();
  // "alto" da tela = o eixo `up` do modelo original (padrão +Y) projetado no plano da tela: câmera/ilha em cima
  const u0 = new THREE.Vector3(...upAxis);
  const up = u0.sub(n.clone().multiplyScalar(n.dot(u0))).normalize();
  const right = new THREE.Vector3().crossVectors(up, n).normalize();
  const basis = new THREE.Matrix4().makeBasis(right, up, n).invert();

  const g = new THREE.Group();
  for (const o of meshes) {
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld).applyMatrix4(basis);
    const mesh = new THREE.Mesh(geo, o.material);
    if (o === screen) mesh.userData.screen = true;
    g.add(mesh);
  }
  const box = new THREE.Box3().setFromObject(g);
  const s = 1 / (box.max.y - box.min.y);
  const ctr = box.getCenter(new THREE.Vector3());
  for (const m of g.children) {
    m.geometry.translate(-ctr.x, -box.min.y, -ctr.z).scale(s, s, s);
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
  }
  // tela: UV refeitos pelo retângulo da tela (0 a 1). A imagem do sistema entra INTEIRA (contain), com uma margem
  // `inset` (fração do lado menor) para nada ficar sob a borda; a sobra repete a linha/coluna da borda da própria
  // imagem (fundo do sistema), sem cortar nem distorcer.
  const scr = g.children.find((m) => m.userData.screen);
  const sb = scr.geometry.boundingBox;
  const sw = sb.max.x - sb.min.x, sh = sb.max.y - sb.min.y;
  const p = scr.geometry.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) - sb.min.x) / sw;
    uv[i * 2 + 1] = (p.getY(i) - sb.min.y) / sh;
  }
  scr.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const img = tex.image, iw = img.width, ih = img.height;
  const CW = 3072, CH = Math.round((CW * sh) / sw);
  const cv = document.createElement("canvas");
  cv.width = CW;
  cv.height = CH;
  const cx = cv.getContext("2d");
  const pad = Math.round(Math.min(CW, CH) * inset);
  const k = Math.min((CW - 2 * pad) / iw, (CH - 2 * pad) / ih);
  const dw = Math.round(iw * k), dh = Math.round(ih * k);
  const dx = Math.round((CW - dw) / 2), dy = Math.round((CH - dh) / 2);
  cx.imageSmoothingQuality = "high";
  cx.drawImage(img, dx, dy, dw, dh);
  const e = 2; // px da borda da imagem usados para completar
  if (dy > 0) {
    cx.drawImage(img, 0, 0, iw, e, dx, 0, dw, dy);
    cx.drawImage(img, 0, ih - e, iw, e, dx, dy + dh, dw, CH - dy - dh);
  }
  if (dx > 0) {
    cx.drawImage(img, 0, 0, e, ih, 0, dy, dx, dh);
    cx.drawImage(img, iw - e, 0, e, ih, dx + dw, dy, CW - dx - dw, dh);
    cx.drawImage(img, 0, 0, e, e, 0, 0, dx, dy);
    cx.drawImage(img, iw - e, 0, e, e, dx + dw, 0, CW - dx - dw, dy);
    cx.drawImage(img, 0, ih - e, e, e, 0, dy + dh, dx, CH - dy - dh);
    cx.drawImage(img, iw - e, ih - e, e, e, dx + dw, dy + dh, CW - dx - dw, CH - dy - dh);
  }
  const ct = new THREE.CanvasTexture(cv);
  ct.colorSpace = THREE.SRGBColorSpace;
  ct.anisotropy = renderer.capabilities.getMaxAnisotropy();
  ct.minFilter = THREE.LinearMipmapLinearFilter;
  ct.magFilter = THREE.LinearFilter;
  ct.generateMipmaps = true;
  scr.material = new THREE.MeshBasicMaterial({ map: ct, toneMapped: false });
  scr.position.z += lift; // à frente do vidro escuro do modelo
  return g;
}

// sombra de contato suave (mancha radial) sob cada aparelho
function blob() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(30,40,90,0.45)");
  gr.addColorStop(1, "rgba(30,40,90,0)");
  x.fillStyle = gr;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
}

// anéis de luz no chão, sob o conjunto (fazem parte da cena 3D: acompanham os aparelhos em qualquer tela)
function rings() {
  const S = 2048, c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d"), m = S / 2;
  const glow = x.createRadialGradient(m, m, 0, m, m, m * 0.7);
  glow.addColorStop(0, "rgba(120,145,255,0.75)");
  glow.addColorStop(0.45, "rgba(140,160,255,0.45)");
  glow.addColorStop(1, "rgba(170,190,255,0)");
  x.fillStyle = glow;
  x.fillRect(0, 0, S, S);
  for (const [r, a, w] of [[0.26, 1, 6], [0.31, 0.85, 4], [0.4, 0.85, 5], [0.52, 0.75, 4], [0.66, 0.6, 4], [0.82, 0.4, 3], [0.95, 0.18, 2]]) {
    x.lineWidth = w * 6;
    x.strokeStyle = `rgba(110,135,255,${a * 0.4})`;
    x.beginPath(); x.arc(m, m, r * m, 0, Math.PI * 2); x.stroke();
    x.lineWidth = w;
    x.strokeStyle = `rgba(255,255,255,${a})`;
    x.beginPath(); x.arc(m, m, r * m, 0, Math.PI * 2); x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  mesh.renderOrder = -1;
  return mesh;
}

function mount(el, opts) {
  // fit: true = a câmera enquadra o conjunto inteiro dentro da caixa `el` (qualquer proporção, nada cortado);
  // sem fit = cena presa à foto (ratio/view)
  const { ratio = 1, view, items, fit: fitBox = false, pad = 0.02, floor } = opts; // floor: anéis no chão { x, y, z, r, tilt } nas unidades dos itens
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  // supersampling: desenha em 2x a 3x a resolução da tela (é um quadro só, parado), para a interface do sistema nas
  // telas sair nítida; limitado a ~4600 px de largura no canvas
  const dpr = window.devicePixelRatio || 1;
  const ssr = (w) => Math.max(1, Math.min(Math.max(2, dpr * 1.5), 3, 4600 / Math.max(1, w)));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;pointer-events:none";
  // o texto e os botões do banner ficam por cima: os eventos são ouvidos no banner inteiro e só valem sobre um aparelho
  const tgt = el.closest("section") ?? el;
  tgt.style.touchAction = "pan-y"; // arraste lateral gira o aparelho; o vertical continua rolando a página
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-2, 3, 4);
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.25));

  // a foto ocupa x de -ratio/2 a ratio/2 e y de -0,5 a 0,5 no plano z = 0
  const fov = 18;
  const dist = 0.5 / Math.tan(((fov / 2) * Math.PI) / 180);
  const camera = new THREE.PerspectiveCamera(fov, ratio, 0.01, 20);
  camera.position.set(0, 0, dist);
  const at = (u, v) => new THREE.Vector3((u - 0.5) * ratio, 0.5 - v, 0);
  const box = new THREE.Box3();
  const ctr = new THREE.Vector3();

  const rigs = [];
  let dead = false;
  const draw = () => !dead && renderer.render(scene, camera);

  Promise.all(items.map((it) => device(it, renderer))).then((gs) => {
    if (dead) return;
    gs.forEach((g, i) => {
      const it = items[i];
      const rig = new THREE.Group(); // posição e giro do aparelho; `g` gira com o arraste
      rig.position.copy(at(it.x, it.y));
      rig.position.z = it.z ?? 0;
      rig.scale.setScalar(it.h);
      rig.rotation.set(it.rx ?? 0, 0, 0);
      g.rotation.y = it.ry ?? 0;
      const b = blob();
      b.rotation.x = -Math.PI / 2;
      b.scale.set(it.shadow ?? 1.1, (it.shadow ?? 1.1) * 0.35, 1);
      b.position.y = 0.002;
      rig.add(b, g);
      scene.add(rig);
      rigs.push({ rig, g, rest: it.ry ?? 0, vel: 0, angle: it.ry ?? 0 });
    });
    let fl = null;
    if (floor) {
      fl = rings();
      fl.position.copy(at(floor.x, floor.y));
      fl.position.z = floor.z ?? 0;
      fl.scale.setScalar(floor.r);
      fl.rotation.x = -(Math.PI / 2 - (floor.tilt ?? 0.24));
      scene.add(fl);
    }
    // caixa do conjunto em repouso (aparelhos + largura/altura dos anéis; a profundidade é a dos aparelhos)
    scene.updateMatrixWorld(true);
    box.makeEmpty();
    for (const d of rigs) box.expandByObject(d.rig);
    if (fl) {
      const zr = [box.min.z, box.max.z];
      box.expandByObject(fl);
      [box.min.z, box.max.z] = zr;
    }
    box.getCenter(ctr);
    fit();
    el.dispatchEvent(new Event("devices-ready"));
  });

  const fit = () => {
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(ssr(width));
    renderer.setSize(width, height, false);
    if (fitBox) {
      // distância em que o conjunto cabe inteiro (largura e altura) na caixa, com margem `pad` em volta
      camera.aspect = width / height;
      camera.clearViewOffset();
      if (!box.isEmpty()) {
        const t = Math.tan(((fov / 2) * Math.PI) / 180);
        const sz = box.getSize(new THREE.Vector3());
        const half = Math.max(sz.y / 2, sz.x / 2 / camera.aspect) * (1 + pad * 2);
        camera.position.set(ctr.x, ctr.y, box.max.z + half / t);
        camera.lookAt(ctr);
      }
    } else {
      // frame virtual = foto inteira; o canvas mostra só o recorte `view` (frações da foto)
      const fullW = width / view.w, fullH = height / view.h;
      camera.aspect = fullW / fullH;
      camera.setViewOffset(fullW, fullH, view.x * fullW, view.y * fullH, width, height);
    }
    camera.updateProjectionMatrix();
    draw();
  };

  // arrastar gira o aparelho tocado; soltar volta com balanço (mola amortecida)
  const ray = new THREE.Raycaster();
  let drag = null, raf = 0;
  const pick = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    // o mais próximo da câmera (o iPhone fica à frente do iPad)
    let best = null, dist = Infinity;
    for (const d of rigs) {
      const hit = ray.intersectObject(d.g, true)[0];
      if (hit && hit.distance < dist) (best = d), (dist = hit.distance);
    }
    return best;
  };
  const loop = () => {
    let moving = false;
    for (const d of rigs) {
      if (drag && drag.d === d) continue;
      const k = 0.06, damp = 0.86;
      d.vel = (d.vel + (d.rest - d.angle) * k) * damp;
      d.angle += d.vel;
      if (Math.abs(d.vel) > 0.0004 || Math.abs(d.rest - d.angle) > 0.0004) moving = true;
      else d.angle = d.rest;
      d.g.rotation.y = d.angle;
    }
    draw();
    raf = moving || drag ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const down = (e) => {
    if (e.target.closest?.("a, button")) return;
    const d = pick(e);
    if (!d) return;
    drag = { d, x: e.clientX, a: d.angle, last: e.clientX };
    tgt.setPointerCapture(e.pointerId);
    tgt.style.cursor = "grabbing";
    kick();
  };
  const move = (e) => {
    if (!drag) {
      tgt.style.cursor = rigs.length && !e.target.closest?.("a, button") && pick(e) ? "grab" : "";
      return;
    }
    const w = renderer.domElement.getBoundingClientRect().width || 1;
    drag.d.angle = drag.a + ((e.clientX - drag.x) / w) * Math.PI * 1.6;
    drag.d.vel = ((e.clientX - drag.last) / w) * 2;
    drag.last = e.clientX;
    drag.d.g.rotation.y = drag.d.angle;
  };
  const up = () => {
    if (!drag) return;
    drag = null;
    tgt.style.cursor = "";
    kick();
  };
  tgt.addEventListener("pointerdown", down);
  tgt.addEventListener("pointermove", move);
  tgt.addEventListener("pointerup", up);
  tgt.addEventListener("pointercancel", up);

  const ro = new ResizeObserver(fit);
  ro.observe(el);
  fit();
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    tgt.removeEventListener("pointerdown", down);
    tgt.removeEventListener("pointermove", move);
    tgt.removeEventListener("pointerup", up);
    tgt.removeEventListener("pointercancel", up);
    tgt.style.cursor = "";
    renderer.dispose();
    pm.dispose();
    renderer.domElement.remove();
  };
}

// pré-carga: os modelos e as telas começam a baixar assim que o script chega
window.AcquafyDevices = { mount, preload: (urls) => urls.forEach((u) => (u.endsWith(".glb") ? load(u) : loadTex(u))) };
window.dispatchEvent(new Event("acquafy-devices-ready"));
