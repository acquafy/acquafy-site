// Fundo de água interativa para blocos do site (o mesmo efeito de public/demo/engine.js, sem o produto):
// superfície clara com ondulação lenta; o ponteiro solta gotas onde cruza a água e a marca se espalha macia.
// Uso: window.AcquafyWater.mount(canvas) → função que desmonta. Pausa fora da tela e com a aba escondida;
// com prefers-reduced-motion mostra só a superfície parada (sem gotas nem ondulação).
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";

const SIM = 256;
const WORLD = 6; // lado da água simulada (m): cobre o campo todo da câmera
const BASE = [0.898, 0.925, 0.941], DEEP = [0.824, 0.863, 0.89], FAR = [0.91, 0.933, 0.949]; // sRGB cru, igual ao fundo do site
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

function mount(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    return () => {};
  }
  renderer.setClearColor(0x000000, 0);
  const rt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  let simA = new THREE.WebGLRenderTarget(SIM, SIM, rt), simB = new THREE.WebGLRenderTarget(SIM, SIM, rt);
  const quad = new THREE.PlaneGeometry(2, 2);
  const vs = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const simMat = new THREE.ShaderMaterial({
    uniforms: { uPrev: { value: null }, uTexel: { value: new THREE.Vector2(1 / SIM, 1 / SIM) }, uDrop: { value: new THREE.Vector4(-9, -9, 0, 0.01) }, uDamp: { value: 0.975 } },
    vertexShader: vs,
    fragmentShader: `
      uniform sampler2D uPrev; uniform vec2 uTexel; uniform vec4 uDrop; uniform float uDamp; varying vec2 vUv;
      void main(){
        vec4 c = texture2D(uPrev, vUv);
        float avg = (texture2D(uPrev, vUv + vec2(uTexel.x, 0.0)).r + texture2D(uPrev, vUv - vec2(uTexel.x, 0.0)).r +
                     texture2D(uPrev, vUv + vec2(0.0, uTexel.y)).r + texture2D(uPrev, vUv - vec2(0.0, uTexel.y)).r) * 0.25;
        c.g += (avg - c.r) * 1.2;
        c.g *= uDamp;
        c.r += c.g;
        c.r = mix(c.r, avg, 0.12) * 0.997;
        vec2 d = vUv - uDrop.xy;
        c.r += uDrop.z * exp(-dot(d, d) / (uDrop.w * uDrop.w));
        float edge = smoothstep(0.0, 0.06, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
        c.rg *= mix(0.9, 1.0, edge);
        gl_FragColor = c;
      }`,
  });
  const simScene = new THREE.Scene();
  simScene.add(new THREE.Mesh(quad, simMat));
  const simCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // câmera olhando a água de cima, inclinada (pitch para baixo), a 1,4 m; o raio de cada pixel cruza o plano y = 0
  const PITCH = THREE.MathUtils.degToRad(34), CAMY = 1.4, CAMZ = CAMY / Math.tan(PITCH), TANF = Math.tan(THREE.MathUtils.degToRad(24));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uHeight: { value: simA.texture }, uTexel: { value: new THREE.Vector2(1 / SIM, 1 / SIM) },
      uAspect: { value: 1 }, uTime: { value: 0 }, uMotion: { value: 1 },
      uBase: { value: new THREE.Vector3(...BASE) }, uDeep: { value: new THREE.Vector3(...DEEP) }, uFar: { value: new THREE.Vector3(...FAR) },
    },
    vertexShader: vs,
    fragmentShader: `
      uniform sampler2D uHeight; uniform vec2 uTexel; uniform float uAspect, uTime, uMotion;
      uniform vec3 uBase, uDeep, uFar; varying vec2 vUv;
      const float PITCH = ${PITCH.toFixed(5)}, CAMY = ${CAMY.toFixed(3)}, CAMZ = ${CAMZ.toFixed(5)}, TANF = ${TANF.toFixed(5)}, WORLD = ${WORLD.toFixed(1)};
      vec2 swell(vec2 p){
        vec2 g = vec2(0.0);
        vec2 d1 = normalize(vec2(1.0, 0.35)), d2 = normalize(vec2(-0.45, 1.0)), d3 = normalize(vec2(0.8, -0.6)), d4 = normalize(vec2(-1.0, -0.2));
        g += d1 * cos(dot(p, d1) * 3.1 + uTime * 0.35) * 0.035;
        g += d2 * cos(dot(p, d2) * 4.3 - uTime * 0.28) * 0.028;
        g += d3 * cos(dot(p, d3) * 6.7 + uTime * 0.45) * 0.016;
        g += d4 * cos(dot(p, d4) * 9.1 - uTime * 0.52) * 0.009;
        return g * uMotion;
      }
      void main(){
        vec2 nd = vUv * 2.0 - 1.0;
        vec3 dir = normalize(vec3(nd.x * uAspect * TANF, nd.y * TANF, -1.0));
        float c = cos(PITCH), s = sin(PITCH); // gira o raio para baixo em torno de x
        dir = vec3(dir.x, dir.y * c + dir.z * s, -dir.y * s + dir.z * c);
        vec3 origin = vec3(0.0, CAMY, CAMZ);
        float t = dir.y < -0.015 ? -origin.y / dir.y : 1e4;
        vec3 w = origin + dir * min(t, 60.0);
        vec2 suv = w.xz / WORLD + 0.5;
        float inside = smoothstep(0.0, 0.1, min(min(suv.x, 1.0 - suv.x), min(suv.y, 1.0 - suv.y)));
        float hL = texture2D(uHeight, suv - vec2(uTexel.x, 0.0)).r, hR = texture2D(uHeight, suv + vec2(uTexel.x, 0.0)).r;
        float hD = texture2D(uHeight, suv - vec2(0.0, uTexel.y)).r, hU = texture2D(uHeight, suv + vec2(0.0, uTexel.y)).r;
        vec2 trail = vec2(hL - hR, hD - hU) * 24.0 * inside;
        vec3 n = normalize(vec3(swell(w.xz) + trail, 1.0).xzy);
        vec3 V = normalize(origin - w);
        float lit = dot(n.xz, normalize(vec2(-0.35, -0.9)));
        vec3 col = uBase + (uBase - uDeep) * lit * 1.3;
        float tr = length(trail);
        float tw = smoothstep(0.02, 0.3, tr);
        col = mix(col, vec3(0.97, 0.98, 0.99), tw * 0.55);
        col -= (uBase - uDeep) * smoothstep(0.15, 0.5, tr) * 0.5;
        vec3 L = normalize(vec3(0.3, 1.0, 0.5));
        float spec = pow(max(dot(n, normalize(L + V)), 0.0), 60.0);
        col += vec3(0.98, 0.99, 1.0) * spec * 0.18;
        float far = smoothstep(2.5, 9.0, length(w.xz - origin.xz));
        col = mix(col, uFar, far);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(quad, mat));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const drops = [];
  let lastDrop = null, aspect = 1, onScreen = false, raf = 0, last = 0, motion = !reduce.matches;
  const ro = new THREE.Vector3(0, CAMY, CAMZ);

  // pixel (nd) → ponto da água (mesma conta do shader)
  function hitWater(ndx, ndy) {
    let dx = ndx * aspect * TANF, dy = ndy * TANF, dz = -1;
    const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    const c = Math.cos(PITCH), s = Math.sin(PITCH);
    const ry = dy * c + dz * s, rz = -dy * s + dz * c;
    if (ry > -0.03) return null;
    const t = -ro.y / ry;
    return { x: ro.x + dx * t, z: ro.z + rz * t };
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5) * 0.6; // a água é macia: meia resolução basta
    const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    renderer.setSize(w, h, false);
    aspect = w / h;
    mat.uniforms.uAspect.value = aspect;
    draw(performance.now());
  }

  function onMove(e) {
    if (!motion || !onScreen) return;
    const r = canvas.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { lastDrop = null; return; }
    const p = hitWater(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    if (!p) return;
    const u = p.x / WORLD + 0.5, v = p.z / WORLD + 0.5;
    if (u < 0.02 || u > 0.98 || v < 0.02 || v > 0.98) return;
    const from = lastDrop ?? { u, v };
    const dist = Math.hypot(u - from.u, v - from.v);
    // a água está longe da câmera (o campo todo cobre ~6 m): as gotas são maiores que no engine para o rastro continuar visível
    const n = dist > 0.2 ? 1 : Math.max(1, Math.ceil(dist / 0.006));
    const sz = Math.min(0.09, 0.03 + dist * 2);
    for (let i = 1; i <= n; i++) drops.push({ u: from.u + (u - from.u) * (i / n), v: from.v + (v - from.v) * (i / n), s: sz / Math.sqrt(n) });
    lastDrop = { u, v };
    if (drops.length > 48) drops.splice(0, drops.length - 48);
  }

  function step() {
    const steps = Math.max(2, Math.min(12, drops.length));
    for (let i = 0; i < steps; i++) {
      const d = drops.shift();
      simMat.uniforms.uDrop.value.set(d ? d.u : -9, d ? d.v : -9, d ? d.s : 0, 0.03);
      simMat.uniforms.uPrev.value = simA.texture;
      renderer.setRenderTarget(simB);
      renderer.render(simScene, simCam);
      [simA, simB] = [simB, simA];
    }
    renderer.setRenderTarget(null);
    mat.uniforms.uHeight.value = simA.texture;
  }

  function draw(now) {
    mat.uniforms.uTime.value = motion ? now / 1000 : 0;
    mat.uniforms.uMotion.value = motion ? 1 : 0;
    renderer.setRenderTarget(null);
    renderer.render(scene, cam);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (document.hidden || !onScreen) return;
    if (now - last < 33) return; // ~30 quadros por segundo bastam
    last = now;
    if (motion) step();
    draw(now);
  }

  const io = new IntersectionObserver(([en]) => {
    onScreen = en.isIntersecting;
    if (onScreen && !raf && motion) raf = requestAnimationFrame(loop);
  }, { threshold: 0 });
  io.observe(canvas);
  const rm = () => {
    motion = !reduce.matches;
    if (!motion) { drops.length = 0; if (raf) cancelAnimationFrame(raf); raf = 0; draw(0); } else if (onScreen && !raf) raf = requestAnimationFrame(loop);
  };
  reduce.addEventListener("change", rm);
  const ob = new ResizeObserver(resize);
  ob.observe(canvas);
  addEventListener("pointermove", onMove, { passive: true });
  resize();
  if (motion) raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf); raf = 0;
    io.disconnect(); ob.disconnect();
    reduce.removeEventListener("change", rm);
    removeEventListener("pointermove", onMove);
    simA.dispose(); simB.dispose(); simMat.dispose(); mat.dispose(); quad.dispose();
    renderer.dispose();
  };
}

window.AcquafyWater = { mount };
dispatchEvent(new Event("acquafy-water-ready"));
