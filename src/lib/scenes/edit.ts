import { C, CROP, along, art, box, checker, chip, cursor, ease, fade, icon, img, lerp, measure, out, ready, seg, sub, track, txt, type Rect } from './kit'
import type { Scene } from './index'

export const inpaint: Scene = {
  period: 8.5,
  still: 4.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const im: Rect = [24, 24, 252, 252]
    img(c, CROP.face, ...im)
    // face ellipse in the crop, where the smart brush snaps to
    const cx = im[0] + im[2] * 0.58
    const cy = im[1] + im[3] * 0.36
    const rx = im[2] * 0.1
    const ry = im[3] * 0.16
    const pts: [number, number][] = [
      [cx - 6, cy - ry + 6],
      [cx + 10, cy - ry + 16],
      [cx - 12, cy - 10],
      [cx + 12, cy + 6],
      [cx - 8, cy + 24],
      [cx + 6, cy + ry - 8],
    ]
    const k = seg(t, 0.5, 2.4)
    const snap = ease(seg(t, 2.4, 2.9))
    const gen = seg(t, 3.4, 5.6)
    // generated result inside the render area
    if (gen > 0) {
      c.save()
      c.beginPath()
      c.ellipse(cx, cy, rx + 2, ry + 2, -0.12, 0, Math.PI * 2)
      c.clip()
      const area: Rect = [cx - rx - 14, cy - ry - 14, (rx + 14) * 2, (ry + 14) * 2]
      c.beginPath()
      c.rect(area[0], area[1], area[2], area[3] * gen)
      c.clip()
      img(c, CROP.face, ...im, { filter: 'sepia(0.45) saturate(2.4) hue-rotate(-28deg) brightness(1.04)' })
      c.restore()
    }
    const overlay = 1 - seg(t, 5.6, 6.0)
    if (k > 0 && overlay > 0) {
      c.save()
      c.globalAlpha *= overlay * (gen > 0 ? 0.45 : 1)
      c.fillStyle = 'rgba(229,83,75,0.42)'
      if (snap < 1) {
        c.save()
        c.globalAlpha *= 1 - snap
        c.strokeStyle = 'rgba(229,83,75,0.42)'
        c.lineWidth = 22
        c.lineCap = 'round'
        c.lineJoin = 'round'
        c.beginPath()
        const n = 40
        for (let i = 0; i <= n * k; i++) {
          const [x, y] = along(pts, i / n)
          i ? c.lineTo(x, y) : c.moveTo(x, y)
        }
        c.stroke()
        c.restore()
      }
      if (snap > 0) {
        c.globalAlpha *= snap
        c.beginPath()
        c.ellipse(cx, cy, rx, ry, -0.12, 0, Math.PI * 2)
        c.fill()
        c.setLineDash([4, 3])
        c.lineDashOffset = -t * 12
        c.strokeStyle = '#fff'
        c.lineWidth = 1
        c.stroke()
        c.setLineDash([])
      }
      c.restore()
    }
    if (t > 3.0 && t < 6.0) {
      c.save()
      c.globalAlpha *= out(seg(t, 3.0, 3.3))
      c.setLineDash([5, 4])
      c.strokeStyle = 'rgba(255,255,255,0.6)'
      c.strokeRect(cx - rx - 14, cy - ry - 14, (rx + 14) * 2, (ry + 14) * 2)
      c.setLineDash([])
      c.restore()
    }
    // brush
    if (k > 0 && k < 1) {
      const [bx, by] = along(pts, k)
      c.beginPath()
      c.arc(bx, by, 11, 0, Math.PI * 2)
      c.strokeStyle = '#fff'
      c.lineWidth = 1.2
      c.stroke()
    }
    // tools
    box(c, 290, 24, 86, 252, { r: 8, fill: C.p1 })
    const tools: [string, string][] = [
      ['brush', 'Brush'],
      ['auto_fix_high', 'Smart'],
      ['person_search', 'Detect'],
      ['ink_eraser', 'Erase'],
    ]
    tools.forEach(([ic, label], i) => {
      const y = 36 + i * 40
      const on = i === 1
      box(c, 298, y, 70, 32, { r: 5, fill: on ? '#f2f2f2' : C.p2, line: null })
      icon(c, ic, 314, y + 16, 15, on ? '#0f0f0f' : C.muted)
      txt(c, label, 326, y + 16.5, { size: 10, color: on ? '#0f0f0f' : C.muted, weight: on ? 600 : 400 })
    })
    txt(c, gen > 0 && gen < 1 ? `Step ${Math.round(gen * 12)}/12` : gen >= 1 ? 'Done' : 'Edge snap', 333, 214, { size: 10, color: C.muted, align: 'center' })
    if (gen > 0) {
      c.fillStyle = C.p4
      c.fillRect(300, 228, 66, 3)
      c.fillStyle = C.text
      c.fillRect(300, 228, 66 * gen, 3)
    }
  },
}

// matte from luminance: the banner figure sits on black space
let matte: HTMLCanvasElement | null = null
function cutout(w: number, h: number, crop: Rect) {
  if (matte || !ready()) return matte
  const m = document.createElement('canvas')
  m.width = w
  m.height = h
  const x = m.getContext('2d', { willReadFrequently: true })!
  let [sx, sy, sw, sh] = crop
  const want = w / h
  if (sw / sh > want) {
    sx += (sw - sh * want) / 2
    sw = sh * want
  } else {
    sy += (sh - sw / want) / 2
    sh = sw / want
  }
  x.drawImage(art, sx, sy, sw, sh, 0, 0, w, h)
  const d = x.getImageData(0, 0, w, h)
  for (let i = 0; i < d.data.length; i += 4) {
    const l = (0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2]) / 255
    const a = Math.min(1, Math.max(0, (l - 0.09) / 0.12))
    d.data[i + 3] = a * 255
  }
  x.putImageData(d, 0, 0)
  matte = m
  return m
}

export const bgremove: Scene = {
  period: 7.5,
  still: 4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const r: Rect = [110, 16, 180, 236]
    const crop = sub(CROP.portrait, 0, 0, 1, 1)
    const k = ease(seg(t, 1.3, 3.3)) * (1 - ease(seg(t, 5.4, 6.6)))
    img(c, crop, ...r)
    const y = r[1] + r[3] * k
    if (k > 0) {
      const m = cutout(360, 472, crop)
      c.save()
      c.beginPath()
      c.rect(r[0], r[1], r[2], y - r[1])
      c.clip()
      checker(c, ...r, 9)
      if (m) c.drawImage(m, ...r)
      c.restore()
      if (k < 1) {
        c.save()
        c.shadowColor = '#fff'
        c.shadowBlur = 12
        c.fillStyle = '#fff'
        c.fillRect(r[0], y - 1, r[2], 2)
        c.restore()
      }
    }
    c.strokeStyle = C.line
    c.strokeRect(r[0] + 0.5, r[1] + 0.5, r[2] - 1, r[3] - 1)
    const press = t > 0.9 && t < 1.1
    const bw = measure(c, 'Remove background', 11, 500) + 16
    box(c, 200 - (bw + 18) / 2, 262, bw + 18, 28, { r: 6, fill: press ? C.p4 : C.p3, line: null })
    icon(c, 'content_cut', 200 - bw / 2 + 4, 276, 14, C.text)
    txt(c, 'Remove background', 200 - bw / 2 + 16, 276.5, { size: 11, weight: 500 })
    const [cx, cy] = track(t, [
      [0, 330, 300],
      [0.7, 230, 280],
      [1.4, 230, 280],
      [2.2, 360, 310],
    ])
    cursor(c, cx, cy, press)
  },
}

export const compare: Scene = {
  period: 7,
  still: 1.2,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const r: Rect = [24, 24, 352, 230]
    const x = r[0] + r[2] * (0.5 + 0.32 * Math.sin((t / this.period) * Math.PI * 2))
    c.save()
    c.beginPath()
    c.roundRect(...r, 6)
    c.clip()
    img(c, CROP.wide, ...r)
    c.beginPath()
    c.rect(x, r[1], r[0] + r[2] - x, r[3])
    c.clip()
    img(c, CROP.wide, ...r, { filter: 'saturate(1.6) hue-rotate(-28deg) contrast(1.08)' })
    c.restore()
    c.fillStyle = '#fff'
    c.fillRect(x - 1, r[1], 2, r[3])
    c.beginPath()
    c.arc(x, r[1] + r[3] / 2, 14, 0, Math.PI * 2)
    c.fillStyle = '#f2f2f2'
    c.fill()
    icon(c, 'swap_horiz', x, r[1] + r[3] / 2, 16, '#0f0f0f')
    chip(c, 'A', r[0] + 8, r[1] + 8, { fill: 'rgba(0,0,0,0.6)' })
    chip(c, 'B', r[0] + r[2] - 32, r[1] + 8, { fill: 'rgba(0,0,0,0.6)' })
    let cx = 24
    cx += chip(c, 'CFG 6 \u2192 7', cx, 266, { icon: 'difference', color: C.text }) + 6
    cx += chip(c, 'seed 1506863116', cx, 266, { color: C.muted }) + 6
    chip(c, '+ vibrant', cx, 266, { color: C.general })
  },
}

export const stacks: Scene = {
  period: 7,
  still: 4.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const tiles: Rect[] = [CROP.portrait, sub(CROP.face, 0.4, 0.1, 0.5, 0.7), CROP.hair, sub(CROP.wide, 0.2, 0.1, 0.4, 0.8)]
    const tw = 80
    const th = 104
    const pos = (i: number): [number, number] => [24 + (i % 4) * (tw + 9.3), 30 + Math.floor(i / 4) * (th + 12)]
    const arrivals = [0.8, 1.7, 2.6]
    const n = arrivals.filter((a) => t >= a + 0.6).length
    for (let i = 0; i < 8; i++) {
      const [x, y] = pos(i)
      if (i === 1) {
        for (let l = Math.min(n, 3); l > 0; l--) box(c, x + l * 4, y - l * 4, tw, th, { r: 5, fill: l === 1 ? C.p4 : C.p3 })
      }
      c.save()
      c.beginPath()
      c.roundRect(x, y, tw, th, 5)
      c.clip()
      img(c, tiles[i % 4], x, y, tw, th, { filter: i >= 4 ? 'brightness(0.8)' : undefined })
      c.restore()
      if (i === 1 && n > 0) {
        box(c, x + tw - 30, y + th - 22, 26, 18, { r: 4, fill: 'rgba(0,0,0,0.7)', line: null })
        icon(c, 'layers', x + tw - 22, y + th - 13, 11, C.text)
        txt(c, String(n + 1), x + tw - 13, y + th - 12.5, { size: 9, weight: 600 })
      }
    }
    arrivals.forEach((a, j) => {
      const k = ease(seg(t, a, a + 0.6))
      if (k <= 0 || k >= 1) return
      const [x, y] = pos(1)
      const fx = lerp(420, x, k)
      const fy = lerp(250, y, k)
      c.save()
      c.globalAlpha *= 1 - k * 0.3
      c.beginPath()
      c.roundRect(fx, fy, tw, th, 5)
      c.clip()
      img(c, tiles[1], fx, fy, tw, th, { filter: `hue-rotate(${(j + 1) * 25}deg)` })
      c.restore()
    })
    txt(c, ['Variation', 'Detailer pass', 'Edited in Krita'][Math.max(0, Math.min(2, n - 1))], 24, 276, { size: 11, color: n ? C.muted : 'transparent' })
  },
}
