/**
 * Galeria 3D dos projetos.
 * Os cards ficam distribuídos num anel; o usuário arrasta, rola ou usa as setas
 * para girar, e clica na peça da frente para abrir o projeto.
 */
import * as THREE from 'three';

/* Cor de destaque da marca: vem de --a (assets/css/brand.css, gerado pelo
   build a partir de BRAND.colors em data.pt.js). */
const ACCENT = getComputedStyle(document.documentElement).getPropertyValue('--a').trim() || '#7c5cff';

const VERT = /* glsl */`
uniform float uRadius;     // raio do anel (curva o plano sobre o cilindro)
uniform float uHover;
uniform float uActive;
varying vec2  vUv;
varying float vDepth;
void main(){
  vUv = uv;
  vec3 p = position;
  // curva o card acompanhando o anel
  p.z -= (p.x * p.x) / (2.0 * uRadius);
  // destaque do card em foco / sob o ponteiro
  float lift = uActive * 0.10 + uHover * 0.07;
  p *= 1.0 + lift;
  p.y += uHover * 0.06;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */`
precision highp float;
uniform sampler2D uTex;
uniform vec3  uAccent;
uniform float uHover;
uniform float uActive;
uniform float uFlip;
uniform float uW;
uniform float uH;
uniform float uCorner;
uniform float uNear;
uniform float uFar;
uniform float uReveal;
varying vec2  vUv;
varying float vDepth;

float roundedBox(vec2 uv){
  vec2 hs = vec2(uW, uH) * 0.5;
  vec2 q = abs((uv - 0.5) * vec2(uW, uH)) - hs + uCorner;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCorner;
}

void main(){
  float d = roundedBox(vUv);
  float mask = 1.0 - smoothstep(-0.004, 0.004, d);
  if (mask <= 0.001) discard;

  vec3 tex = texture2D(uTex, vUv).rgb;

  // cards fora de foco ficam mais escuros e dessaturados
  float focus = mix(0.46, 1.0, max(uActive, uHover * 0.75));
  float gray  = dot(tex, vec3(0.299, 0.587, 0.114));
  vec3 col = mix(vec3(gray), tex, mix(0.35, 1.0, focus)) * focus;

  // borda com a cor da marca do cliente
  float edge = smoothstep(-0.028, -0.002, d);
  col = mix(col, uAccent, edge * (0.25 + 0.55 * max(uActive, uHover)));

  // névoa por profundidade
  float fog = 1.0 - smoothstep(uNear, uFar, vDepth);
  float alpha = mask * mix(0.10, 1.0, fog) * uReveal;

  // reflexo no "chão"
  alpha *= mix(1.0, pow(vUv.y, 2.6) * 0.30, uFlip);
  col   *= mix(1.0, 0.75, uFlip);

  gl_FragColor = vec4(col, alpha);
}`;

const CARD_W = 3.0;
const CARD_H = 1.875;

export function createOrbit(canvas, { onChange, onOpen, reduced = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const ring = new THREE.Group();
  ring.position.y = 1.05;
  scene.add(ring);

  const loader = new THREE.TextureLoader();
  /* Mesma armadilha do main.js: abrir um projeto troca a URL por pushState, e a
     partir daí '../assets/…' resolveria a partir de /pt/projetos/<slug>/. A base
     é congelada no carregamento do módulo, antes de qualquer pushState. */
  const ASSET_BASE = new URL('.', location.href).href;
  const assetURL = (p) => new URL(p, ASSET_BASE).href;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(-2, -2);

  let items = [];
  let cards = [];          // { mesh, mirror, mat, matM, index }
  let radius = 9;
  let step = 0;
  let rot = 0;             // rotação alvo acumulada
  let rotCurrent = 0;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let moved = 0;
  let current = 0;
  let hoverIdx = -1;
  let idle = 0;
  let raf = 0;
  let running = true;
  const clock = new THREE.Clock();

  /* ------------------------------------------------------------- montagem */
  function clear() {
    cards.forEach(c => {
      ring.remove(c.mesh, c.mirror);
      c.mesh.geometry.dispose();
      c.mat.uniforms.uTex.value?.dispose();
      c.mat.dispose();
      c.matM.dispose();
    });
    cards = [];
  }

  function makeMaterial(accent, flip) {
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTex: { value: null },
        uAccent: { value: new THREE.Color(ACCENT) },
        uHover: { value: 0 },
        uActive: { value: 0 },
        uFlip: { value: flip },
        uW: { value: CARD_W },
        uH: { value: CARD_H },
        uCorner: { value: 0.14 },
        uNear: { value: 4 },
        uFar: { value: 40 },
        uReveal: { value: 0 },
        uRadius: { value: radius }
      }
    });
  }

  function setItems(list) {
    clear();
    items = list;
    if (!items.length) { render(); return; }

    const n = items.length;
    step = (Math.PI * 2) / n;
    radius = Math.max(4.6, (n * CARD_W * 1.28) / (Math.PI * 2));

    const geo = new THREE.PlaneGeometry(CARD_W, CARD_H, 28, 1);

    items.forEach((item, i) => {
      const mat = makeMaterial(item.accent, 0);
      const matM = makeMaterial(item.accent, 1);
      mat.uniforms.uRadius.value = radius;
      matM.uniforms.uRadius.value = radius;

      loader.load(assetURL(item.thumb), tex => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        mat.uniforms.uTex.value = tex;
        matM.uniforms.uTex.value = tex;
      });

      const mesh = new THREE.Mesh(geo, mat);
      const mirror = new THREE.Mesh(geo, matM);
      mirror.scale.y = -1;
      mirror.position.y = -CARD_H - 0.14;
      mesh.userData.index = i;

      const holder = new THREE.Group();
      holder.add(mesh, mirror);
      holder.userData.index = i;

      const a = i * step;
      holder.position.set(Math.sin(a) * radius, 0, Math.cos(a) * radius);
      holder.rotation.y = a;
      ring.add(holder);

      cards.push({ mesh, mirror, mat, matM, holder, index: i, reveal: 0, delay: i * 0.045 });
    });

    camera.position.set(0, 0.75, radius + 5.6);
    camera.lookAt(0, 0.2, 0);

    cards.forEach(c => {
      c.mat.uniforms.uNear.value = 5;
      c.mat.uniforms.uFar.value = radius * 2.1 + 10;
      c.matM.uniforms.uNear.value = 5;
      c.matM.uniforms.uFar.value = radius * 2.1 + 10;
    });

    rot = 0; rotCurrent = 0; velocity = 0; current = 0;
    announce();
    resize();
  }

  function announce() {
    if (typeof onChange === 'function' && items[current]) onChange(items[current], current);
  }

  /* ------------------------------------------------------------ navegação */
  function goTo(i) {
    if (!items.length) return;
    const n = items.length;
    // caminho mais curto no anel
    let delta = ((i - current) % n + n) % n;
    if (delta > n / 2) delta -= n;
    rot -= delta * step;
    current = ((i % n) + n) % n;
    velocity = 0;
    announce();
  }
  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  function snap() {
    const n = items.length;
    if (!n) return;
    const target = Math.round(-rot / step);
    rot = -target * step;
    const idx = ((target % n) + n) % n;
    if (idx !== current) { current = idx; announce(); }
  }

  /* ---------------------------------------------------------- interação -- */
  function pointerNdc(e) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }

  function onDown(e) {
    dragging = true; moved = 0; lastX = e.clientX; idle = 0;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.parentElement?.classList.add('is-drag');
  }
  function onMove(e) {
    pointerNdc(e);
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    const k = 0.0042 * (radius / 9);
    rot += dx * k;
    velocity = dx * k;
  }
  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    canvas.releasePointerCapture?.(e.pointerId);
    canvas.parentElement?.classList.remove('is-drag');
    if (moved < 6) pick();
  }
  function pick() {
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(cards.map(c => c.mesh), false)[0];
    if (!hit) return;
    const i = hit.object.userData.index;
    if (i === current) { if (typeof onOpen === 'function') onOpen(items[current], current); }
    else goTo(i);
  }
  function onWheel(e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // scroll vertical continua rolando a página
    e.preventDefault();
    rot -= e.deltaX * 0.0028;
    idle = 0;
  }
  function onKey(e) {
    if (e.key === 'ArrowRight') { next(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { prev(); e.preventDefault(); }
  }

  /* --------------------------------------------------------------- loop -- */
  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w / h < 1.15;
    camera.position.z = radius + (narrow ? 7.4 : 5.6);
    camera.position.y = narrow ? 0.55 : 0.75;
    camera.lookAt(0, 0.2, 0);
    camera.updateProjectionMatrix();
    render();
  }

  function render() { renderer.render(scene, camera); }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (!dragging) {
      rot += velocity;
      velocity *= 0.93;
      idle += dt;
      if (Math.abs(velocity) < 0.0007 && idle > 0.18) { snap(); velocity = 0; }
    }
    rotCurrent += (rot - rotCurrent) * 0.11;
    ring.rotation.y = rotCurrent;
    ring.position.y = 1.05 + Math.sin(t * 0.5) * 0.035;

    // índice em foco enquanto arrasta
    if (dragging && items.length) {
      const n = items.length;
      const idx = ((Math.round(-rot / step) % n) + n) % n;
      if (idx !== current) { current = idx; announce(); }
    }

    // raycast de hover
    hoverIdx = -1;
    if (!dragging && ndc.x > -1.5) {
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(cards.map(c => c.mesh), false)[0];
      if (hit) hoverIdx = hit.object.userData.index;
    }
    canvas.style.cursor = hoverIdx >= 0 ? 'pointer' : '';

    cards.forEach(c => {
      const active = c.index === current ? 1 : 0;
      const hover = c.index === hoverIdx ? 1 : 0;
      c.mat.uniforms.uActive.value += (active - c.mat.uniforms.uActive.value) * 0.12;
      c.mat.uniforms.uHover.value += (hover - c.mat.uniforms.uHover.value) * 0.16;
      c.matM.uniforms.uActive.value = c.mat.uniforms.uActive.value;
      c.matM.uniforms.uHover.value = c.mat.uniforms.uHover.value;

      // entrada escalonada
      const target = t > c.delay ? 1 : 0;
      c.reveal += (target - c.reveal) * 0.08;
      c.mat.uniforms.uReveal.value = c.reveal;
      c.matM.uniforms.uReveal.value = c.reveal;
    });

    render();
  }

  /* ------------------------------------------------------------- eventos - */
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', () => { ndc.set(-2, -2); });
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('keydown', onKey);
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Galeria 3D de projetos. Use as setas do teclado para navegar.');
  window.addEventListener('resize', resize, { passive: true });

  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting && !reduced; }, { threshold: 0.02 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });

  clock.start();
  if (!reduced) frame();

  return {
    setItems,
    next,
    prev,
    goTo,
    resize,
    get current() { return current; },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      clear();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
    }
  };
}
