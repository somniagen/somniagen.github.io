import { C, CROP, bar, box, chip, ease, fade, img, lerp, out, seg, sub, txt, type Rect } from './kit'
import type { Scene } from './index'

// two renders of one seed denoising in lockstep
export const forge: Scene = {
  period: 6.5,
  still: 4.2,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const k = ease(seg(t, 0.4, 3.8))
    const step = Math.round(k * 28)
    const tiles: [string, number][] = [
      ['Forge', 44],
      ['Somnia', 216],
    ]
    for (const [label, x] of tiles) {
      txt(c, label, x, 26, { size: 11, color: C.muted, weight: 500 })
      box(c, x - 1, 39, 142, 206, { r: 6, fill: C.p2 })
      c.save()
      c.beginPath()
      c.roundRect(x, 40, 140, 204, 5)
      c.clip()
      img(c, CROP.portrait, x, 40, 140, 204, { pix: k })
      c.restore()
    }
    const done = seg(t, 3.9, 4.3)
    if (done > 0) {
      c.save()
      c.globalAlpha *= done
      c.beginPath()
      c.arc(200, 142, 13, 0, Math.PI * 2)
      c.fillStyle = C.success
      c.fill()
      txt(c, '=', 200, 141, { size: 17, weight: 600, align: 'center', color: '#0f0f0f' })
      c.restore()
    }
    txt(c, `seed 1506863116   step ${step}/28`, 200, 270, { size: 11, color: C.muted, align: 'center', mono: true })
  },
}

// small render grows into a bigger one and gets refined top to bottom
export const hires: Scene = {
  period: 7,
  still: 5,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const small: Rect = [34, 60, 70, 102]
    const big: Rect = [196, 22, 170, 248]
    const a = seg(t, 0, 0.5)
    c.save()
    c.globalAlpha *= a
    img(c, CROP.portrait, ...small)
    txt(c, '832 \u00d7 1216', small[0] + small[2] / 2, 176, { size: 10, color: C.muted, align: 'center', mono: true })
    c.restore()
    const fly = ease(seg(t, 0.8, 1.8))
    if (fly > 0) {
      const r = small.map((v, i) => lerp(v, big[i], fly)) as Rect
      if (fly < 1) img(c, CROP.portrait, ...r, { filter: 'blur(1px)' })
    }
    if (fly >= 1) {
      const k = ease(seg(t, 1.9, 4.9))
      img(c, CROP.portrait, ...big, { filter: 'blur(3px)' })
      const y = big[1] + big[3] * k
      c.save()
      c.beginPath()
      c.rect(big[0], big[1], big[2], y - big[1])
      c.clip()
      img(c, CROP.portrait, ...big)
      c.restore()
      if (k > 0 && k < 1) {
        c.save()
        c.shadowColor = '#fff'
        c.shadowBlur = 10
        c.fillStyle = 'rgba(255,255,255,0.85)'
        c.fillRect(big[0], y - 1, big[2], 2)
        c.restore()
      }
      txt(c, '1248 \u00d7 1824', big[0] + big[2] / 2, 286, { size: 10, color: C.muted, align: 'center', mono: true })
      txt(c, `Second pass ${Math.round(k * 8)}/8`, 34, 214, { size: 11, color: C.text })
      bar(c, 34, 228, 130, k)
    }
    // arrow
    c.strokeStyle = C.faint
    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(118, 111)
    c.lineTo(178, 111)
    c.lineTo(172, 106)
    c.moveTo(178, 111)
    c.lineTo(172, 116)
    c.stroke()
  },
}

// yolo finds the face, the crop is repainted bigger and pasted back
export const detailer: Scene = {
  period: 7.5,
  still: 5.6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const im: Rect = [24, 30, 240, 240]
    const fn: Rect = [0.45, 0.17, 0.26, 0.36]
    const bb: Rect = [im[0] + im[2] * fn[0], im[1] + im[3] * fn[1], im[2] * fn[2], im[3] * fn[3]]
    const fcrop = sub(CROP.face, ...fn)
    img(c, CROP.face, ...im)
    const pasted = seg(t, 4.8, 5.3)
    // before the detailer the face is soft
    c.save()
    c.beginPath()
    c.rect(...bb)
    c.clip()
    img(c, fcrop, ...bb, { filter: 'blur(2.5px)', alpha: 1 - pasted })
    c.restore()
    const scan = seg(t, 0.5, 1.5)
    if (scan > 0 && scan < 1) {
      const y = im[1] + im[3] * scan
      const g = c.createLinearGradient(0, y - 30, 0, y)
      g.addColorStop(0, 'rgba(255,255,255,0)')
      g.addColorStop(1, 'rgba(255,255,255,0.25)')
      c.fillStyle = g
      c.fillRect(im[0], y - 30, im[2], 30)
    }
    const found = seg(t, 1.5, 1.9)
    if (found > 0) {
      c.save()
      c.globalAlpha *= found
      c.strokeStyle = C.success
      c.lineWidth = 1.5
      c.strokeRect(...bb)
      chip(c, 'face 0.92', bb[0], bb[1] - 20, { size: 9, h: 16, fill: C.success, color: '#0f0f0f' })
      c.restore()
    }
    const zoom = out(seg(t, 2.0, 2.5))
    if (zoom > 0) {
      const z: Rect = [282, 56, 100, 150]
      c.save()
      c.globalAlpha *= zoom
      c.strokeStyle = 'rgba(70,180,126,0.5)'
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(bb[0] + bb[2], bb[1])
      c.lineTo(z[0], z[1])
      c.moveTo(bb[0] + bb[2], bb[1] + bb[3])
      c.lineTo(z[0], z[1] + z[3])
      c.stroke()
      box(c, z[0] - 1, z[1] - 1, z[2] + 2, z[3] + 2, { r: 4, fill: C.p2, shadow: true })
      const k = ease(seg(t, 2.6, 4.6))
      img(c, fcrop, ...z, { filter: 'blur(5px)' })
      c.save()
      c.beginPath()
      c.rect(z[0], z[1], z[2], z[3] * k)
      c.clip()
      img(c, fcrop, ...z)
      c.restore()
      txt(c, k < 1 ? `Detailing ${Math.round(k * 11)}/11` : 'Pasted back', z[0] + z[2] / 2, z[1] + z[3] + 16, { size: 10, color: k < 1 ? C.muted : C.success, align: 'center' })
      c.restore()
    }
  },
}

// full steps vs a run where the cache skips most of the deep work
export const speed: Scene = {
  period: 6.5,
  still: 5.2,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const rows: { label: string; y: number; dur: number; cached: (i: number) => boolean }[] = [
      { label: 'Full steps', y: 62, dur: 4.6, cached: () => false },
      { label: 'Step cache', y: 168, dur: 2.5, cached: (i) => i >= 5 && i < 27 && i % 3 !== 0 },
    ]
    for (const r of rows) {
      const k = seg(t, 0.4, 0.4 + r.dur)
      const n = Math.floor(k * 28)
      txt(c, r.label, 24, r.y, { size: 12, weight: 500 })
      let full = 0
      let skip = 0
      for (let i = 0; i < 28; i++) {
        const x = 24 + i * 9.4
        const cached = r.cached(i)
        if (i < n) cached ? skip++ : full++
        c.beginPath()
        c.roundRect(x, r.y + 16, 6.6, 26, 2)
        if (i < n && !cached) {
          c.fillStyle = C.text
          c.fill()
        } else {
          c.strokeStyle = i < n ? C.muted : C.p4
          c.lineWidth = 1
          c.stroke()
        }
      }
      txt(c, skip ? `${full} full, ${skip} cached` : `${full} full`, 24, r.y + 58, { size: 10, color: C.muted, mono: true })
      img(c, CROP.portrait, 306, r.y - 8, 70, 86, { pix: k })
    }
  },
}

// cells of a cfg x steps sheet filling in one after another
export const grid: Scene = {
  period: 7.5,
  still: 6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const cols = ['4', '6', '8']
    const rowsL = ['20', '28']
    const x0 = 78
    const y0 = 44
    const cw = 92
    const ch = 112
    txt(c, 'CFG', x0, 18, { size: 10, color: C.faint })
    txt(c, 'Steps', 24, 18, { size: 10, color: C.faint })
    cols.forEach((v, i) => txt(c, v, x0 + i * (cw + 8) + cw / 2, 32, { size: 11, color: C.muted, align: 'center', mono: true }))
    rowsL.forEach((v, j) => txt(c, v, 46, y0 + j * (ch + 8) + ch / 2, { size: 11, color: C.muted, align: 'center', mono: true }))
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 3; i++) {
        const n = j * 3 + i
        const k = seg(t, 0.3 + n * 0.8, 1.1 + n * 0.8)
        const x = x0 + i * (cw + 8)
        const y = y0 + j * (ch + 8)
        box(c, x, y, cw, ch, { r: 4, fill: C.p2, line: null })
        if (k > 0) {
          const crop = sub(CROP.portrait, 0.04 * j, 0.02 * j, 0.96, 0.98)
          img(c, crop, x, y, cw, ch, { pix: k, filter: `saturate(${0.55 + i * 0.4}) contrast(${0.92 + i * 0.1}) brightness(${1 + j * 0.05})` })
        }
        if (k > 0 && k < 1) {
          c.strokeStyle = 'rgba(255,255,255,0.7)'
          c.lineWidth = 1.5
          c.strokeRect(x + 0.75, y + 0.75, cw - 1.5, ch - 1.5)
        }
      }
  },
}
