import bannerUrl from '../../assets/banner-1600.webp'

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

export const art = new Image()
art.decoding = 'async'
art.src = bannerUrl
export const ready = () => art.complete && art.naturalWidth > 0

// crops in banner-1600 pixels
export const CROP = {
  portrait: [960, 10, 600, 820] as Rect,
  face: [1000, 0, 600, 600] as Rect,
  wide: [600, 0, 1000, 760] as Rect,
  hair: [150, 120, 800, 560] as Rect,
  full: [0, 0, 1600, 843] as Rect,
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
export const out = (k: number) => 1 - Math.pow(1 - k, 3)
export const pulse = (t: number, at: number, len = 0.18) => t >= at && t < at + len
// fades a looping scene in at its start and out before it wraps
export const fade = (t: number, period: number, len = 0.35) => Math.min(seg(t, 0, len), 1 - seg(t, period - len, period))

export function sub(r: Rect, nx: number, ny: number, nw: number, nh: number): Rect {
  return [r[0] + r[2] * nx, r[1] + r[3] * ny, r[2] * nw, r[3] * nh]
}

export function rr(c: Ctx, x: number, y: number, w: number, h: number, r = 6) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
}

export function box(c: Ctx, x: number, y: number, w: number, h: number, o: { r?: number; fill?: string | CanvasGradient; line?: string | null; shadow?: boolean } = {}) {
  const { r = 6, fill = C.p1, line = C.line, shadow = false } = o
  rr(c, x, y, w, h, r)
  if (shadow) {
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.55)'
    c.shadowBlur = 18
    c.shadowOffsetY = 6
    c.fillStyle = fill
    c.fill()
    c.restore()
  } else {
    c.fillStyle = fill
    c.fill()
  }
  if (line) {
    c.strokeStyle = line
    c.lineWidth = 1
    c.stroke()
  }
}

// vertical surface gradient like the app's --grad tokens
export function grad(c: Ctx, y: number, h: number, a = '#2a2a2a', b = '#1f1f1f') {
  const g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  return g
}

type TextOpts = { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; mono?: boolean; base?: CanvasTextBaseline }
export function font(size = 11, weight = 400, mono = false) {
  return `${weight} ${size}px ${mono ? '"IBM Plex Mono", ui-monospace, monospace' : '"IBM Plex Sans", system-ui, sans-serif'}`
}
export function txt(c: Ctx, s: string, x: number, y: number, o: TextOpts = {}) {
  const { size = 11, color = C.text, weight = 400, align = 'left', mono = false, base = 'middle' } = o
  c.font = font(size, weight, mono)
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = base
  c.fillText(s, x, y)
  return c.measureText(s).width
}
export function measure(c: Ctx, s: string, size = 11, weight = 400, mono = false) {
  c.font = font(size, weight, mono)
  return c.measureText(s).width
}

export function icon(c: Ctx, name: string, x: number, y: number, size = 14, color = C.text) {
  c.font = `${size}px "Material Symbols Rounded"`
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(name, x, y)
}

const scratch = document.createElement('canvas')
const sctx = scratch.getContext('2d')!

// draws a crop covering the rect; pix < 1 renders it blocky like an early denoising step
export function img(c: Ctx, crop: Rect, x: number, y: number, w: number, h: number, o: { pix?: number; filter?: string; alpha?: number } = {}) {
  if (!ready()) {
    c.fillStyle = C.p2
    c.fillRect(x, y, w, h)
    return
  }
  let [sx, sy, sw, sh] = crop
  const want = w / h
  if (sw / sh > want) {
    const nw = sh * want
    sx += (sw - nw) / 2
    sw = nw
  } else {
    const nh = sw / want
    sy += (sh - nh) / 2
    sh = nh
  }
  const pix = o.pix ?? 1
  c.save()
  if (o.alpha !== undefined) c.globalAlpha *= o.alpha
  if (o.filter) c.filter = o.filter
  if (pix >= 0.999) {
    c.drawImage(art, sx, sy, sw, sh, x, y, w, h)
  } else {
    const k = 0.03 + 0.5 * pix * pix
    const pw = Math.max(2, Math.round(w * k))
    const ph = Math.max(2, Math.round(h * k))
    scratch.width = pw
    scratch.height = ph
    sctx.drawImage(art, sx, sy, sw, sh, 0, 0, pw, ph)
    c.imageSmoothingEnabled = pix > 0.5
    c.drawImage(scratch, 0, 0, pw, ph, x, y, w, h)
    c.imageSmoothingEnabled = true
    c.filter = 'none'
    noise(c, x, y, w, h, (1 - pix) * 0.55)
  }
  c.restore()
}

// stable grain so denoising reads as noise clearing up
export function noise(c: Ctx, x: number, y: number, w: number, h: number, alpha: number) {
  if (alpha <= 0.01) return
  const s = 5
  c.save()
  for (let j = 0; j < h; j += s) {
    for (let i = 0; i < w; i += s) {
      const n = hash(i * 0.37 + x, j * 0.71 + y)
      c.fillStyle = `rgba(${n > 0.5 ? 255 : 0},${n > 0.5 ? 255 : 0},${n > 0.5 ? 255 : 0},${alpha * Math.abs(n - 0.5) * 1.6})`
      c.fillRect(x + i, y + j, Math.min(s, w - i), Math.min(s, h - j))
    }
  }
  c.restore()
}
export function hash(a: number, b: number) {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return s - Math.floor(s)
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

export function cursor(c: Ctx, x: number, y: number, down = false) {
  c.save()
  c.translate(x, y)
  if (down) {
    c.beginPath()
    c.arc(0, 0, 11, 0, Math.PI * 2)
    c.fillStyle = 'rgba(255,255,255,0.18)'
    c.fill()
  }
  c.scale(down ? 0.92 : 1, down ? 0.92 : 1)
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(0, 15)
  c.lineTo(4, 11.5)
  c.lineTo(7, 17.5)
  c.lineTo(9.5, 16.3)
  c.lineTo(6.6, 10.6)
  c.lineTo(11.5, 10.6)
  c.closePath()
  c.fillStyle = '#fff'
  c.strokeStyle = '#000'
  c.lineWidth = 1.2
  c.fill()
  c.stroke()
  c.restore()
}

// point along a polyline at 0..1 of its length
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
  g.addColorStop(0.6, '#d8d8d8')
  g.addColorStop(1, '#ffffff')
  c.save()
  c.fillStyle = g
  c.shadowColor = 'rgba(255,255,255,0.8)'
  c.shadowBlur = 8
  c.fillRect(x, y, w * k, h)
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
  const iw = o.icon ? size + 4 : 0
  const w = tw + 16 + iw
  box(c, x, y, w, h, { r: 4, fill, line: null })
  if (o.icon) icon(c, o.icon, x + 8 + size / 2, y + h / 2, size + 2, color)
  txt(c, label, x + 8 + iw, y + h / 2 + 0.5, { size, color, weight: 500 })
  return w
}

export function keycap(c: Ctx, label: string, x: number, y: number, down: boolean, w = 34) {
  const h = 30
  const dy = down ? 2 : 0
  if (!down) box(c, x, y + 3, w, h, { r: 6, fill: '#0b0b0b', line: null })
  box(c, x, y + dy, w, h, { r: 6, fill: grad(c, y + dy, h, down ? '#3a3a3a' : '#2e2e2e', down ? '#2a2a2a' : '#222'), line: down ? 'rgba(255,255,255,0.35)' : C.line })
  txt(c, label, x + w / 2, y + dy + h / 2 + 0.5, { size: 11, weight: 500, align: 'center', color: down ? '#fff' : C.muted })
}

// rich text: runs of [text, color]
export function runs(c: Ctx, parts: [string, string][], x: number, y: number, size = 11, mono = false) {
  c.font = font(size, 400, mono)
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  for (const [s, color] of parts) {
    c.fillStyle = color
    c.fillText(s, x, y)
    x += c.measureText(s).width
  }
  return x
}

export function caret(c: Ctx, x: number, y: number, t: number, h = 13) {
  if (Math.floor(t * 2.2) % 2) return
  c.fillStyle = C.text
  c.fillRect(x + 1, y - h / 2, 1.2, h)
}

export function frame(c: Ctx, x: number, y: number, w: number, h: number) {
  box(c, x, y, w, h, { r: 8, fill: C.p1, shadow: true })
}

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
