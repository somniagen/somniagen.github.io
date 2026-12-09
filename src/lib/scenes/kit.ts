// scenes draw in a fixed 400x300 space, scaled to the card
export const W = 400
export const H = 300

export const C = {
  bg: '#101010',
  p1: '#171717',
  p2: '#1f1f1f',
  p3: '#292929',
  p4: '#343434',
  line: 'rgba(255,255,255,0.09)',
  text: '#f2f2f2',
  muted: '#a0a0a0',
  faint: '#6a6a6a',
  general: '#7fa8d8',
  artist: '#d98a8a',
  character: '#6fbf86',
  copyright: '#b393d6',
  lora: '#d99a6a',
  danger: '#e5534b',
  warn: '#d9a441',
  success: '#46b47e',
}

export type Ctx = CanvasRenderingContext2D
export type Rect = [number, number, number, number]

// example renders made with somnia, see src/assets/ex
const urls = import.meta.glob('../../assets/ex/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const metas = import.meta.glob('../../assets/ex/*.json', { eager: true, import: 'default' }) as Record<string, StripMeta>
const pics = new Map<string, HTMLImageElement>()

interface StripMeta {
  n: number
  w: number
  h: number
  frames: { phase: string; step: number; total: number; region?: { x: number; y: number; w: number; h: number } | null }[]
}

export function pic(name: string) {
  let im = pics.get(name)
  if (!im) {
    im = new Image()
    im.decoding = 'async'
    im.src = urls[`../../assets/ex/${name}.webp`]
    pics.set(name, im)
  }
  return im
}
export const meta = (name: string) => metas[`../../assets/ex/${name}.json`]
const ok = (im: HTMLImageElement) => im.complete && im.naturalWidth > 0
export function loadAll(names: string[]) {
  return Promise.all(names.map((n) => pic(n).decode().catch(() => {})))
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
export const out = (k: number) => 1 - Math.pow(1 - k, 3)
export const back = (k: number) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)
// fades a looping scene in at its start and out before it wraps
export const fade = (t: number, period: number, len = 0.4) => Math.min(seg(t, 0, len), 1 - seg(t, period - len, period))
export const within = (t: number, a: number, b: number) => t >= a && t < b

export function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[] = 6) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
}

export function box(c: Ctx, x: number, y: number, w: number, h: number, o: { r?: number | number[]; fill?: string | CanvasGradient; line?: string | null; shadow?: boolean } = {}) {
  const { r = 6, fill = C.p1, line = C.line, shadow = false } = o
  rr(c, x, y, w, h, r)
  c.save()
  if (shadow) {
    c.shadowColor = 'rgba(0,0,0,0.55)'
    c.shadowBlur = 20
    c.shadowOffsetY = 8
  }
  c.fillStyle = fill
  c.fill()
  c.restore()
  if (line) {
    c.strokeStyle = line
    c.lineWidth = 1
    c.stroke()
  }
}

export function grad(c: Ctx, y: number, h: number, a = '#2a2a2a', b = '#1f1f1f') {
  const g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  return g
}

type TextOpts = { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; mono?: boolean }
export function font(size = 11, weight = 400, mono = false) {
  return `${weight} ${size}px ${mono ? 'ui-monospace, "Cascadia Mono", Menlo, monospace' : '"IBM Plex Sans", system-ui, sans-serif'}`
}
export function txt(c: Ctx, s: string, x: number, y: number, o: TextOpts = {}) {
  const { size = 11, color = C.text, weight = 400, align = 'left', mono = false } = o
  c.font = font(size, weight, mono)
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(s, x, y)
  return c.measureText(s).width
}
export function measure(c: Ctx, s: string, size = 11, weight = 400, mono = false) {
  c.font = font(size, weight, mono)
  return c.measureText(s).width
}

// glyphs sit off center with a middle baseline, so center on the measured ink box
export function icon(c: Ctx, name: string, x: number, y: number, size = 14, color = C.text) {
  c.font = `${size}px "Material Symbols Rounded"`
  c.fillStyle = color
  c.textAlign = 'left'
  c.textBaseline = 'alphabetic'
  const m = c.measureText(name)
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
  c.fillText(name, x - w / 2 + m.actualBoundingBoxLeft, y + h / 2 - m.actualBoundingBoxDescent)
}

// draws an image covering the rect, crop in 0..1 of the source
export function img(c: Ctx, src: string | HTMLImageElement | HTMLCanvasElement, x: number, y: number, w: number, h: number, o: { crop?: Rect; filter?: string; alpha?: number; r?: number | number[] } = {}) {
  const im = typeof src === 'string' ? pic(src) : src
  const iw = im instanceof HTMLImageElement ? im.naturalWidth : im.width
  const ih = im instanceof HTMLImageElement ? im.naturalHeight : im.height
  c.save()
  if (o.r !== undefined) {
    rr(c, x, y, w, h, o.r)
    c.clip()
  }
  if (!iw || (im instanceof HTMLImageElement && !ok(im))) {
    c.fillStyle = C.p2
    c.fillRect(x, y, w, h)
    c.restore()
    return
  }
  const [nx, ny, nw, nh] = o.crop ?? [0, 0, 1, 1]
  let sx = nx * iw
  let sy = ny * ih
  let sw = nw * iw
  let sh = nh * ih
  const want = w / h
  if (sw / sh > want) {
    sx += (sw - sh * want) / 2
    sw = sh * want
  } else {
    sy += (sh - sw / want) / 2
    sh = sw / want
  }
  if (o.alpha !== undefined) c.globalAlpha *= o.alpha
  if (o.filter) c.filter = o.filter
  c.drawImage(im, sx, sy, sw, sh, x, y, w, h)
  c.restore()
}

// real latent previews recorded from somnia, packed side by side in a strip
export function preview(c: Ctx, name: string, k: number, x: number, y: number, w: number, h: number, o: { crop?: Rect; r?: number | number[] } = {}) {
  const m = meta(name)
  const im = pic(name)
  if (!m || !ok(im)) {
    c.fillStyle = C.p2
    c.fillRect(x, y, w, h)
    return
  }
  const f = clamp01(k) * (m.n - 1)
  const i = Math.floor(f)
  const draw = (j: number, alpha: number) => {
    const fw = im.naturalWidth / m.n
    const [nx, ny, nw, nh] = o.crop ?? [0, 0, 1, 1]
    const fake = { naturalWidth: fw, naturalHeight: im.naturalHeight }
    let sx = nx * fake.naturalWidth
    let sy = ny * fake.naturalHeight
    let sw = nw * fake.naturalWidth
    let sh = nh * fake.naturalHeight
    const want = w / h
    if (sw / sh > want) {
      sx += (sw - sh * want) / 2
      sw = sh * want
    } else {
      sy += (sh - sw / want) / 2
      sh = sw / want
    }
    c.save()
    if (o.r !== undefined) {
      rr(c, x, y, w, h, o.r)
      c.clip()
    }
    c.globalAlpha *= alpha
    c.drawImage(im, j * fw + sx, sy, sw, sh, x, y, w, h)
    c.restore()
  }
  draw(i, 1)
  if (i < m.n - 1 && f > i) draw(i + 1, f - i)
}

export function checker(c: Ctx, x: number, y: number, w: number, h: number, s = 8) {
  c.save()
  rr(c, x, y, w, h, 0)
  c.clip()
  c.fillStyle = C.p2
  c.fillRect(x, y, w, h)
  c.fillStyle = C.p4
  for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) if ((i + j) % 2) c.fillRect(x + i * s, y + j * s, s, s)
  c.restore()
}

// pointer with a soft shadow; press draws a ring that grows out
export function cursor(c: Ctx, x: number, y: number, press = -1) {
  c.save()
  if (press >= 0 && press < 1) {
    c.beginPath()
    c.arc(x, y, 6 + press * 14, 0, Math.PI * 2)
    c.strokeStyle = `rgba(255,255,255,${0.5 * (1 - press)})`
    c.lineWidth = 2
    c.stroke()
  }
  c.translate(x, y)
  const s = press >= 0 && press < 0.35 ? 0.9 : 1
  c.scale(s, s)
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(0, 16.5)
  c.lineTo(3.9, 12.9)
  c.lineTo(6.6, 18.9)
  c.quadraticCurveTo(7.1, 19.9, 8.1, 19.4)
  c.lineTo(9.4, 18.8)
  c.quadraticCurveTo(10.3, 18.3, 9.9, 17.4)
  c.lineTo(7.3, 11.6)
  c.lineTo(12.2, 11.6)
  c.closePath()
  c.shadowColor = 'rgba(0,0,0,0.5)'
  c.shadowBlur = 5
  c.shadowOffsetY = 1.5
  c.fillStyle = '#111'
  c.fill()
  c.shadowColor = 'transparent'
  c.lineJoin = 'round'
  c.strokeStyle = '#fff'
  c.lineWidth = 1.6
  c.stroke()
  c.restore()
}
// 0..1 ring progress for a click at time `at`
export const click = (t: number, at: number, len = 0.45) => (t >= at && t < at + len ? (t - at) / len : -1)

// cursor keyframes [time, x, y], eased between
export function track(t: number, keys: [number, number, number][]): [number, number] {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]]
  for (let i = 1; i < keys.length; i++) {
    const [ta, xa, ya] = keys[i - 1]
    const [tb, xb, yb] = keys[i]
    if (t <= tb) {
      const f = ease((t - ta) / (tb - ta || 1))
      return [lerp(xa, xb, f), lerp(ya, yb, f)]
    }
  }
  const l = keys[keys.length - 1]
  return [l[1], l[2]]
}

export function along(pts: [number, number][], k: number): [number, number] {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  let d = clamp01(k) * lens.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const f = lens[i] ? Math.min(1, d / lens[i]) : 0
      return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]
    }
    d -= lens[i]
  }
  return pts[pts.length - 1]
}

// the app's glowing progress bar
export function glowBar(c: Ctx, x: number, y: number, w: number, k: number, h = 2) {
  c.fillStyle = 'rgba(255,255,255,0.08)'
  c.fillRect(x, y, w, h)
  if (k <= 0) return
  const g = c.createLinearGradient(x, 0, x + w * k, 0)
  g.addColorStop(0, 'rgba(255,255,255,0.15)')
  g.addColorStop(0.7, '#d8d8d8')
  g.addColorStop(1, '#ffffff')
  c.save()
  c.fillStyle = g
  c.shadowColor = 'rgba(255,255,255,0.9)'
  c.shadowBlur = 8
  c.fillRect(x, y, w * clamp01(k), h)
  c.restore()
}

export function bar(c: Ctx, x: number, y: number, w: number, k: number, color = C.text, h = 4) {
  rr(c, x, y, w, h, h / 2)
  c.fillStyle = C.p4
  c.fill()
  if (k > 0) {
    rr(c, x, y, Math.max(h, w * clamp01(k)), h, h / 2)
    c.fillStyle = color
    c.fill()
  }
}

export function chip(c: Ctx, label: string, x: number, y: number, o: { color?: string; fill?: string; size?: number; icon?: string; h?: number } = {}) {
  const { color = C.text, fill = C.p3, size = 10, h = 20 } = o
  const tw = measure(c, label, size, 500)
  const iw = o.icon ? size + 5 : 0
  const w = tw + 16 + iw
  box(c, x, y, w, h, { r: 4, fill, line: null })
  if (o.icon) icon(c, o.icon, x + 8 + size / 2, y + h / 2, size + 2, color)
  txt(c, label, x + 8 + iw, y + h / 2 + 0.5, { size, color, weight: 500 })
  return w
}

function keyface(c: Ctx, down: boolean, path: () => void, y: number, h: number) {
  c.save()
  path()
  c.fillStyle = '#0a0a0a'
  if (!down) {
    c.translate(0, 3)
    path()
    c.fill()
    c.translate(0, -3)
  }
  c.translate(0, down ? 2 : 0)
  path()
  c.fillStyle = grad(c, y, h, down ? '#3c3c3c' : '#303030', down ? '#2a2a2a' : '#232323')
  c.fill()
  c.strokeStyle = down ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.1)'
  c.lineWidth = 1
  c.stroke()
  c.restore()
}

export function keycap(c: Ctx, label: string, x: number, y: number, down: boolean, w = 34, h = 32) {
  keyface(c, down, () => rr(c, x, y, w, h, 6), y, h)
  const dy = down ? 2 : 0
  if (label.startsWith('icon:')) icon(c, label.slice(5), x + w / 2, y + dy + h / 2, 15, down ? '#fff' : C.muted)
  else txt(c, label, x + w / 2, y + dy + h / 2 + 0.5, { size: 11, weight: 500, align: 'center', color: down ? '#fff' : C.muted })
}

// iso enter: wide top row, narrower lower half reaching into the row below
export function isoEnter(c: Ctx, x: number, y: number, down: boolean, s = 1) {
  const tw = 58 * s
  const bw = 46 * s
  const h1 = 32 * s
  const h2 = 70 * s
  const r = 6 * s
  const path = () => {
    c.beginPath()
    c.moveTo(x + r, y)
    c.arcTo(x + tw, y, x + tw, y + h2, r)
    c.arcTo(x + tw, y + h2, x + tw - bw, y + h2, r)
    c.arcTo(x + tw - bw, y + h2, x + tw - bw, y + h1, r)
    c.arcTo(x + tw - bw, y + h1, x, y + h1, r)
    c.arcTo(x, y + h1, x, y, r)
    c.arcTo(x, y, x + tw, y, r)
    c.closePath()
  }
  keyface(c, down, path, y, h2)
  icon(c, 'keyboard_return', x + tw - bw / 2, y + (down ? 2 : 0) + h1 * 0.95, 17 * s, down ? '#fff' : C.muted)
}

export function caret(c: Ctx, x: number, y: number, t: number, h = 14) {
  if (Math.floor(t * 2.2) % 2) return
  c.fillStyle = C.text
  c.fillRect(x + 1, y - h / 2, 1.2, h)
}

// colored runs wrapped inside a width, breaking between runs or at spaces
export function flow(c: Ctx, parts: [string, string][], x: number, y: number, maxW: number, o: { size?: number; lh?: number } = {}): [number, number] {
  const size = o.size ?? 12
  const lh = o.lh ?? size * 1.6
  c.font = font(size)
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  let cx = x
  let cy = y
  for (const [s, color] of parts) {
    for (const word of s.split(/(?<=\s)/)) {
      const w = c.measureText(word).width
      if (cx + w > x + maxW && cx > x && word.trim()) {
        cx = x
        cy += lh
      }
      c.fillStyle = color
      c.fillText(word, cx, cy)
      cx += w
    }
  }
  return [cx, cy]
}

// desktop monitor with a stand; returns the screen rect
export function monitor(c: Ctx, x: number, y: number, w: number, h: number): Rect {
  const neckW = w * 0.14
  c.save()
  c.fillStyle = grad(c, y + h, 34, '#2a2a2a', '#141414')
  c.beginPath()
  c.moveTo(x + w / 2 - neckW / 2, y + h)
  c.lineTo(x + w / 2 + neckW / 2, y + h)
  c.lineTo(x + w / 2 + neckW * 0.6, y + h + 26)
  c.lineTo(x + w / 2 - neckW * 0.6, y + h + 26)
  c.closePath()
  c.fill()
  rr(c, x + w / 2 - w * 0.19, y + h + 24, w * 0.38, 7, 3.5)
  c.fillStyle = grad(c, y + h + 24, 7, '#333', '#1a1a1a')
  c.fill()
  c.restore()
  box(c, x, y, w, h, { r: 9, fill: grad(c, y, h, '#262626', '#161616'), line: 'rgba(255,255,255,0.14)', shadow: true })
  const s: Rect = [x + 7, y + 7, w - 14, h - 14]
  c.fillStyle = '#050505'
  rr(c, ...s, 4)
  c.fill()
  return s
}

// phone with a rounded body, side buttons and an island; returns the screen rect
export function phone(c: Ctx, x: number, y: number, w: number, h: number): Rect {
  const r = w * 0.19
  c.fillStyle = '#2b2b2b'
  rr(c, x - 1.5, y + h * 0.2, 3, h * 0.1, 1.5)
  c.fill()
  rr(c, x + w - 1.5, y + h * 0.26, 3, h * 0.16, 1.5)
  c.fill()
  const rim = c.createLinearGradient(x, y, x + w, y + h)
  rim.addColorStop(0, '#4a4a4a')
  rim.addColorStop(0.5, '#1c1c1c')
  rim.addColorStop(1, '#3a3a3a')
  box(c, x, y, w, h, { r, fill: rim, line: null, shadow: true })
  box(c, x + 2, y + 2, w - 4, h - 4, { r: r - 2, fill: '#030303', line: null })
  const s: Rect = [x + 5, y + 5, w - 10, h - 10]
  return s
}
export function island(c: Ctx, s: Rect) {
  rr(c, s[0] + s[2] / 2 - s[2] * 0.16, s[1] + 5, s[2] * 0.32, 8, 4)
  c.fillStyle = '#000'
  c.fill()
}
export function glass(c: Ctx, s: Rect, r: number) {
  c.save()
  rr(c, ...s, r)
  c.clip()
  const g = c.createLinearGradient(s[0], s[1], s[0] + s[2], s[1] + s[3])
  g.addColorStop(0, 'rgba(255,255,255,0.07)')
  g.addColorStop(0.35, 'rgba(255,255,255,0)')
  c.fillStyle = g
  c.fillRect(...s)
  c.restore()
}

// crops measured on the renders (normalized), written by the export script
export const geo = () => (metas['../../assets/ex/geo.json'] ?? { eyes: [0.35, 0.2, 0.3, 0.16], area: [0.1, 0, 0.8, 0.55], det: [0.4, 0.25, 0.15, 0.1], face: [0.4, 0.1, 0.2, 0.2], bface: [0.43, 0.48, 0.08, 0.05] }) as unknown as Record<'eyes' | 'area' | 'det' | 'face' | 'bface', Rect>
