/* MADE BY G® — gradient.js
   Three.js flowing aurora gradient. One instance for the hero,
   a calmer one for the footer. Falls back to a CSS gradient
   when WebGL is unavailable. */

import * as THREE from 'three';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const VERT = /* glsl */ `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform vec2  uRes;
  uniform float uTime;
  uniform vec2  uMouse;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;
  uniform vec3  uBg;
  uniform float uIntensity;

  // hash + value noise + fbm
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.0 + vec2(13.7, 7.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 p = uv;
    p.x *= uRes.x / uRes.y;

    float t = uTime * 0.08;
    vec2 drift = uMouse * 0.25;

    // domain-warped fbm for the flowing aurora look
    vec2 q = vec2(fbm(p * 1.4 + t), fbm(p * 1.4 - t * 0.7));
    vec2 r = vec2(fbm(p * 1.8 + q * 1.6 + drift + t * 0.5),
                  fbm(p * 1.8 + q * 1.6 - drift - t * 0.4));
    float f = fbm(p * 1.6 + r * 1.8);

    vec3 col = uBg;
    col = mix(col, uColorA, smoothstep(0.25, 0.95, f) * uIntensity);
    col = mix(col, uColorB, smoothstep(0.35, 1.0, q.y) * 0.75 * uIntensity);
    col = mix(col, uColorC, smoothstep(0.45, 1.0, r.x) * 0.6 * uIntensity);

    // vignette to keep edges dark + subtle grain
    float vig = smoothstep(1.35, 0.35, length(uv - vec2(0.5, 0.45)));
    col *= mix(0.55, 1.0, vig);
    col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.035;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const hex = (h) => new THREE.Color(h);

function createGradient(canvas, opts) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: Math.random() * 100 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uColorA: { value: hex(opts.colorA) },
    uColorB: { value: hex(opts.colorB) },
    uColorC: { value: hex(opts.colorC) },
    uBg: { value: hex(opts.bg) },
    uIntensity: { value: opts.intensity },
  };

  scene.add(new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms })
  ));

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
  };
  resize();
  window.addEventListener('resize', resize);

  const mouse = new THREE.Vector2();
  window.addEventListener('pointermove', (e) => {
    mouse.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight);
  });

  // Only render while on screen
  let visible = false;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    if (!reduceMotion) uniforms.uTime.value += clock.getDelta();
    else clock.getDelta();
    uniforms.uMouse.value.lerp(mouse, 0.04);
    renderer.render(scene, camera);
  });
}

function fallback(canvas) {
  const div = document.createElement('div');
  div.className = 'hero__fallback';
  canvas.replaceWith(div);
}

const heroCanvas = document.getElementById('gradientCanvas');
const footerCanvas = document.getElementById('footerCanvas');

try {
  const test = document.createElement('canvas');
  if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('no webgl');

  createGradient(heroCanvas, {
    colorA: '#7b5cff', colorB: '#ff9d5c', colorC: '#4d9fff',
    bg: '#0b0b0d', intensity: 0.9,
  });
  createGradient(footerCanvas, {
    colorA: '#ff5ca8', colorB: '#7b5cff', colorC: '#ff9d5c',
    bg: '#0b0b0d', intensity: 0.65,
  });
} catch (e) {
  fallback(heroCanvas);
  if (footerCanvas) fallback(footerCanvas);
}
