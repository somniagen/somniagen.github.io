const vert = `
attribute vec2 pos;
varying vec2 vUv;
void main() {
  vUv = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5);
  gl_Position = vec4(pos, 0.0, 1.0);
}`

const frag = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uImg;
uniform sampler2D uMask;
uniform vec4 uCover;
uniform vec2 uRes;
uniform float uAspect;
uniform float uTime;
uniform float uDpr;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = r * p * 2.02 + 3.1;
    a *= 0.5;
  }
  return v;
}

vec3 hueRotate(vec3 c, float a) {
  vec3 k = vec3(0.57735);
  float co = cos(a);
  return c * co + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - co);
}

// the banner's own violet, cobalt, teal and magenta
vec3 nebula(float t) {
  t = fract(t) * 4.0;
  vec3 a = vec3(0.48, 0.30, 1.00);
  vec3 b = vec3(0.24, 0.40, 1.00);
  vec3 c = vec3(0.30, 0.92, 0.82);
  vec3 d = vec3(1.00, 0.42, 0.85);
  vec3 o = mix(a, b, smoothstep(0.0, 1.0, t));
  o = mix(o, c, smoothstep(1.0, 2.0, t));
  o = mix(o, d, smoothstep(2.0, 3.0, t));
  return mix(o, a, smoothstep(3.0, 4.0, t));
}

// soft steps turn smooth smoke into layered painted bands like the clouds in the art
float painted(float n, float steps) {
  float x = n * steps;
  return (floor(x) + smoothstep(0.3, 0.7, fract(x))) / steps;
}

vec2 cellOf(vec2 p, float cellPx, vec2 vel, float seed, out vec2 f) {
  float unitPx = uRes.y / uCover.w;
  vec2 sp = (p + uTime * vel) * unitPx / (cellPx * uDpr) + seed * 17.0;
  f = fract(sp) - 0.5;
  return floor(sp);
}

float twinkle(float h) {
  float tw = 0.5 + 0.5 * sin(uTime * (0.8 + h * 2.4) + h * 40.0);
  return tw * tw;
}

// pinpoint stars with a soft halo tinted from the palette, so they glow instead of just blinking
vec3 starLayer(vec2 p, float cellPx, float density, float speed, float seed) {
  vec2 f;
  vec2 cell = cellOf(p, cellPx, vec2(speed, speed * 0.18), seed, f);
  float h = hash(cell + seed);
  if (h < 1.0 - density) return vec3(0.0);
  vec2 o = (vec2(hash(cell + 1.3 + seed), hash(cell + 7.1 + seed)) - 0.5) * 0.6;
  float d = length(f - o) * cellPx;
  float big = fract(h * 13.7);
  float core = exp(-d * d / (0.5 + big * 0.9));
  float halo = exp(-d * d / (4.0 + big * 16.0)) * (0.15 + big * 0.25);
  vec3 tint = mix(vec3(1.0), nebula(fract(h * 3.1)), 0.8);
  return (vec3(core) + tint * halo) * twinkle(h) * (0.6 + 0.9 * big);
}

// rare four pointed sparkles, the same shape as the ones painted in her hair
float sparkleLayer(vec2 p, float cellPx, float density, float seed) {
  vec2 f;
  vec2 cell = cellOf(p, cellPx, vec2(0.006, 0.001), seed, f);
  float h = hash(cell + seed);
  if (h < 1.0 - density) return 0.0;
  vec2 o = (vec2(hash(cell + 2.9 + seed), hash(cell + 5.3 + seed)) - 0.5) * 0.5;
  vec2 d = abs(f - o) * cellPx;
  float tw = pow(0.5 + 0.5 * sin(uTime * (0.35 + h * 0.6) + h * 61.0), 6.0);
  float len = (6.0 + 16.0 * fract(h * 7.3)) * tw;
  float rays = exp(-d.y / 0.6) * exp(-d.x / max(len, 0.01)) + exp(-d.x / 0.6) * exp(-d.y / max(len, 0.01));
  // faint diagonal spikes and a round bloom, like a lens catching a bright star
  vec2 r45 = vec2(d.x + d.y, abs(d.x - d.y)) * 0.7071;
  float diag = exp(-r45.y / 0.5) * exp(-r45.x / max(len * 0.35, 0.01)) * 0.35;
  float core = exp(-dot(d, d) / 2.2);
  float bloom = exp(-dot(d, d) / (len * len * 0.2 + 0.01)) * 0.2;
  return (rays + diag + core + bloom) * tw;
}

// soft lavender motes rising through the dark corner
float moteLayer(vec2 p, float cellPx, float density, float seed) {
  vec2 f;
  vec2 cell = cellOf(p, cellPx, vec2(0.004, -0.011), seed, f);
  float h = hash(cell + seed);
  if (h < 1.0 - density) return 0.0;
  vec2 o = (vec2(hash(cell + 3.7 + seed), hash(cell + 8.2 + seed)) - 0.5) * 0.6;
  o += vec2(sin(uTime * 0.4 + h * 20.0), cos(uTime * 0.3 + h * 11.0)) * 0.08;
  float d = length(f - o) * cellPx;
  float r = 1.6 + 2.4 * fract(h * 5.1);
  float glow = exp(-d * d / (r * r)) + exp(-d * d / (r * r * 9.0)) * 0.25;
  return glow * (0.35 + 0.65 * twinkle(h));
}

// every few seconds a meteor streaks down through the galaxy
float meteor(vec2 p) {
  float period = 6.5;
  float k = floor(uTime / period);
  float lt = uTime - k * period;
  if (lt > 1.1) return 0.0;
  vec2 dir = normalize(vec2(-1.0, 0.42));
  vec2 s0 = vec2(0.55 + hash(vec2(k, 1.7)) * 0.9, 0.42 + hash(vec2(k, 8.3)) * 0.25) * vec2(uAspect * 0.62, 1.0);
  vec2 head = s0 + dir * lt * 0.55;
  float len = 0.16 * smoothstep(0.0, 0.25, lt);
  vec2 v = p - head;
  float along = -dot(v, dir);
  float across = length(v + dir * along);
  if (along < -0.01 || along > len) return 0.0;
  float px = uRes.y / uCover.w;
  float w = exp(-pow(across * px / (1.3 * uDpr), 2.0));
  float fade = (1.0 - along / max(len, 0.001)) * smoothstep(1.1, 0.7, lt);
  return w * fade * fade;
}

// 0 for white or grey hair strands, 1 for dark or colorful space
float galaxy(vec3 c) {
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  return 1.0 - smoothstep(0.5, 0.8, lum) * (1.0 - smoothstep(0.1, 0.3, sat));
}

void main() {
  vec2 uv = uCover.xy + vUv * uCover.zw;
  vec4 base = texture2D(uImg, uv);
  vec2 mk = texture2D(uMask, uv).rg;
  float m = mk.r;
  if (m < 0.004 && mk.g < 0.004) {
    gl_FragColor = base;
    return;
  }
  vec2 p = uv * vec2(uAspect, 1.0);
  float t = uTime;
  vec3 col = base.rgb;

  if (m >= 0.004) {
    vec2 drift = vec2(t * 0.018, t * 0.004);
    // only the galaxy parts move, white strands inside the mask stay put
    float g = m * galaxy(base.rgb);

    // drifting domain warped cloud field, independent of the image so nothing gets dragged along
    vec2 q = vec2(fbm(p * 1.6 + drift), fbm(p * 1.6 + vec2(5.2, 1.3) - drift * 0.6));
    vec2 r = vec2(fbm(p * 1.6 + 2.4 * q + vec2(1.7, 9.2) + t * 0.03), fbm(p * 1.6 + 2.4 * q + vec2(8.3, 2.8) - t * 0.026));
    float n = fbm(p * 2.2 + 2.0 * r + drift * 1.4);
    float band = painted(n, 4.0);

    // faint heat haze refraction, a few pixels at most and only between galaxy pixels
    vec2 sp = uv + (r - 0.5) * 0.006 * g;
    vec3 hz = texture2D(uImg, sp).rgb;
    col = mix(col, hz, g * galaxy(hz) * texture2D(uMask, sp).r);

    // painted light and shadow rolling through the clouds
    col *= 1.0 + (band - 0.5) * 0.45 * g;

    // waves of hue roll across the nebula: every pixel keeps its own color relations, the whole palette turns
    float sat0 = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b));
    float wave = sin(p.x * 2.6 - p.y * 1.4 - t * 0.22 + r.y * 3.5);
    float ang = wave * 0.75 + sin(t * 0.05) * 0.25;
    col = mix(col, hueRotate(col, ang), smoothstep(0.05, 0.25, sat0) * g);
    // a slow glow travels with the wave crest
    col += col * smoothstep(0.55, 1.0, wave) * smoothstep(0.1, 0.35, sat0) * 0.35 * g;
    float hue = band * 0.55 + r.x * 0.6 - t * 0.03;
    vec3 neb = nebula(hue + 0.25);
    col += neb * pow(smoothstep(0.5, 0.9, band), 2.0) * 0.25 * g;

    // the bright cores breathe
    float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    float breath = 0.5 + 0.5 * sin(t * 0.45 + r.y * 6.0);
    col += col * smoothstep(0.25, 0.6, sat) * smoothstep(0.35, 0.75, lum) * breath * 0.4 * g;

    vec3 st = starLayer(p, 22.0, 0.14, 0.010, 0.0) + starLayer(p, 36.0, 0.2, 0.016, 3.7) + starLayer(p, 60.0, 0.28, 0.024, 9.1);
    col += st * (0.25 + 0.75 * g);
    col += vec3(1.0, 0.97, 1.0) * (sparkleLayer(p, 120.0, 0.2, 4.2) + sparkleLayer(p, 200.0, 0.3, 7.7) * 0.8) * g;
    col += vec3(1.0, 0.95, 1.0) * meteor(p) * g * 1.4;
    col = mix(base.rgb, col, smoothstep(0.0, 0.6, m));
  }

  if (mk.g >= 0.004) {
    float mo = moteLayer(p, 70.0, 0.22, 1.9) + moteLayer(p, 110.0, 0.3, 6.4) * 0.7;
    float sk = sparkleLayer(p, 200.0, 0.2, 8.8);
    sk += meteor(p) * 1.2;
    col += (vec3(0.78, 0.68, 1.0) * mo + vec3(1.0, 0.97, 1.0) * sk * 0.8) * mk.g;
  }

  gl_FragColor = vec4(col, 1.0);
}`

export interface HeroOptions {
  // banner sizes, smallest first; the one covering the cropped canvas is used
  sources: { src: string; width: number }[]
  aspect: number
  mask: string
  // object-position style focus for the cover crop, 0..1
  focus: () => [number, number]
  reduced: () => boolean
  onready?: () => void
  onlost?: () => void
}

function load(src: string) {
  return new Promise<HTMLImageElement>((ok, fail) => {
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => ok(im)
    im.onerror = fail
    im.src = src
  })
}

export function startHero(canvas: HTMLCanvasElement, o: HeroOptions): () => void {
  const attrs = { alpha: false, antialias: false, premultipliedAlpha: false }
  const gl = (canvas.getContext('webgl2', attrs) ?? canvas.getContext('webgl', attrs)) as WebGLRenderingContext | null
  if (!gl) return () => {}
  // webgl2 can mipmap non power of two textures, which keeps the downscaled banner sharp instead of aliased
  const mips = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext

  function shader(type: number, src: string) {
    const s = gl!.createShader(type)!
    gl!.shaderSource(s, src)
    gl!.compileShader(s)
    if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(s) ?? 'shader')
    return s
  }
  const prog = gl.createProgram()!
  try {
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link')
  } catch (e) {
    console.warn('hero shader disabled', e)
    return () => {}
  }
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'pos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const u = (n: string) => gl.getUniformLocation(prog, n)
  const uCover = u('uCover')
  const uRes = u('uRes')
  const uAspect = u('uAspect')
  const uTime = u('uTime')
  const uDpr = u('uDpr')
  gl.uniform1i(u('uImg'), 0)
  gl.uniform1i(u('uMask'), 1)

  function texture(unit: number, im: HTMLImageElement) {
    const t = gl!.createTexture()
    gl!.activeTexture(gl!.TEXTURE0 + unit)
    gl!.bindTexture(gl!.TEXTURE_2D, t)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, mips ? gl!.LINEAR_MIPMAP_LINEAR : gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGB, gl!.RGB, gl!.UNSIGNED_BYTE, im)
    if (mips) gl!.generateMipmap(gl!.TEXTURE_2D)
  }

  let alive = true
  let ready = false
  let visible = true
  let raf = 0
  let aspect = o.aspect
  let elapsed = 0
  let last = 0

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl!.viewport(0, 0, w, h)
    const ar = w / h
    let sx = 1
    let sy = 1
    if (ar > aspect) sy = aspect / ar
    else sx = ar / aspect
    const [fx, fy] = o.focus()
    gl!.uniform4f(uCover, (1 - sx) * fx, (1 - sy) * fy, sx, sy)
    gl!.uniform2f(uRes, w, h)
    gl!.uniform1f(uDpr, dpr)
  }

  function draw() {
    gl!.uniform1f(uTime, elapsed)
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
  }

  function frame(now: number) {
    raf = 0
    if (!alive || !ready) return
    if (last) elapsed += Math.min(0.1, (now - last) / 1000)
    last = now
    draw()
    if (visible && !document.hidden && !o.reduced()) raf = requestAnimationFrame(frame)
  }

  function kick() {
    last = 0
    if (!ready || raf) return
    if (o.reduced()) {
      elapsed = 12
      draw()
      return
    }
    raf = requestAnimationFrame(frame)
  }

  const ro = new ResizeObserver(() => {
    if (!ready) return
    resize()
    draw()
  })
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) kick()
  })
  io.observe(canvas)
  const onVis = () => !document.hidden && kick()
  document.addEventListener('visibilitychange', onVis)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', kick)
  const onLost = (e: Event) => {
    e.preventDefault()
    ready = false
    o.onlost?.()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  const dpr = Math.min(devicePixelRatio || 1, 2)
  const ar = canvas.clientWidth / Math.max(1, canvas.clientHeight)
  const need = (canvas.clientWidth * dpr) / (ar > aspect ? 1 : ar / aspect)
  const pick = o.sources.find((s) => s.width >= need * 0.9) ?? o.sources[o.sources.length - 1]

  Promise.all([load(pick.src), load(o.mask)])
    .then(([im, mk]) => {
      if (!alive) return
      aspect = im.naturalWidth / im.naturalHeight
      gl.uniform1f(uAspect, aspect)
      texture(0, im)
      texture(1, mk)
      ready = true
      resize()
      if (o.reduced()) elapsed = 12
      draw()
      o.onready?.()
      kick()
    })
    .catch((e) => console.warn('hero textures failed', e))

  return () => {
    alive = false
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    document.removeEventListener('visibilitychange', onVis)
    motion.removeEventListener('change', kick)
    canvas.removeEventListener('webglcontextlost', onLost)
  }
}
