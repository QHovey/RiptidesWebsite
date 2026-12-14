// Hero: WebGL ocean at dawn with the Riptides logo rising like the sun.
(() => {
  const hero = document.getElementById('hero');

  // ---------- Sunrise ----------
  const HORIZON = 0.56;      // fraction of hero height from the top (matches --horizon)
  const DELAY = 400;          // ms before the sun starts rising
  const RISE = 4200;          // ms for the full rise
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sun = document.getElementById('sun');
  const copy = document.getElementById('hero-copy');
  const canvas = document.getElementById('sea');
  const start = performance.now();
  let progress = reduceMotion ? 1 : 0;
  let shown = false;
  let heroVisible = true;

  const ease = t => 0.5 - 0.5 * Math.cos(Math.PI * t);   // slow start, slow finish, like a real sunrise
  const heroW = () => hero.clientWidth;
  const heroH = () => hero.clientHeight;

  // Logo geometry in CSS pixels: returns the sun centre (for the shader) and the translate.
  function sunGeometry(p) {
    const vh = heroH(), vw = heroW();
    const size = Math.min(0.44 * innerHeight, 0.72 * vw, 460);
    const horizonY = HORIZON * vh;
    // Start fully below the horizon; finish with the bottom edge well clear of it.
    const finalCentre = horizonY - size * 0.5 - Math.min(0.06 * vh, 48);
    const startCentre = horizonY + size * 0.5;
    const cy = startCentre + (finalCentre - startCentre) * p;
    return { size, cy, translate: cy - size * 0.5 - horizonY };
  }

  function updateSun(p) {
    const g = sunGeometry(p);
    sun.style.transform = `translateY(${g.translate}px)`;
    // the sun warms and brightens as it clears the haze
    sun.style.opacity = String(0.82 + 0.18 * p);
    sun.firstElementChild.style.filter = `brightness(${0.72 + 0.28 * p}) saturate(${1.25 - 0.25 * p})`;
    return g;
  }

  // ---------- WebGL ocean ----------
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  let draw = null;

  if (gl) {
    const vs = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
    const fs = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uHorizon;   // horizon height from the bottom, as a fraction of height
uniform vec2 uSun;        // sun centre in pixels (from bottom-left)
uniform float uRise;      // 0..1

const float FOV = 1.25;

vec3 rayDir(vec2 frag){
  vec2 p = (frag - 0.5*uRes) / uRes.y;
  p.y -= (uHorizon - 0.5);
  return normalize(vec3(p.x, p.y, -FOV));
}

vec3 sunDir(){ return rayDir(uSun); }

// Sky: night-blue overhead, warming toward the horizon and around the sun as it rises.
vec3 sky(vec3 d){
  vec3 s = sunDir();
  float y = max(d.y, 0.0);
  float r = uRise;
  vec3 zenith  = mix(vec3(0.01,0.03,0.09), vec3(0.04,0.13,0.32), r);
  vec3 mid     = mix(vec3(0.08,0.07,0.18), vec3(0.22,0.25,0.44), r);
  vec3 horizon = mix(vec3(0.50,0.18,0.12), vec3(1.00,0.52,0.24), r);
  vec3 col = mix(horizon, mid, smoothstep(0.0, 0.12, y));
  col = mix(col, zenith, smoothstep(0.08, 0.45, y));
  float sd = max(dot(d, s), 0.0);
  float glowAmt = 0.35 + 0.65*r;
  col += vec3(1.0,0.55,0.20) * pow(sd, 6.0)  * 0.45 * glowAmt;
  col += vec3(1.0,0.75,0.40) * pow(sd, 60.0) * 0.60 * glowAmt;
  // horizon band brightest beneath the sun
  col += vec3(1.0,0.45,0.18) * exp(-y*30.0) * pow(max(dot(normalize(vec3(d.x,0.0,d.z)), normalize(vec3(s.x,0.0,s.z))),0.0), 8.0) * 0.5 * glowAmt;
  return col;
}

// Ocean height: a sum of travelling waves with sharpened crests.
float waves(vec2 p, int oct){
  float h = 0.0, amp = 0.55, freq = 0.16, speed = 1.1;
  float ang = 0.35;
  float t = uTime;
  for (int i = 0; i < 11; i++){
    if (i >= oct) break;
    vec2 dir = vec2(cos(ang), sin(ang));
    float x = dot(dir, p) * freq + t * speed;
    float w = exp(sin(x) - 1.0);            // peaky crests, flat troughs
    h += w * amp;
    p += dir * w * amp * 0.35;               // nudge sample point: chops neighbouring waves
    amp *= 0.72; freq *= 1.24; speed *= 1.09;
    ang += 2.39996;                          // golden-angle spread of directions
  }
  return h;
}

vec3 normalAt(vec2 p, float dist){
  int oct = dist < 30.0 ? 11 : (dist < 80.0 ? 8 : 5);
  float e = 0.02 + dist * 0.0025;
  float h  = waves(p, oct);
  float hx = waves(p + vec2(e,0.0), oct);
  float hz = waves(p + vec2(0.0,e), oct);
  vec3 n = normalize(vec3((h - hx) * 1.7, e, (h - hz) * 1.7));
  // flatten normals with distance to avoid shimmering aliasing near the horizon
  return normalize(mix(n, vec3(0.0,1.0,0.0), smoothstep(40.0, 600.0, dist) * 0.85));
}

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec3 d = rayDir(frag);
  vec3 col;

  if (d.y >= 0.0){
    col = sky(d);
  } else {
    const float camH = 4.5;
    float dist = camH / -d.y;
    vec3 hit = vec3(0.0, camH, 0.0) + d * dist;
    vec3 n = normalAt(hit.xz, dist);
    vec3 r = reflect(d, n);
    r.y = abs(r.y);
    float fres = 0.04 + 0.96 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);
    vec3 refl = sky(r) * 0.85;
    vec3 s = sunDir();
    // glitter path under the sun
    float spec = pow(max(dot(r, s), 0.0), 900.0) * 6.0 + pow(max(dot(r, s), 0.0), 120.0) * 0.6;
    refl += vec3(1.0,0.78,0.50) * spec * (0.25 + 0.75*uRise);
    vec3 deep = mix(vec3(0.004,0.02,0.05), vec3(0.01,0.09,0.17), uRise);
    // a hint of light through wave crests
    float sss = pow(max(dot(n, -normalize(vec3(s.x,0.0,s.z))), 0.0), 2.0) * (0.3 + 0.7*uRise);
    col = mix(deep + vec3(0.0,0.10,0.12)*sss, refl, fres);
    // haze toward the horizon
    float fog = 1.0 - exp(-dist * 0.0018);
    col = mix(col, sky(normalize(vec3(d.x, 0.0, d.z))), fog);
  }

  // gentle vignette and tone mapping
  vec2 uv = frag / uRes;
  col *= 0.75 + 0.25 * pow(16.0*uv.x*uv.y*(1.0-uv.x)*(1.0-uv.y), 0.2);
  col = 1.0 - exp(-col * 1.6);
  col = pow(col, vec3(0.92));
  gl_FragColor = vec4(col, 1.0);
}`;
    function compile(type, src){
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    const v = compile(gl.VERTEX_SHADER, vs), f = compile(gl.FRAGMENT_SHADER, fs);
    const prog = gl.createProgram();
    if (v && f) { gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog); }
    if (v && f && gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = n => gl.getUniformLocation(prog, n);
      const uRes = U('uRes'), uTime = U('uTime'), uHorizon = U('uHorizon'), uSun = U('uSun'), uRise = U('uRise');

      // Render below device resolution on big/dense screens to keep it smooth.
      let scale = 1;
      function resize(){
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        const w = heroW(), h = heroH();
        const px = w * h * dpr * dpr;
        scale = dpr * Math.min(1, Math.sqrt(2200000 / px));
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      addEventListener('resize', resize);
      resize();

      draw = (time, g, p) => {
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, time);
        gl.uniform1f(uHorizon, 1 - HORIZON);
        gl.uniform2f(uSun, canvas.width / 2, canvas.height - g.cy * scale);
        gl.uniform1f(uRise, p);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    }
  }
  if (!draw) canvas.style.display = 'none';

  // Pause the ocean while the hero is scrolled out of view.
  let rafPending = false;
  function schedule(){ if (!rafPending) { rafPending = true; requestAnimationFrame(frame); } }
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; if (heroVisible) schedule(); }).observe(hero);

  function frame(now){
    rafPending = false;
    const t = now - start;
    if (!reduceMotion) progress = ease(Math.min(Math.max((t - DELAY) / RISE, 0), 1));
    const g = updateSun(progress);
    if (draw) draw(reduceMotion ? 20 : t / 1000, g, progress);
    if (progress >= 1 && !shown) { shown = true; setTimeout(() => copy.classList.add('show'), reduceMotion ? 0 : 150); }
    if (!heroVisible) return;
    if (draw && !reduceMotion) schedule();
    else if (!shown || progress < 1) schedule();
  }
  addEventListener('resize', () => { if (reduceMotion || !draw) { const g = updateSun(progress); if (draw) draw(20, g, progress); } });
  schedule();
})();
