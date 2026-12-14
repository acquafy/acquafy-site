// Cubos de ícone em 3D (WebGL, three.js do CDN, o mesmo do motor de /demo): cubos de cantos arredondados, laca
// brilhante com degradê, ícone branco na frente. Flutuam devagar; passar o mouse (ou tocar) num cubo faz ele dar
// um giro. Só anima quando está na tela; com "reduzir movimento" fica parado.
// A página chama window.AcquafyCubes.mount(el, cubes) e recebe uma função para desmontar.
// cubes: [{ from: "#hex", to: "#hex", icon: "<svg body 24×24>" }]
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
import { RoundedBoxGeometry } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js/+esm";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js/+esm";

// degradê vertical (cada face do cubo tem UV de 0 a 1, então todas as faces levam o mesmo degradê)
function gradient(from, to) {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const g = c.getContext("2d");
  const l = g.createLinearGradient(0, 0, 0, 256);
  l.addColorStop(0, from);
  l.addColorStop(1, to);
  g.fillStyle = l;
  g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ícone do banco (corpo SVG 24×24) em branco, numa textura transparente
function iconTexture(body, done) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 24 24" color="#fff" style="color:#fff">${body
    .replace(/currentColor/g, "#ffffff")
    .replace(/stroke-width="[^"]*"/g, 'stroke-width="1.7"')}</svg>`;
  const img = new Image();
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  img.onload = () => {
    const g = c.getContext("2d");
    g.shadowColor = "rgba(0,0,0,.18)";
    g.shadowBlur = 18;
    g.shadowOffsetY = 6;
    g.drawImage(img, 0, 0, 512, 512);
    t.needsUpdate = true;
    done();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return t;
}

function mount(el, cubes) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y";
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.02).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-2, 4, 5);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
  camera.position.set(0, 1.1, 9);
  camera.lookAt(0, 0, 0);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dirty = true;
  const geo = new RoundedBoxGeometry(1, 1, 1, 6, 0.2);
  const face = new THREE.PlaneGeometry(0.56, 0.56);
  const items = cubes.map((c, i) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({ map: gradient(c.from, c.to), roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.3 }),
    );
    const icon = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: iconTexture(c.icon, () => (dirty = true)), transparent: true, toneMapped: false }));
    icon.position.z = 0.501;
    g.add(body, icon);
    // em fila, levemente escalonados (o do meio um pouco à frente), virados para a câmera com um leve ângulo
    const n = cubes.length;
    g.position.set((i - (n - 1) / 2) * 1.45, (i % 2 ? 0.18 : -0.12), i === Math.floor(n / 2) ? 0.25 : 0);
    g.userData = { base: g.position.y, phase: i * 1.7, ry: -0.32 + i * 0.12, rx: 0.12, spin: 0 };
    g.rotation.set(g.userData.rx, g.userData.ry, 0);
    scene.add(g);
    return g;
  });

  // passar o mouse / tocar: o cubo dá um giro inteiro
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const hit = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const h = ray.intersectObjects(items, true)[0];
    if (!h) return (renderer.domElement.style.cursor = "");
    renderer.domElement.style.cursor = "pointer";
    let g = h.object;
    while (g.parent && !items.includes(g)) g = g.parent;
    if (g.userData.spin <= 0) g.userData.spin = 1;
  };
  renderer.domElement.addEventListener("pointermove", hit);
  renderer.domElement.addEventListener("pointerdown", hit);

  const fit = () => {
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // a fila inteira cabe na largura
    const need = 4.6 / camera.aspect;
    camera.fov = (2 * Math.atan(Math.max(1.9, need) / 2 / 9) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  const ro = new ResizeObserver(fit);
  ro.observe(el);
  fit();

  let on = true, raf = 0, last = performance.now();
  const io = new IntersectionObserver(([e]) => (on = e.isIntersecting));
  io.observe(el);
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!on) return;
    let moving = false;
    for (const g of items) {
      const u = g.userData;
      if (!still) {
        g.position.y = u.base + Math.sin(now / 1000 * 1.1 + u.phase) * 0.09;
        g.rotation.x = u.rx + Math.sin(now / 1000 * 0.8 + u.phase) * 0.05;
        moving = true;
      }
      if (u.spin > 0) {
        u.spin = Math.max(0, u.spin - dt / 0.9);
        const k = 1 - u.spin;
        const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        g.rotation.y = u.ry + ease * Math.PI * 2;
        moving = true;
      } else g.rotation.y = u.ry + (still ? 0 : Math.sin(now / 1000 * 0.6 + u.phase) * 0.08);
    }
    if (moving || dirty) {
      renderer.render(scene, camera);
      dirty = false;
    }
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    renderer.dispose();
    pm.dispose();
    renderer.domElement.remove();
  };
}

window.AcquafyCubes = { mount };
window.dispatchEvent(new Event("acquafy-cubes-ready"));
