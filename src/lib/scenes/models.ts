import { C, CROP, bar, box, chip, cursor, ease, fade, icon, img, lerp, out, seg, sub, track, txt, type Rect } from './kit'
import type { Scene } from './index'

const cards: { crop: Rect; name: string; base: string; filter?: string }[] = [
  { crop: sub(CROP.portrait, 0.05, 0.05, 0.9, 0.7), name: 'velina airgid', base: 'Illustrious' },
  { crop: CROP.hair, name: 'galaxy hair', base: 'Illustrious', filter: 'hue-rotate(40deg) saturate(1.3)' },
  { crop: sub(CROP.face, 0.3, 0.1, 0.6, 0.8), name: 'soft lineart', base: 'NoobAI', filter: 'grayscale(0.6) contrast(1.2)' },
]

export const browse: Scene = {
  period: 8,
  still: 4.8,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    box(c, 24, 16, 226, 28, { r: 6, fill: C.p2, line: null })
    icon(c, 'search', 40, 30, 15, C.faint)
    const q = 'velina'.slice(0, Math.floor(seg(t, 0.2, 0.8) * 6))
    txt(c, q || 'Search models', 54, 30.5, { size: 11, color: q ? C.text : C.faint })
    chip(c, 'LoRA', 258, 20, { fill: C.p3 })
    chip(c, 'Illustrious', 306, 20, { fill: C.p3 })
    cards.forEach((m, i) => {
      const x = 24 + i * 120
      const y = 56
      box(c, x, y, 112, 170, { r: 6, fill: C.p2 })
      c.save()
      c.beginPath()
      c.roundRect(x, y, 112, 128, [6, 6, 0, 0])
      c.clip()
      img(c, m.crop, x, y, 112, 128, { filter: m.filter })
      c.restore()
      txt(c, m.name, x + 8, y + 142, { size: 11, weight: 500 })
      txt(c, m.base, x + 8, y + 158, { size: 9, color: C.faint })
      if (i === 0) {
        const k = seg(t, 1.9, 4.4)
        if (k <= 0) {
          box(c, x + 82, y + 98, 24, 24, { r: 5, fill: t > 1.7 && t < 1.9 ? '#cfcfcf' : '#f2f2f2', line: null })
          icon(c, 'download', x + 94, y + 110, 15, '#0f0f0f')
        } else if (k < 1) {
          box(c, x + 6, y + 106, 100, 18, { r: 4, fill: 'rgba(0,0,0,0.65)', line: null })
          bar(c, x + 12, y + 113, 64, k, C.text, 3)
          txt(c, '61 MB/s', x + 102, y + 115, { size: 8, color: C.muted, align: 'right', mono: true })
        } else {
          box(c, x + 6, y + 6, 70, 18, { r: 4, fill: C.success, line: null })
          icon(c, 'check', x + 16, y + 15, 12, '#0f0f0f')
          txt(c, 'Installed', x + 24, y + 15.5, { size: 9, color: '#0f0f0f', weight: 600 })
        }
      }
      if (i === 2 && t > 2.8) {
        c.save()
        c.globalAlpha *= out(seg(t, 2.8, 3.1))
        box(c, x + 6, y + 6, 60, 18, { r: 4, fill: C.warn, line: null })
        icon(c, 'update', x + 16, y + 15, 12, '#0f0f0f')
        txt(c, 'Update', x + 24, y + 15.5, { size: 9, color: '#0f0f0f', weight: 600 })
        c.restore()
      }
    })
    const g = c.createLinearGradient(0, 238, 0, 300)
    g.addColorStop(0, 'rgba(16,16,16,0)')
    g.addColorStop(1, C.bg)
    for (let i = 0; i < 3; i++) box(c, 24 + i * 120, 238, 112, 70, { r: 6, fill: C.p2 })
    c.fillStyle = g
    c.fillRect(0, 236, 400, 64)
    const [cx, cy] = track(t, [
      [0.8, 330, 280],
      [1.6, 116, 166],
      [2.4, 116, 166],
      [3.2, 240, 290],
    ])
    cursor(c, cx, cy, t > 1.7 && t < 1.9)
  },
}

export const recreate: Scene = {
  period: 9.5,
  still: 6.6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    box(c, 23, 21, 132, 192, { r: 6, fill: C.p2 })
    img(c, CROP.portrait, 24, 22, 130, 190)
    const press = t > 1.0 && t < 1.2
    box(c, 24, 222, 130, 30, { r: 6, fill: press ? '#cfcfcf' : '#f2f2f2', line: null })
    icon(c, 'auto_awesome', 56, 237, 15, '#0f0f0f')
    txt(c, 'Use all', 68, 237.5, { size: 12, weight: 600, color: '#0f0f0f' })
    const rows: [string, string][] = [
      ['Sampler', 'Euler a'],
      ['Steps', '28'],
      ['CFG', '7'],
      ['Hires', '1.5\u00d7 latent'],
      ['Detailer', 'face 0.4'],
      ['LoRA', 'velina airgid 1.0'],
    ]
    box(c, 170, 22, 206, 160, { r: 6, fill: C.p1 })
    const p = seg(t, 1.3, 1.6)
    c.save()
    c.globalAlpha *= p
    txt(c, '1girl, solo, velina airgid, pink eyes,', 182, 38, { size: 10, color: C.muted })
    txt(c, 'white hair, smile, cowboy shot\u2026', 182, 52, { size: 10, color: C.muted })
    c.restore()
    rows.forEach(([k, v], i) => {
      const a = out(seg(t, 1.5 + i * 0.16, 1.75 + i * 0.16))
      c.save()
      c.globalAlpha *= a
      const y = 74 + i * 18 + 4 * (1 - a)
      txt(c, k, 182, y, { size: 10, color: C.faint })
      txt(c, v, 364, y, { size: 10, align: 'right', mono: true })
      c.restore()
    })
    const warn = out(seg(t, 2.8, 3.1))
    if (warn > 0) {
      const installed = seg(t, 3.9, 6.0)
      const done = installed >= 1
      c.save()
      c.globalAlpha *= warn
      box(c, 170, 192, 206, 60, { r: 6, fill: done ? 'rgba(70,180,126,0.14)' : 'rgba(217,164,65,0.14)', line: done ? 'rgba(70,180,126,0.4)' : 'rgba(217,164,65,0.4)' })
      icon(c, done ? 'check_circle' : 'warning', 186, 208, 15, done ? C.success : C.warn)
      txt(c, done ? 'Everything installed' : '2 missing', 200, 208.5, { size: 11, weight: 600, color: done ? C.success : C.warn })
      if (!done) {
        txt(c, 'MatureRitual v0.3, SmoothNoob', 182, 232, { size: 10, color: C.muted })
        if (installed > 0) bar(c, 182, 242, 182, installed, C.warn, 3)
        else {
          const pr = t > 3.6 && t < 3.8
          box(c, 296, 198, 72, 22, { r: 5, fill: pr ? '#cfcfcf' : '#f2f2f2', line: null })
          txt(c, 'Install all', 332, 209.5, { size: 10, weight: 600, align: 'center', color: '#0f0f0f' })
        }
      }
      c.restore()
    }
    const [cx, cy] = track(t, [
      [0, 260, 290],
      [0.8, 90, 240],
      [1.3, 90, 240],
      [3.0, 330, 212],
      [3.9, 330, 212],
      [4.6, 380, 290],
    ])
    cursor(c, cx, cy, (t > 1.0 && t < 1.2) || (t > 3.6 && t < 3.8))
  },
}

// weight slider that fills from zero and turns red below it
function slider(c: CanvasRenderingContext2D, x: number, y: number, w: number, v: number, dragging: boolean) {
  const at = (u: number) => x + ((u + 2) / 4) * w
  c.fillStyle = C.p4
  c.beginPath()
  c.roundRect(x, y - 2, w, 4, 2)
  c.fill()
  c.fillStyle = 'rgba(229,83,75,0.14)'
  c.fillRect(x, y - 2, at(0) - x, 4)
  c.fillStyle = 'rgba(217,164,65,0.14)'
  c.fillRect(at(1.55), y - 2, x + w - at(1.55), 4)
  const tone = v < 0 ? C.danger : v > 1.55 ? C.warn : C.text
  c.fillStyle = tone
  c.fillRect(Math.min(at(0), at(v)), y - 2, Math.abs(at(v) - at(0)), 4)
  c.fillStyle = C.faint
  c.fillRect(at(0) - 1, y - 6, 2, 12)
  c.fillRect(at(1) - 1, y - 3, 2, 6)
  c.save()
  c.beginPath()
  c.arc(at(v), y, dragging ? 9 : 8, 0, Math.PI * 2)
  c.fillStyle = '#f2f2f2'
  c.shadowColor = tone === C.text ? 'rgba(255,255,255,0.6)' : tone
  c.shadowBlur = 8
  c.fill()
  c.restore()
  box(c, x + w + 12, y - 12, 50, 24, { r: 4, fill: C.p2, line: null })
  txt(c, v.toFixed(2), x + w + 56, y + 0.5, { size: 11, align: 'right', color: tone, mono: true })
  if (dragging && v < 0) {
    box(c, at(v) - 30, y + 14, 60, 20, { r: 4, fill: C.p3, shadow: true })
    txt(c, 'Inverted', at(v), y + 24.5, { size: 10, align: 'center', color: C.danger })
  }
}

export const lora: Scene = {
  period: 7.5,
  still: 3.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const v = t < 1.6 ? 1 : t < 2.8 ? lerp(1, -0.6, ease(seg(t, 1.6, 2.8))) : t < 4.6 ? -0.6 : lerp(-0.6, 0.8, ease(seg(t, 4.6, 5.6)))
    const drag = (t > 1.5 && t < 3.6) || (t > 4.5 && t < 5.7)
    const rows: { crop: Rect; name: string; v: number; drag: boolean }[] = [
      { crop: sub(CROP.portrait, 0.2, 0.05, 0.6, 0.45), name: 'velina airgid', v, drag },
      { crop: CROP.hair, name: 'galaxy hair', v: 0.6, drag: false },
    ]
    rows.forEach((r, i) => {
      const y = 30 + i * 104
      box(c, 24, y, 352, 92, { r: 8, fill: C.p1 })
      c.save()
      c.beginPath()
      c.roundRect(36, y + 12, 40, 52, 4)
      c.clip()
      img(c, r.crop, 36, y + 12, 40, 52)
      c.restore()
      txt(c, r.name, 88, y + 22, { size: 12, weight: 500 })
      txt(c, 'Illustrious', 88, y + 38, { size: 9, color: C.faint })
      slider(c, 90, y + 54, 210, r.v, r.drag)
    })
    txt(c, 'Trigger words', 24, 254, { size: 10, color: C.faint })
    let x = 24
    for (const w of ['velina airgid', 'pink eyes', 'mole under mouth']) x += chip(c, w, x, 266, { color: C.lora, icon: 'add' }) + 6
  },
}
