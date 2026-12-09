import { C, bar, box, swap, chip, click, cursor, ease, fade, icon, img, lerp, out, seg, track, txt, within, type Ctx, type Rect } from './kit'
import type { Scene } from './index'

const cards: { pic: string; name: string; kind: string }[] = [
  { pic: 'c1', name: 'Pastel Pop', kind: 'LoRA' },
  { pic: 'c2', name: 'Dark Lines', kind: 'LoRA' },
  { pic: 'c3', name: 'Flat Color', kind: 'LoRA' },
]

export const browse: Scene = {
  period: 8,
  still: 5,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    box(c, 24, 16, 214, 30, { r: 6, fill: C.p2, line: null })
    icon(c, 'search', 41, 31, 16, C.faint)
    const q = 'style lora'.slice(0, Math.floor(seg(t, 0.2, 0.9) * 10))
    txt(c, q || 'Search models', 56, 31.5, { size: 11, color: q ? C.text : C.faint })
    if (q && t < 0.95) {
      c.fillStyle = C.text
      c.fillRect(57 + c.measureText(q).width, 24, 1.2, 14)
    }
    let x = 246
    x += chip(c, 'LoRA', x, 21, { fill: C.p4 }) + 6
    chip(c, 'Illustrious', x, 21, { color: C.muted })
    cards.forEach((m, i) => {
      const a = out(seg(t, 0.3 + i * 0.12, 0.8 + i * 0.12))
      const cx = 24 + i * 120
      const cy = 58 + 10 * (1 - a)
      c.save()
      c.globalAlpha *= a
      box(c, cx, cy, 112, 176, { r: 7, fill: C.p2 })
      img(c, m.pic, cx, cy, 112, 132, { r: [7, 7, 0, 0] })
      txt(c, m.name, cx + 9, cy + 147, { size: 11, weight: 500 })
      txt(c, m.kind + ' \u00b7 Illustrious', cx + 9, cy + 163, { size: 9, color: C.faint })
      if (i === 0) {
        const k = seg(t, 1.9, 4.2)
        const pressed = seg(t, 1.85, 2.1)
        const finished = seg(t, 4.15, 4.45)
        swap(
          c,
          pressed,
          () => {
            box(c, cx + 80, cy + 100, 26, 26, { r: 6, fill: within(t, 1.7, 1.9) ? 'accent-hot' : 'accent', line: null })
            icon(c, 'download', cx + 93, cy + 113, 16, '#0f0f0f')
          },
          () =>
            swap(
              c,
              finished,
              () => {
                box(c, cx + 6, cy + 104, 100, 22, { r: 5, fill: 'rgba(0,0,0,0.72)', line: null })
                bar(c, cx + 12, cy + 113.5, 56, k, C.text, 3)
                txt(c, `${Math.round(k * 218)} MB`, cx + 100, cy + 115, { size: 8, color: C.muted, align: 'right', mono: true })
              },
              () => {
                const y = cy - 4 * (1 - out(finished))
                box(c, cx + 6, y + 6, 72, 20, { r: 5, fill: C.success, line: null })
                icon(c, 'check', cx + 17, y + 16, 13, '#0f0f0f')
                txt(c, 'Installed', cx + 27, y + 16.5, { size: 9, color: '#0f0f0f', weight: 600 })
              },
            ),
        )
      }
      if (i === 2 && t > 2.8) {
        c.save()
        c.globalAlpha *= out(seg(t, 2.8, 3.1))
        box(c, cx + 6, cy + 6, 64, 20, { r: 5, fill: C.warn, line: null })
        icon(c, 'update', cx + 17, cy + 16, 13, '#0f0f0f')
        txt(c, 'Update', cx + 27, cy + 16.5, { size: 9, color: '#0f0f0f', weight: 600 })
        c.restore()
      }
      c.restore()
    })
    for (let i = 0; i < 3; i++) box(c, 24 + i * 120, 244, 112, 70, { r: 7, fill: C.p2 })
    const g = c.createLinearGradient(0, 240, 0, 300)
    g.addColorStop(0, 'rgba(16,16,16,0)')
    g.addColorStop(1, C.bg)
    c.fillStyle = g
    c.fillRect(0, 238, 400, 62)
    const [cx, cy] = track(t, [
      [0.9, 330, 300],
      [1.6, 116, 170],
      [2.3, 116, 170],
      [3.1, 250, 310],
    ])
    cursor(c, cx, cy, click(t, 1.75))
  },
}

export const recreate: Scene = {
  period: 9.5,
  still: 6.8,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    img(c, 'c2', 24, 22, 130, 190, { r: 7 })
    const hot = within(t, 1.0, 1.25)
    box(c, 24, 222, 130, 32, { r: 6, fill: hot ? 'accent-hot' : 'accent', line: null })
    icon(c, 'auto_awesome', 52, 238, 15, '#0f0f0f')
    txt(c, 'Use all', 64, 238.5, { size: 12, weight: 600, color: '#0f0f0f' })
    const rows: [string, string][] = [
      ['Sampler', 'Euler a'],
      ['Steps', '28'],
      ['CFG', '6'],
      ['Hires', '1.5\u00d7  0.35'],
      ['Scheduler', 'Normal'],
      ['LoRA', 'Dark Lines 1.0'],
    ]
    box(c, 168, 22, 208, 162, { r: 7, fill: C.p1 })
    const p = seg(t, 1.3, 1.6)
    c.save()
    c.globalAlpha *= p
    txt(c, 'painterly, 1boy, knight, full armor, red cape,', 180, 38, { size: 10, color: C.general })
    txt(c, 'planted sword, summer field, sunset sky\u2026', 180, 52, { size: 10, color: C.general })
    c.restore()
    rows.forEach(([k, v], i) => {
      const a = out(seg(t, 1.5 + i * 0.14, 1.8 + i * 0.14))
      c.save()
      c.globalAlpha *= a
      const y = 76 + i * 18 + 4 * (1 - a)
      txt(c, k, 180, y, { size: 10, color: C.faint })
      txt(c, v, 364, y, { size: 10, align: 'right', mono: true })
      c.restore()
    })
    const warn = out(seg(t, 2.8, 3.1))
    if (warn > 0) {
      const inst = seg(t, 3.9, 6.0)
      const ok = seg(t, 6.0, 6.35)
      c.save()
      c.globalAlpha *= warn
      swap(
        c,
        ok,
        () => {
          box(c, 168, 194, 208, 60, { r: 7, fill: 'rgba(217,164,65,0.12)', line: 'rgba(217,164,65,0.4)' })
          icon(c, 'warning', 185, 211, 16, C.warn)
          txt(c, '2 missing', 199, 211.5, { size: 11, weight: 600, color: C.warn })
          txt(c, 'Dark Lines, 4x upscaler', 180, 236, { size: 10, color: C.muted })
          // the button gives way to the progress bar once pressed
          const go = seg(t, 3.85, 4.1)
          if (go < 1) {
            c.save()
            c.globalAlpha *= 1 - go
            box(c, 292, 200, 76, 24, { r: 5, fill: within(t, 3.6, 3.85) ? 'accent-hot' : 'accent', line: null })
            txt(c, 'Install all', 330, 212.5, { size: 10, weight: 600, align: 'center', color: '#0f0f0f' })
            c.restore()
          }
          if (go > 0) {
            c.save()
            c.globalAlpha *= go
            bar(c, 180, 245, 184, inst, C.warn, 3)
            c.restore()
          }
        },
        () => {
          box(c, 168, 194, 208, 60, { r: 7, fill: 'rgba(70,180,126,0.12)', line: 'rgba(70,180,126,0.4)' })
          icon(c, 'check_circle', 185, 211, 16, C.success)
          txt(c, 'Ready to generate', 199, 211.5, { size: 11, weight: 600, color: C.success })
          txt(c, 'Dark Lines and 4x upscaler installed', 180, 236, { size: 10, color: C.muted })
        },
      )
      c.restore()
    }
    const [cx, cy] = track(t, [
      [0, 260, 300],
      [0.8, 96, 242],
      [1.3, 96, 242],
      [3.0, 334, 216],
      [3.9, 334, 216],
      [4.6, 390, 300],
    ])
    cursor(c, cx, cy, Math.max(click(t, 1.05), click(t, 3.65)))
  },
}

// weight slider that fills from zero and turns red below it
function slider(c: Ctx, x: number, y: number, w: number, v: number, dragging: boolean) {
  const at = (u: number) => x + ((u + 2) / 4) * w
  c.fillStyle = C.p4
  c.beginPath()
  c.roundRect(x, y - 2, w, 4, 2)
  c.fill()
  c.fillStyle = 'rgba(229,83,75,0.16)'
  c.fillRect(x, y - 2, at(0) - x, 4)
  const tone = v < 0 ? C.danger : C.text
  c.fillStyle = tone
  c.fillRect(Math.min(at(0), at(v)), y - 2, Math.abs(at(v) - at(0)), 4)
  c.fillStyle = C.faint
  c.fillRect(at(0) - 1, y - 7, 2, 14)
  c.fillRect(at(1) - 0.75, y - 4, 1.5, 8)
  c.save()
  c.beginPath()
  c.arc(at(v), y, dragging ? 8.5 : 7.5, 0, Math.PI * 2)
  c.fillStyle = '#f2f2f2'
  c.shadowColor = v < 0 ? C.danger : 'rgba(255,255,255,0.5)'
  c.shadowBlur = dragging ? 12 : 6
  c.fill()
  c.restore()
  box(c, x + w + 12, y - 12, 50, 24, { r: 5, fill: C.p2, line: null })
  txt(c, v.toFixed(2), x + w + 55, y + 0.5, { size: 11, align: 'right', color: tone, mono: true })
  if (dragging && v < 0) {
    box(c, at(v) - 30, y + 14, 60, 20, { r: 4, fill: C.p3, shadow: true })
    txt(c, 'Inverted', at(v), y + 24.5, { size: 10, align: 'center', color: C.danger })
  }
  return at(v)
}

export const lora: Scene = {
  period: 7.5,
  still: 3.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    // the cursor drives the knob while it holds it
    const at = (u: number) => 90 + ((u + 2) / 4) * 210
    const [cx, cy] = track(t, [
      [0, 330, 300],
      [1.2, at(0.8), 78],
      [1.6, at(0.8), 78],
      [2.8, at(-0.6), 78],
      [4.6, at(-0.6), 78],
      [5.6, at(0.8), 78],
      [5.9, at(0.8), 78],
      [6.8, 340, 310],
    ])
    const drag = within(t, 1.5, 3.6) || within(t, 4.5, 5.75)
    const v = within(t, 1.5, 5.75) ? Math.max(-2, Math.min(2, ((cx - 90) / 210) * 4 - 2)) : 0.8
    const rows: { pic: string; name: string; v: number; drag: boolean }[] = [
      { pic: 'c3', name: 'Flat Color', v, drag },
      { pic: 'c2', name: 'Dark Lines', v: 0.6, drag: false },
    ]
    rows.forEach((r, i) => {
      const y = 22 + i * 104
      box(c, 24, y, 352, 92, { r: 8, fill: C.p1 })
      img(c, r.pic, 36, y + 12, 40, 52, { r: 5 })
      txt(c, r.name, 88, y + 22, { size: 12, weight: 500 })
      txt(c, 'Illustrious', 88, y + 38, { size: 9, color: C.faint })
      slider(c, 90, y + 56, 210, r.v, r.drag)
    })
    txt(c, 'Trigger words', 24, 248, { size: 10, color: C.faint })
    let x = 24
    for (const w of ['flat color', 'no lineart']) x += chip(c, w, x, 260, { color: C.lora, icon: 'add', h: 24 }) + 6
    c.save()
    c.globalAlpha *= seg(t, 0.4, 0.7)
    cursor(c, cx, cy, Math.max(click(t, 1.45), click(t, 4.45)), drag)
    c.restore()
  },
}
