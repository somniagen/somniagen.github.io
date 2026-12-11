import { C, back, bar, box, chip, ease, fade, geo, icon, img, lerp, out, preview, rr, seg, swap, txt, type Ctx, type Rect } from './kit'
import type { Scene } from './index'

function frameLine(c: Ctx, r: Rect, rad = 6) {
  rr(c, ...r, rad)
  c.strokeStyle = C.line
  c.lineWidth = 1
  c.stroke()
}

// lines from a source box to the panel it is magnified in
function connect(c: Ctx, a: Rect, b: Rect, alpha: number) {
  if (alpha <= 0) return
  c.save()
  c.globalAlpha *= alpha
  c.strokeStyle = 'rgba(255,255,255,0.22)'
  c.lineWidth = 1
  c.beginPath()
  c.moveTo(a[0] + a[2], a[1])
  c.lineTo(b[0], b[1])
  c.moveTo(a[0] + a[2], a[1] + a[3])
  c.lineTo(b[0], b[1] + b[3])
  c.stroke()
  c.restore()
}

// base render with its real previews, then the second pass sharpens a zoomed detail
export const hires: Scene = {
  period: 8.5,
  still: 6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const im: Rect = [24, 40, 125, 187]
    const k = seg(t, 0.2, 2.2)
    preview(c, 'p_a', k, ...im, { r: 6 })
    const fin = seg(t, 2.2, 2.5)
    if (fin > 0) img(c, 'a_base', ...im, { r: 6, alpha: fin })
    frameLine(c, im)
    swap(
      c,
      seg(t, 2.3, 2.6),
      () => txt(c, `Step ${Math.round(k * 8)}/8`, im[0], 248, { size: 10, color: C.muted, mono: true }),
      () => txt(c, '832 \u00d7 1248', im[0], 248, { size: 10, color: C.muted, mono: true }),
    )
    // magnifier over the eyes, crop matches the exported detail
    const e = geo().eyes
    const src: Rect = [im[0] + im[2] * e[0], im[1] + im[3] * e[1], im[2] * e[2], im[3] * e[3]]
    const z = out(seg(t, 2.7, 3.3))
    const panel: Rect = [184, 52, 192, 154]
    if (z > 0) {
      c.save()
      c.globalAlpha *= z
      c.strokeStyle = '#fff'
      c.lineWidth = 1.2
      c.strokeRect(...src)
      connect(c, src, panel, 1)
      c.restore()
      const p: Rect = [lerp(src[0], panel[0], z), lerp(src[1], panel[1], z), lerp(src[2], panel[2], z), lerp(src[3], panel[3], z)]
      box(c, p[0] - 1, p[1] - 1, p[2] + 2, p[3] + 2, { r: 7, fill: C.p2, shadow: true })
      img(c, 'a_face_lo', ...p, { r: 6 })
      const w = ease(seg(t, 3.6, 5.6))
      if (w > 0) {
        c.save()
        rr(c, ...p, 6)
        c.clip()
        const x = p[0] + p[2] * w
        c.beginPath()
        c.rect(p[0], p[1], x - p[0], p[3])
        c.clip()
        img(c, 'a_face_hi', ...p)
        c.restore()
        const lineA = 1 - seg(t, 5.6, 6.0)
        if (lineA > 0) {
          c.save()
          rr(c, ...p, 6)
          c.clip()
          c.globalAlpha *= lineA
          const g = c.createLinearGradient(x - 24, 0, x, 0)
          g.addColorStop(0, 'rgba(255,255,255,0)')
          g.addColorStop(1, 'rgba(255,255,255,0.35)')
          c.fillStyle = g
          c.fillRect(x - 24, p[1], 24, p[3])
          c.fillStyle = '#fff'
          c.fillRect(x - 1.5, p[1], 1.5, p[3])
          c.restore()
        }
      }
      c.save()
      c.globalAlpha *= seg(t, 3.2, 3.5)
      swap(
        c,
        seg(t, 5.55, 5.85),
        () => txt(c, 'Second pass', panel[0], 228, { size: 11, color: C.text, weight: 500 }),
        () => txt(c, '1248 \u00d7 1872', panel[0], 228, { size: 11, color: C.muted, weight: 500, mono: true }),
      )
      txt(c, `${Math.round(w * 8)}/8`, panel[0] + panel[2], 228, { size: 10, color: C.muted, align: 'right', mono: true })
      bar(c, panel[0], 240, panel[2], w, C.text, 3)
      c.restore()
    }
  },
}

// yolo finds the face, the crop is repainted bigger and pasted back
export const detailer: Scene = {
  period: 8.5,
  still: 6.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const im: Rect = [24, 22, 171, 256]
    const pasted = seg(t, 5.2, 5.7)
    img(c, 'b', ...im, { r: 6 })
    if (pasted > 0) img(c, 'b_det', ...im, { r: 6, alpha: pasted })
    frameLine(c, im)
    // the scan line reaches the bottom, then fades instead of vanishing
    const scan = ease(seg(t, 0.5, 1.5))
    const scanA = 1 - seg(t, 1.5, 1.9)
    if (scan > 0 && scanA > 0) {
      const y = im[1] + im[3] * scan
      c.save()
      rr(c, ...im, 6)
      c.clip()
      c.globalAlpha *= scanA
      const g = c.createLinearGradient(0, y - 40, 0, y)
      g.addColorStop(0, 'rgba(70,180,126,0)')
      g.addColorStop(1, 'rgba(70,180,126,0.3)')
      c.fillStyle = g
      c.fillRect(im[0], y - 40, im[2], 40)
      c.fillStyle = C.success
      c.fillRect(im[0], y - 1.5, im[2], 1.5)
      c.restore()
    }
    // the crop the detailer renders, from its progress region
    const d = geo().bface
    const bb: Rect = [im[0] + im[2] * d[0], im[1] + im[3] * d[1], im[2] * d[2], im[3] * d[3]]
    // the padded region somnia renders, same aspect as the panel so nothing stretches in flight
    const q = geo().bcrop
    const crop: Rect = [im[0] + im[2] * q[0], im[1] + im[3] * q[1], im[2] * q[2], im[3] * q[3]]
    const found = out(seg(t, 1.4, 1.8))
    if (found > 0 && t < 2.4) {
      c.save()
      // gone once the crop flies out to be repainted
      c.globalAlpha *= found * (1 - out(seg(t, 2.0, 2.4)))
      c.strokeStyle = C.success
      c.lineWidth = 1.5
      c.strokeRect(...bb)
      chip(c, `face ${(geo() as unknown as { bscore?: number }).bscore?.toFixed(2) ?? '0.84'}`, bb[0] - 6, bb[1] - 22, { size: 9, h: 17, fill: C.success, color: '#0f0f0f' })
      c.restore()
    }
    const z = out(seg(t, 1.9, 2.5))
    if (z > 0) {
      const panel: Rect = [220, 64, 156, 112]
      connect(c, crop, panel, z)
      const p: Rect = [lerp(crop[0], panel[0], z), lerp(crop[1], panel[1], z), lerp(crop[2], panel[2], z), lerp(crop[3], panel[3], z)]
      box(c, p[0] - 1, p[1] - 1, p[2] + 2, p[3] + 2, { r: 7, fill: C.p2, shadow: true })
      img(c, 'b_face_lo', ...p, { r: 6 })
      // the repaint sweeps across the crop as the detailer steps run
      const k = seg(t, 2.6, 4.6)
      const w = ease(k)
      if (w > 0) {
        c.save()
        rr(c, ...p, 6)
        c.clip()
        const x = p[0] + p[2] * w
        c.save()
        c.beginPath()
        c.rect(p[0], p[1], x - p[0], p[3])
        c.clip()
        img(c, 'b_face_hi', ...p)
        c.restore()
        c.globalAlpha *= 1 - seg(t, 4.6, 5.0)
        const g = c.createLinearGradient(x - 24, 0, x, 0)
        g.addColorStop(0, 'rgba(255,255,255,0)')
        g.addColorStop(1, 'rgba(255,255,255,0.35)')
        c.fillStyle = g
        c.fillRect(x - 24, p[1], 24, p[3])
        c.fillStyle = '#fff'
        c.fillRect(x - 1.5, p[1], 1.5, p[3])
        c.restore()
      }
      const ly = panel[1] + panel[3] + 18
      c.save()
      c.globalAlpha *= seg(t, 2.4, 2.7) * (1 - seg(t, 5.0, 5.2))
      swap(
        c,
        seg(t, 4.55, 4.85),
        () => txt(c, `Detailing ${Math.round(k * 8)}/8`, panel[0], ly, { size: 11, color: C.text, weight: 500 }),
        () => txt(c, 'Done', panel[0], ly, { size: 11, color: C.muted, weight: 500 }),
      )
      const barA = 1 - seg(t, 4.6, 4.9)
      if (barA > 0) {
        c.globalAlpha *= barA
        bar(c, panel[0], ly + 12, panel[2], k, C.text, 3)
      }
      c.restore()
      const said = out(seg(t, 5.25, 5.55))
      if (said > 0) {
        c.save()
        c.globalAlpha *= said
        c.translate(0, 4 * (1 - said))
        icon(c, 'check_circle', panel[0] + 7, ly, 15, C.success)
        txt(c, 'Pasted back', panel[0] + 19, ly + 0.5, { size: 11, color: C.success, weight: 500 })
        c.restore()
      }
    }
    // the repainted face lands back in the full image
    const pulse = seg(t, 5.2, 6.2)
    if (pulse > 0 && pulse < 1) {
      const g = 2 + 8 * out(pulse)
      c.save()
      c.globalAlpha *= (1 - pulse) * 0.9
      c.strokeStyle = C.success
      c.lineWidth = 1.5
      rr(c, bb[0] - g, bb[1] - g, bb[2] + 2 * g, bb[3] + 2 * g, 3 + g / 2)
      c.stroke()
      c.restore()
    }
  },
}

export const grid: Scene = {
  period: 8,
  still: 6.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const cols = ['f', 'm', 'o']
    const names: Record<string, string> = { f: 'Pastel Wash', m: 'Clean Cel', o: 'Painterly' }
    const rows = [4, 8]
    const x0 = 74
    const y0 = 40
    const cw = 92
    const ch = 112
    txt(c, 'LoRA', x0 - 10, 20, { size: 10, color: C.faint, align: 'right' })
    txt(c, 'Steps', 24, 40 + ch + 4, { size: 10, color: C.faint })
    cols.forEach((v, i) => txt(c, names[v], x0 + i * (cw + 8) + cw / 2, 20, { size: 11, color: C.lora, align: 'center' }))
    rows.forEach((v, j) => txt(c, String(v), 44, y0 + j * (ch + 8) + ch / 2, { size: 11, color: C.muted, align: 'center', mono: true }))
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 3; i++) {
        const n = j * 3 + i
        const a = 0.3 + n * 0.85
        const k = seg(t, a, a + 0.75)
        const x = x0 + i * (cw + 8)
        const y = y0 + j * (ch + 8)
        box(c, x, y, cw, ch, { r: 5, fill: C.p2, line: null })
        const name = `grid_${cols[i]}_${rows[j]}`
        const shown = out(seg(t, a + 0.75, a + 1.05))
        if (k > 0 && shown < 1) {
          c.save()
          c.globalAlpha *= out(seg(t, a, a + 0.2)) * (1 - shown)
          rr(c, x + 0.5, y + 0.5, cw - 1, ch - 1, 5)
          c.strokeStyle = 'rgba(255,255,255,0.45)'
          c.lineWidth = 1
          c.stroke()
          bar(c, x + 12, y + ch / 2 - 1.5, cw - 24, k, C.text, 3)
          c.restore()
        }
        if (shown > 0) {
          c.save()
          c.globalAlpha *= shown
          c.translate(x + cw / 2, y + ch / 2)
          c.scale(0.96 + 0.04 * shown, 0.96 + 0.04 * shown)
          img(c, name, -cw / 2, -ch / 2, cw, ch, { r: 5, crop: [0, 0, 1, 0.82] })
          c.restore()
        }
      }
  },
}

// full steps vs a run where the cache skips most of the deep work
export const speed: Scene = {
  period: 7,
  still: 5.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const rows: { label: string; y: number; dur: number; cached: (i: number) => boolean }[] = [
      { label: 'Full steps', y: 40, dur: 4.6, cached: () => false },
      { label: 'Step cache', y: 168, dur: 2.4, cached: (i) => i >= 5 && i < 27 && i % 3 !== 0 },
    ]
    for (const r of rows) {
      const k = seg(t, 0.4, 0.4 + r.dur)
      const n = Math.floor(k * 28)
      txt(c, r.label, 24, r.y, { size: 12, weight: 500 })
      let full = 0
      let skip = 0
      for (let i = 0; i < 28; i++) {
        const x = 24 + i * 8.8
        const cached = r.cached(i)
        if (i < n) cached ? skip++ : full++
        rr(c, x, r.y + 16, 6, 30, 2)
        if (i < n && !cached) {
          c.fillStyle = C.text
          c.fill()
        } else if (i < n) {
          c.fillStyle = C.p4
          c.fill()
        } else {
          c.strokeStyle = C.p3
          c.lineWidth = 1
          c.stroke()
        }
      }
      txt(c, skip ? `${full} full, ${skip} cached` : `${full} full`, 24, r.y + 64, { size: 10, color: C.muted, mono: true })
      txt(c, `${(k * r.dur * 1.6).toFixed(1)}s`, 268, r.y + 64, { size: 10, color: k >= 1 ? C.text : C.muted, align: 'right', mono: true })
      const im: Rect = [300, r.y - 10, 76, 110]
      preview(c, 'p_ill', k, ...im, { r: 5 })
      if (k >= 1) img(c, 'ill', ...im, { r: 5, alpha: seg(t, 0.4 + r.dur, 0.7 + r.dur) })
    }
  },
}

// forge's image next to somnia rendering the same seed with live previews
export const forge: Scene = {
  period: 7,
  still: 4.6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const k = seg(t, 0.4, 3.6)
    const tiles: [string, number][] = [
      ['Forge', 44],
      ['Somnia', 216],
    ]
    tiles.forEach(([label, x], i) => {
      const r: Rect = [x, 40, 140, 204]
      txt(c, label, x, 24, { size: 11, color: C.muted, weight: 500 })
      box(c, ...r, { r: 6, fill: C.p2, line: null })
      if (i === 0) img(c, 'ill', ...r, { r: 6, alpha: out(seg(t, 0.2, 0.7)) })
      else {
        preview(c, 'p_ill', k, ...r, { r: 6 })
        if (k >= 1) img(c, 'ill', ...r, { r: 6, alpha: seg(t, 3.6, 3.9) })
      }
      frameLine(c, r)
    })
    const done = out(seg(t, 3.9, 4.3))
    if (done > 0) {
      c.save()
      c.globalAlpha *= done
      c.translate(200, 142)
      const pop = back(seg(t, 3.9, 4.45))
      c.scale(pop, pop)
      c.beginPath()
      c.arc(0, 0, 14, 0, Math.PI * 2)
      c.fillStyle = C.success
      c.fill()
      icon(c, 'check', 0, 0, 18, '#0f0f0f')
      c.restore()
    }
    swap(
      c,
      seg(t, 3.55, 3.85),
      () => txt(c, `seed 4242   step ${Math.round(k * 28)}/28`, 200, 270, { size: 11, color: C.muted, align: 'center', mono: true }),
      () => txt(c, 'seed 4242   same image', 200, 270, { size: 11, color: C.text, align: 'center', mono: true }),
    )
  },
}
