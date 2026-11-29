/**
 * Cena 3D do hero.
 * Um núcleo orgânico deformado por ruído simplex, envolto por um halo de fresnel,
 * anéis em órbita e um campo de partículas que reage ao ponteiro.
 */
import * as THREE from 'three';

/* Cor de destaque da marca: vem de --a (assets/css/brand.css, gerado pelo
   build a partir de BRAND.colors em data.pt.js). */
const ACCENT = getComputedStyle(document.documentElement).getPropertyValue('--a').trim() || '#7c5cff';

/* Ruído simplex 3D (Ashima Arts / Stefan Gustavson — domínio público) */
const NOISE = /* glsl */`
vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}`;

const CORE_VERT = /* glsl */`
uniform float uTime;
uniform float uAmp;
uniform float uPointer;
varying float vNoise;
varying vec3  vNormal;
varying vec3  vView;
${NOISE}
void main(){
  float n  = snoise(normal * 1.35 + vec3(0.0, uTime * 0.22, uTime * 0.13));
  float n2 = snoise(normal * 3.1  - vec3(uTime * 0.16, 0.0, 0.0)) * 0.35;
  float d  = (n + n2) * uAmp * (1.0 + uPointer * 0.55);
  vec3 pos = position + normal * d;

  vNoise  = n * 0.5 + 0.5;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView   = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const CORE_FRAG = /* glsl */`
precision highp float;
uniform vec3  uA;
uniform vec3  uB;
uniform vec3  uC;
uniform float uTime;
varying float vNoise;
varying vec3  vNormal;
varying vec3  vView;
void main(){
  float fres = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 2.4);
  float t = clamp(vNoise + sin(uTime * 0.35) * 0.12, 0.0, 1.0);
  vec3 col = mix(uA, uB, smoothstep(0.15, 0.62, t));
  col = mix(col, uC, smoothstep(0.58, 1.0, t));
  col += fres * 0.5;
  float alpha = 0.28 + fres * 0.6;
  gl_FragColor = vec4(col, alpha);
}`;

const HALO_VERT = /* glsl */`
varying vec3 vNormal;
varying vec3 vView;
void main(){
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const HALO_FRAG = /* glsl */`
precision highp float;
uniform vec3 uColor;
varying vec3 vNormal;
varying vec3 vView;
void main(){
  float fres = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 3.2);
  gl_FragColor = vec4(uColor, fres * 0.4);
}`;

const DUST_VERT = /* glsl */`
uniform float uTime;
uniform float uSize;
attribute float aSeed;
varying float vAlpha;
void main(){
  vec3 p = position;
  p.y += sin(uTime * 0.28 + aSeed * 6.283) * 0.22;
  p.x += cos(uTime * 0.21 + aSeed * 4.712) * 0.18;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (1.0 + aSeed) * (12.0 / -mv.z);
  vAlpha = 0.25 + 0.55 * aSeed;
  gl_Position = projectionMatrix * mv;
}`;

const DUST_FRAG = /* glsl */`
precision mediump float;
uniform vec3 uColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  gl_FragColor = vec4(uColor, a);
}`;

export function initHero(canvas, { reduced = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    canvas.style.display = 'none';
    return null;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 6.2);

  const group = new THREE.Group();
  scene.add(group);

  /* núcleo */
  const detail = window.innerWidth < 760 ? 32 : 64;
  const coreGeo = new THREE.IcosahedronGeometry(1.5, detail);
  const coreMat = new THREE.ShaderMaterial({
    vertexShader: CORE_VERT,
    fragmentShader: CORE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: 0.34 },
      uPointer: { value: 0 },
      uA: { value: new THREE.Color(ACCENT).multiplyScalar(0.45) },
      uB: { value: new THREE.Color(ACCENT) },
      uC: { value: new THREE.Color(ACCENT).lerp(new THREE.Color('#ffffff'), 0.7) }
    }
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  /* halo */
  const haloMat = new THREE.ShaderMaterial({
    vertexShader: HALO_VERT,
    fragmentShader: HALO_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(ACCENT) } }
  });
  const halo = new THREE.Mesh(new THREE.IcosahedronGeometry(2.35, 12), haloMat);
  group.add(halo);

  /* anéis em órbita */
  const rings = new THREE.Group();
  const ringColors = [ACCENT, '#e8e8ee'];
  ringColors.forEach((hex, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.45 + i * 0.55, 0.004, 3, 220),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(hex), transparent: true,
        opacity: 0.4 - i * 0.12, blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    ring.rotation.x = Math.PI * (0.38 + i * 0.12);
    ring.rotation.y = i * 0.7;
    rings.add(ring);
  });
  group.add(rings);

  /* poeira estelar */
  const COUNT = window.innerWidth < 760 ? 900 : 2200;
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const r = 3.1 + Math.random() * 6.4;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3]     = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.62;
    pos[i * 3 + 2] = r * Math.cos(ph);
    seed[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: 1.6 * dpr },
      uColor: { value: new THREE.Color('#dcdce6') }
    }
  }));
  scene.add(dust);

  /* interação + loop */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, power: 0, tPower: 0 };
  const clock = new THREE.Clock();
  let running = true;
  let raf = 0;

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Em telas estreitas o núcleo precisa recuar para não encostar no texto.
    const narrow = w / h < 0.95;
    camera.position.z = narrow ? 8.6 : 6.6;
    group.position.x = narrow ? 0 : 2.35;
    group.position.y = narrow ? -1.9 : 0;
    group.scale.setScalar(narrow ? 0.82 : 0.86);
    camera.updateProjectionMatrix();
  }

  function onMove(e) {
    const t = e.touches ? e.touches[0] : e;
    pointer.tx = (t.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (t.clientY / window.innerHeight) * 2 - 1;
    pointer.tPower = 1;
    clearTimeout(onMove._t);
    onMove._t = setTimeout(() => { pointer.tPower = 0; }, 900);
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!running) return;

    const t = clock.getElapsedTime();
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    pointer.power += (pointer.tPower - pointer.power) * 0.04;

    coreMat.uniforms.uTime.value = t;
    coreMat.uniforms.uPointer.value = pointer.power;
    dust.material.uniforms.uTime.value = t;

    group.rotation.y = t * 0.11 + pointer.x * 0.36;
    group.rotation.x = Math.sin(t * 0.14) * 0.12 + pointer.y * 0.22;
    rings.rotation.z = t * 0.08;
    dust.rotation.y = t * 0.016 + pointer.x * 0.08;

    camera.position.x += (pointer.x * 0.42 - camera.position.x) * 0.04;
    camera.position.y += (-pointer.y * 0.32 - camera.position.y) * 0.04;
    camera.lookAt(group.position.x * 0.35, 0, 0);

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  if (reduced) {
    // Sem movimento: uma única renderização estática.
    coreMat.uniforms.uTime.value = 1.2;
    renderer.render(scene, camera);
    return { destroy() { renderer.dispose(); } };
  }

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });

  // Pausa quando o hero sai da tela — economiza bateria no mobile.
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; }, { threshold: 0.02 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });

  frame();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onMove);
      renderer.dispose();
    }
  };
}
