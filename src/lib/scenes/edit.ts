import { C, along, box, swap, checker, chip, click, cursor, ease, fade, geo, icon, img, lerp, measure, out, pic, preview, rr, seg, track, txt, within, type Rect } from './kit'
import type { Scene } from './index'

// tinted fill and edge ring made once from the real hair segmentation
let tint: HTMLCanvasElement | null = null
let ring: HTMLCanvasElement | null = null
// a zigzag scribble laid over the hair, normalized to the visible crop
let stroke: [number, number][] = []
const CROP_H = 1024 / 1536
function scribble(m: HTMLImageElement) {
  const w = 96
  const h = Math.round((w * m.naturalHeight) / m.naturalWidth)
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const x = cv.getContext('2d', { willReadFrequently: true })!
  x.drawImage(m, 0, 0, w, h)
  const d = x.getImageData(0, 0, w, h).data
  const on = (i: number, j: number) => d[(j * w + i) * 4 + 3] > 140
  const maxJ = Math.floor(h * CROP_H)
  let top = -1
  let bot = -1
  for (let j = 0; j < maxJ; j++)
    for (let i = 0; i < w; i++)
      if (on(i, j)) {
        if (top < 0) top = j
        bot = j
        break
      }
  if (top < 0) return
  const rows = 7
  const pts: [number, number][] = []
  for (let r = 0; r < rows; r++) {
    const j = Math.round(top + (bot - top) * (0.1 + (0.72 * r) / (rows - 1)))
    // the widest run of hair on this row
    let best: [number, number] = [0, 0]
    let start = -1
    for (let i = 0; i <= w; i++) {
      const v = i < w && on(i, j)
      if (v && start < 0) start = i
      if (!v && start >= 0) {
        if (i - start > best[1] - best[0]) best = [start, i]
        start = -1
      }
    }
    const inset = (best[1] - best[0]) * 0.18
    const a = (best[0] + inset) / w
    const b = (best[1] - inset) / w
    const y = j / h / CROP_H
    pts.push(r % 2 ? [b, y] : [a, y])
    pts.push(r % 2 ? [a, y + 0.02] : [b, y + 0.02])
  }
  stroke = pts
}
function maskArt() {
  const m = pic('inp_hairmask')
  if (tint || !m.complete || !m.naturalWidth) return
  const make = () => {
    const cv = document.createElement('canvas')
    cv.width = m.naturalWidth
    cv.height = m.naturalHeight
    return [cv, cv.getContext('2d')!] as const
  }
  const [a, ac] = make()
  ac.drawImage(m, 0, 0)
  ac.globalCompositeOperation = 'source-in'
  ac.fillStyle = 'rgba(229,83,75,0.5)'
  ac.fillRect(0, 0, a.width, a.height)
  const [b, bc] = make()
  for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, 2], [-2, 2], [2, -2]]) bc.drawImage(m, dx, dy)
  bc.globalCompositeOperation = 'destination-out'
  bc.drawImage(m, 0, 0)
  bc.globalCompositeOperation = 'source-in'
  bc.fillStyle = '#fff'
  bc.fillRect(0, 0, b.width, b.height)
  tint = a
  ring = b
  scribble(m)
}

export const inpaint: Scene = {
  period: 9,
  still: 6.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    maskArt()
    const im: Rect = [24, 24, 252, 252]
    const crop: Rect = [0, 0, 1, CROP_H]
    img(c, 'inp_base', ...im, { r: 6, crop })
    // the inpaint crop somnia rendered, in the square's space
    const g = geo().inparea
    const area: Rect = [im[0] + im[2] * g[0], im[1] + (im[3] * g[1]) / crop[3], im[2] * g[2], (im[3] * g[3]) / crop[3]]
    const gen = seg(t, 3.6, 5.6)
    const doneK = seg(t, 5.6, 6.0)
    if (gen > 0) {
      c.save()
      rr(c, ...im, 6)
      c.clip()
      c.globalAlpha *= out(seg(t, 3.6, 3.9))
      preview(c, 'p_inp', gen, ...area)
      c.restore()
    }
    if (doneK > 0) img(c, 'inp_pink', ...im, { r: 6, crop, alpha: doneK })
    // the smart brush: a quick scribble on the hair, the selection snaps to its edges live
    const pts = stroke.map(([x, y]): [number, number] => [im[0] + im[2] * x, im[1] + im[3] * y])
    const k = ease(seg(t, 0.5, 2.4))
    const snap = ease(seg(t, 2.4, 2.9))
    const overlay = (1 - seg(t, 3.6, 4.0)) * (1 - doneK)
    const n = 80
    if (pts.length > 1 && k > 0 && tint && ring) {
      const sel = () => {
        img(c, tint!, ...im, { r: 6, crop })
        c.globalAlpha *= 0.55 + 0.35 * Math.sin(t * 5)
        img(c, ring!, ...im, { r: 6, crop })
      }
      c.save()
      c.globalAlpha *= Math.max(overlay, 0)
      if (snap < 1) {
        // live: only the hair near what has been brushed so far
        c.save()
        c.beginPath()
        const reach = 30 + 200 * snap
        for (let i = 0; i <= n * k; i++) {
          const [x, y] = along(pts, i / n)
          c.moveTo(x + reach, y)
          c.arc(x, y, reach, 0, Math.PI * 2)
        }
        c.clip()
        sel()
        c.restore()
        c.save()
        c.globalAlpha *= 0.5 * (1 - snap)
        c.strokeStyle = '#fff'
        c.lineWidth = 2
        c.lineCap = 'round'
        c.lineJoin = 'round'
        c.setLineDash([1, 5])
        c.beginPath()
        for (let i = 0; i <= n * k; i++) {
          const [x, y] = along(pts, i / n)
          i ? c.lineTo(x, y) : c.moveTo(x, y)
        }
        c.stroke()
        c.restore()
      } else sel()
      c.restore()
    }
    if (t > 3.2 && doneK < 1) {
      c.save()
      c.globalAlpha *= out(seg(t, 3.2, 3.5)) * (1 - doneK)
      c.setLineDash([5, 4])
      c.lineDashOffset = -t * 14
      c.strokeStyle = 'rgba(255,255,255,0.75)'
      c.lineWidth = 1
      c.strokeRect(area[0] + 0.5, area[1] + 0.5, area[2] - 1, area[3] - 1)
      c.restore()
    }
    const brushA = 1 - seg(t, 2.4, 2.8)
    if (pts.length > 1 && k > 0 && brushA > 0) {
      const [bx, by] = along(pts, k)
      c.save()
      c.globalAlpha *= brushA
      c.beginPath()
      c.arc(bx, by, 11, 0, Math.PI * 2)
      c.strokeStyle = 'rgba(255,255,255,0.9)'
      c.lineWidth = 1.2
      c.stroke()
      c.beginPath()
      c.arc(bx, by, 1.5, 0, Math.PI * 2)
      c.fillStyle = '#fff'
      c.fill()
      c.restore()
    }
    // side panel
    box(c, 290, 24, 86, 252, { r: 8, fill: C.p1 })
    const tools: [string, string][] = [
      ['brush', 'Brush'],
      ['auto_fix_high', 'Smart'],
      ['center_focus_weak', 'Detect'],
      ['ink_eraser', 'Erase'],
    ]
    tools.forEach(([ic, label], i) => {
      const y = 32 + i * 36
      const on = i === 1
      box(c, 296, y, 74, 30, { r: 6, fill: on ? 'accent' : 'transparent', line: null })
      icon(c, ic, 311, y + 15, 15, on ? '#0f0f0f' : C.muted)
      txt(c, label, 324, y + 15.5, { size: 10, color: on ? '#0f0f0f' : C.muted, weight: on ? 600 : 400 })
    })
    const typed = 'pink hair'.slice(0, Math.floor(seg(t, 2.8, 3.3) * 9))
    box(c, 296, 182, 74, 28, { r: 5, fill: C.p2, line: null })
    txt(c, typed || 'Prompt', 303, 196.5, { size: 10, color: typed ? C.general : C.faint })
    const hot = within(t, 3.4, 3.65)
    box(c, 296, 218, 74, 28, { r: 5, fill: hot ? 'accent-hot' : 'accent', line: null })
    txt(c, gen > 0 && gen < 1 ? `${Math.round(gen * 21)}/21` : 'Generate', 333, 232.5, { size: 10, weight: 600, align: 'center', color: '#0f0f0f' })
    const barA = 1 - seg(t, 5.6, 5.9)
    if (gen > 0 && barA > 0) {
      c.save()
      c.globalAlpha *= barA
      c.fillStyle = C.p4
      c.fillRect(298, 256, 70, 3)
      c.fillStyle = C.text
      c.fillRect(298, 256, 70 * gen, 3)
      c.restore()
    }
    if (t > 2.2) {
      const [cx, cy] = track(t, [
        [2.2, 230, 230],
        [3.0, 333, 236],
        [3.7, 333, 236],
        [4.4, 360, 310],
      ])
      c.save()
      c.globalAlpha *= seg(t, 2.2, 2.5)
      cursor(c, cx, cy, click(t, 3.45))
      c.restore()
    }
  },
}

export const bgremove: Scene = {
  period: 7.5,
  still: 4.2,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const r: Rect = [110, 14, 180, 238]
    const k = ease(seg(t, 1.4, 3.2)) * (1 - ease(seg(t, 5.6, 6.6)))
    img(c, 'a', ...r, { r: 6 })
    const y = r[1] + r[3] * k
    if (k > 0) {
      c.save()
      rr(c, ...r, 6)
      c.clip()
      c.beginPath()
      c.rect(r[0], r[1], r[2], y - r[1])
      c.clip()
      checker(c, ...r, 9)
      img(c, 'a_cut', ...r)
      c.restore()
      // fades at either end of the sweep instead of popping
      const lineA = t < 4.5 ? 1 - seg(t, 3.2, 3.6) : seg(t, 5.6, 5.8) * (1 - seg(t, 6.6, 7.0))
      if (lineA > 0) {
        c.save()
        rr(c, ...r, 6)
        c.clip()
        c.globalAlpha *= lineA
        c.shadowColor = '#fff'
        c.shadowBlur = 12
        c.fillStyle = '#fff'
        c.fillRect(r[0], y - 1, r[2], 2)
        c.restore()
      }
    }
    rr(c, ...r, 6)
    c.strokeStyle = C.line
    c.stroke()
    const label = 'Remove background'
    const bw = measure(c, label, 11, 500) + 40
    const hot = within(t, 0.9, 1.15)
    box(c, 200 - bw / 2, 262, bw, 30, { r: 6, fill: hot ? 'raised-hot' : 'raised', line: null })
    icon(c, 'content_cut', 200 - bw / 2 + 16, 277, 15, C.text)
    txt(c, label, 200 - bw / 2 + 30, 277.5, { size: 11, weight: 500 })
    const [cx, cy] = track(t, [
      [0, 330, 310],
      [0.7, 230, 282],
      [1.4, 230, 282],
      [2.2, 370, 320],
    ])
    cursor(c, cx, cy, click(t, 0.95))
  },
}

export const compare: Scene = {
  period: 7,
  still: 1.2,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const r: Rect = [24, 20, 352, 228]
    const x = r[0] + r[2] * (0.5 + 0.34 * Math.sin((t / this.period) * Math.PI * 2))
    const crop: Rect = [0, 0.05, 1, 0.55]
    img(c, 'a', ...r, { r: 7, crop })
    c.save()
    rr(c, ...r, 7)
    c.clip()
    c.beginPath()
    c.rect(x, r[1], r[0] + r[2] - x, r[3])
    c.clip()
    img(c, 'a_sunset', ...r, { crop })
    c.restore()
    c.fillStyle = '#fff'
    c.fillRect(x - 1, r[1], 2, r[3])
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.5)'
    c.shadowBlur = 8
    c.beginPath()
    c.arc(x, r[1] + r[3] / 2, 15, 0, Math.PI * 2)
    c.fillStyle = '#f2f2f2'
    c.fill()
    c.restore()
    icon(c, 'code', x, r[1] + r[3] / 2, 17, '#0f0f0f')
    chip(c, 'A', r[0] + 8, r[1] + 8, { fill: 'rgba(0,0,0,0.6)' })
    chip(c, 'B', r[0] + r[2] - 30, r[1] + 8, { fill: 'rgba(0,0,0,0.6)' })
    let cx = 24
    for (const [s, col] of [
      ['rain', C.danger],
      ['evening', C.danger],
      ['summer', C.success],
      ['blue sky', C.success],
    ] as [string, string][]) {
      const label = (col === C.danger ? '\u2212 ' : '+ ') + s
      cx += chip(c, label, cx, 260, { color: col, h: 24 }) + 6
    }
  },
}

export const stacks: Scene = {
  period: 7.5,
  still: 4.8,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const tiles = ['a', 'c1', 'b_det', 'c2', 'grid_o_8', 'c3', 'a_sunset', 'var_3']
    const tw = 80
    const th = 104
    const pos = (i: number): [number, number] => [24 + (i % 4) * (tw + 9.3), 26 + Math.floor(i / 4) * (th + 12)]
    const arrivals = [0.8, 1.8, 2.8]
    // how far each variation has settled into the pile, fractional while it lands
    const settle = arrivals.map((a) => out(seg(t, a + 0.5, a + 0.85)))
    const depth = settle.reduce((x, y) => x + y, 0)
    const n = settle.filter((s) => s >= 0.5).length
    for (let i = 0; i < 8; i++) {
      const [x, y] = pos(i)
      if (i === 0)
        for (let l = Math.ceil(Math.min(depth, 3)); l > 0; l--) {
          const k = Math.min(1, depth - l + 1)
          c.save()
          c.globalAlpha *= k
          box(c, x + l * 4 * k, y - l * 4 * k, tw, th, { r: 6, fill: l === 1 ? C.p4 : C.p3 })
          c.restore()
        }
      img(c, tiles[i], x, y, tw, th, { r: 6, crop: i === 5 ? [0.3, 0, 0.5, 1] : [0, 0, 1, 0.8] })
      if (i === 0 && depth > 0) {
        const b = out(Math.min(1, depth))
        // the count pops a little each time it goes up
        const pop = 1 + 0.18 * Math.max(...arrivals.map((a) => Math.sin(Math.PI * seg(t, a + 0.6, a + 0.95))))
        c.save()
        c.globalAlpha *= b
        c.translate(x + tw - 19, y + th - 14)
        c.scale(pop, pop)
        box(c, -15, -10, 30, 20, { r: 5, fill: 'rgba(0,0,0,0.72)', line: null })
        icon(c, 'layers', -6, 0, 12, C.text)
        txt(c, String(Math.max(2, n + 1)), 6, 0.5, { size: 10, weight: 600, align: 'center' })
        c.restore()
      }
    }
    arrivals.forEach((a, j) => {
      const k = ease(seg(t, a, a + 0.85))
      if (k <= 0 || k >= 1) return
      const [x, y] = pos(0)
      const s = lerp(1.25, 1, k)
      const fx = lerp(300, x, k)
      const fy = lerp(260, y, k)
      c.save()
      // fades as it lands so the pile, not a cut, takes over
      c.globalAlpha *= Math.min(1, k * 3) * (1 - seg(k, 0.8, 1))
      c.translate(fx + tw / 2, fy + th / 2)
      c.scale(s, s)
      box(c, -tw / 2, -th / 2, tw, th, { r: 6, fill: C.p2, shadow: true })
      img(c, `var_${j + 1}`, -tw / 2, -th / 2, tw, th, { r: 6, crop: [0, 0, 1, 0.8] })
      c.restore()
    })
    const cap = (m: number) => () => txt(c, `${m} variation${m === 1 ? '' : 's'} filed under the original`, 24, 278, { size: 11, color: C.muted })
    c.save()
    c.globalAlpha *= out(settle[0])
    if (settle[2] > 0) swap(c, settle[2], cap(2), cap(3))
    else if (settle[1] > 0) swap(c, settle[1], cap(1), cap(2))
    else cap(1)()
    c.restore()
  },
}
