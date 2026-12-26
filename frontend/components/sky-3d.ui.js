// Live sky drawn by one shader: layered clouds, sun glow and falling rain. No downloads beyond three.js.
const VERT = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FRAG = `
precision mediump float;
varying vec2 v; uniform float time, wet, cloud, ratio, night;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for(int i=0;i<5;i++){ s += a*noise(p); p = p*2.03 + 7.1; a *= 0.5; } return s; }
void main(){
  vec2 p = vec2(v.x*ratio, v.y);
  vec3 col = mix(mix(vec3(0.62,0.80,0.93), vec3(0.18,0.42,0.72), v.y), mix(vec3(0.40,0.45,0.52), vec3(0.16,0.20,0.28), v.y), wet);
  col *= mix(vec3(1.0), vec3(0.14,0.18,0.34), night);
  float d = distance(p, vec2(ratio*0.8, 0.75));
  col += mix(vec3(1.0,0.82,0.5), vec3(0.85,0.9,1.0), night) * (smoothstep(0.11,0.07,d) + 0.35*exp(-d*4.0)) * (1.0-wet*0.9);
  vec2 q = p*vec2(1.6,2.6) + vec2(time*0.04, 0.0);
  float n = fbm(q + fbm(q*1.7 - time*0.02));
  float cover = smoothstep(0.75 - cloud*0.35 - wet*0.1, 1.05 - cloud*0.15 - wet*0.2, n);
  float lit = clamp((n - fbm(q + vec2(0.12,0.18)))*3.0 + 0.6, 0.0, 1.0);
  col = mix(col, mix(vec3(0.62,0.67,0.76), vec3(1.0), lit) * (1.0 - wet*0.4) * (1.0 - night*0.75), cover);
  col += vec3(step(0.996, hash(floor(p*150.0)))) * night * (1.0-cover) * (1.0-wet);
  for(int i=0;i<2;i++){
    float k = float(i), s = 40.0 + k*30.0;
    vec2 r = vec2((p.x + p.y*0.18)*s, p.y*(5.0+k*2.0) + time*(7.0+k*3.0));
    float h = hash(vec2(floor(r.x), k));
    float drop = smoothstep(0.55, 0.95, fract(r.y + h*9.0)) * smoothstep(0.25, 0.0, abs(fract(r.x)-0.5));
    col += vec3(0.7,0.85,1.0) * drop * step(1.0-wet*0.7, h) * (0.4 - k*0.12);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

let cache = null;

async function create() {
  const THREE = await import('../vendor/three/three.module.min.js');
  const renderer = new THREE.WebGLRenderer();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.domElement.className = 'block size-full';
  const uniforms = { time: { value: 0 }, wet: { value: 0 }, cloud: { value: 0.3 }, ratio: { value: 2 }, night: { value: 0 } };
  const scene = new THREE.Scene();
  scene.add(
    new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG })),
  );
  return { renderer, uniforms, scene, camera: new THREE.Camera(), host: null, running: false };
}

export async function showSky(host, now, failText) {
  try {
    cache ||= create();
    const c = await cache;
    if (!host.isConnected) return;
    c.host = host;
    host.replaceChildren(c.renderer.domElement);
    c.renderer.setSize(host.clientWidth, host.clientHeight, false);
    c.uniforms.ratio.value = host.clientWidth / host.clientHeight;
    c.uniforms.wet.value = now?.rain > 0 ? Math.min(1, 0.3 + now.rain / 4) : 0;
    c.uniforms.night.value = now?.day === false ? 1 : 0;
    c.uniforms.cloud.value = (now?.cloud ?? 30) / 100;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = now => {
      c.uniforms.time.value = still ? 0 : (now / 1000) % 600;
      c.renderer.render(c.scene, c.camera);
    };
    draw(performance.now());
    if (still || c.running) return;
    c.running = true;
    const frame = now => {
      if (!c.host.isConnected) {
        c.running = false;
        return;
      }
      draw(now);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  } catch (err) {
    cache = null;
    console.warn(err);
    host.textContent = failText;
  }
}
