import { C, box, caret, chip, click, cursor, fade, flow, icon, img, meta, out, preview, rr, seg, swap, track, txt, type Rect } from './kit'
import type { Scene } from './index'

// the typed prompt and the caption the prompt helper wrote for the example render, see src/assets/ex/helper.json
const texts = () => (meta('helper') as unknown as { idea: string; prompt: string } | undefined) ?? { idea: '', prompt: '' }

// a tag prompt typed, perfect streams a krea 2 caption composed for the frame, apply and render
export const helper: Scene = {
  period: 10,
  still: 8.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const { idea, prompt } = texts()
    txt(c, 'Prompt', 24, 14, { size: 10, color: C.faint })
    box(c, 24, 24, 352, 50, { r: 8, fill: C.p1 })
    const typed = idea.slice(0, Math.floor(seg(t, 0.3, 1.7) * idea.length))
    const [ex, ey] = flow(c, [[typed, C.text]], 34, 37, 330, { size: 9.5, lh: 13 })
    if (t < 2.1) caret(c, ex, ey, t, 11)

    let x = 24
    x += chip(c, 'Extend', x, 84, { icon: 'unfold_more', color: C.muted, h: 22 }) + 4
    chip(c, 'Perfect', x, 84, { icon: 'auto_fix_high', fill: C.p4, h: 22 })
    icon(c, 'crop_portrait', 276, 95, 14, C.muted)
    txt(c, '2:3', 286, 95.5, { size: 10, color: C.muted, mono: true })
    const press = click(t, 2.0)
    box(c, 318, 84, 58, 22, { r: 5, fill: 'accent', line: null })
    txt(c, 'Rewrite', 347, 95.5, { size: 10, weight: 600, align: 'center', color: '#0f0f0f' })

    // the caption streams in word by word, clipped to its box
    const out_: Rect = [24, 116, 226, 136]
    const k = seg(t, 2.3, 5.4)
    const words = prompt.split(/\s+/)
    if (k > 0) {
      box(c, ...out_, { r: 8, fill: C.p1 })
      c.save()
      rr(c, ...out_, 8)
      c.clip()
      const shown = words.slice(0, Math.ceil(k * 70)).join(' ')
      const [cx, cy] = flow(c, [[shown, C.text]], 34, 128, 206, { size: 8.5, lh: 11.5 })
      if (k < 1 && cy < out_[1] + out_[3]) caret(c, cx, cy, t, 9)
      const g = c.createLinearGradient(0, out_[1] + out_[3] - 28, 0, out_[1] + out_[3])
      g.addColorStop(0, 'rgba(23,23,23,0)')
      g.addColorStop(1, C.p1)
      c.fillStyle = g
      c.fillRect(out_[0], out_[1] + out_[3] - 28, out_[2], 28)
      c.restore()
      const n = k < 1 ? Math.round(k * words.length) : words.length
      txt(c, `${n} words`, 24, 266, { size: 10, color: C.faint, mono: true })
      const ready = out(seg(t, 5.4, 5.7))
      if (ready > 0) {
        c.save()
        c.globalAlpha *= ready
        box(c, 192, 256, 58, 22, { r: 5, fill: 'accent', line: null })
        icon(c, 'check', 204, 267, 13, '#0f0f0f')
        txt(c, 'Apply', 228, 267.5, { size: 10, weight: 600, align: 'center', color: '#0f0f0f' })
        c.restore()
      }
    }

    // the applied prompt renders with its real previews
    const im: Rect = [262, 116, 114, 171]
    box(c, ...im, { r: 6, fill: C.p2, line: null })
    const r = seg(t, 6.2, 8.2)
    if (r > 0) {
      preview(c, 'p_a', r, ...im, { r: 6 })
      if (r >= 1) img(c, 'a', ...im, { r: 6, alpha: seg(t, 8.2, 8.5) })
    }
    const [mx, my] = track(t, [
      [0, 360, 300],
      [1.7, 347, 95],
      [2.3, 347, 95],
      [5.5, 221, 267],
      [6.1, 221, 267],
      [7, 380, 310],
    ])
    c.save()
    c.globalAlpha *= seg(t, 1.0, 1.4) * (1 - seg(t, 6.8, 7.2))
    cursor(c, mx, my, Math.max(press, click(t, 5.9)))
    c.restore()
  },
}

// an illustrious render repainted by krea 2 as the second pass, with its own prompt and lora
export const refiner: Scene = {
  period: 8.5,
  still: 6.6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const a: Rect = [24, 34, 150, 225]
    const b: Rect = [226, 34, 150, 225]
    txt(c, 'Illustrious', a[0], 20, { size: 11, color: C.muted, weight: 500 })
    txt(c, 'Krea 2 refine', b[0], 20, { size: 11, color: C.muted, weight: 500 })
    box(c, ...a, { r: 6, fill: C.p2, line: null })
    box(c, ...b, { r: 6, fill: C.p2, line: null })
    img(c, 'il_base', ...a, { r: 6, alpha: out(seg(t, 0.2, 0.6)) })
    const go = out(seg(t, 0.8, 1.2))
    if (go > 0) {
      c.save()
      c.globalAlpha *= go
      icon(c, 'arrow_forward', 200, a[1] + a[3] / 2, 20, C.text)
      c.restore()
    }
    const k = seg(t, 1.2, 4.4)
    if (k > 0) {
      preview(c, 'p_ref', k, ...b, { r: 6 })
      if (k >= 1) img(c, 'il_krea', ...b, { r: 6, alpha: seg(t, 4.4, 4.7) })
    }
    swap(
      c,
      seg(t, 4.4, 4.7),
      () => k > 0 && txt(c, `Refining ${Math.round(k * 8)}/8`, b[0], 272, { size: 10, color: C.muted, mono: true }),
      () => txt(c, 'Done', b[0], 272, { size: 10, color: C.success, mono: true }),
    )
    let x = a[0]
    const chips = out(seg(t, 0.4, 0.8))
    c.save()
    c.globalAlpha *= chips
    x += chip(c, 'Painterly 0.7', x, 262, { color: C.lora, h: 20 }) + 4
    chip(c, '0.45', x, 262, { icon: 'opacity', color: C.muted, h: 20 })
    c.restore()
  },
}
