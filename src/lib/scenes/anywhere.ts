import { C, box, chip, fade, glass, glowBar, icon, img, island, lerp, monitor, out, phone, preview, rr, seg, txt, within, type Ctx, type Rect } from './kit'
import type { Scene } from './index'

// mini generate view: params, preview under the glow bar, recent strip
function app(c: Ctx, s: Rect, k: number, compact: boolean) {
  c.save()
  rr(c, ...s, compact ? 12 : 4)
  c.clip()
  c.fillStyle = C.bg
  c.fillRect(...s)
  glowBar(c, s[0], s[1], s[2], k, 1.5)
  if (compact) {
    const pr: Rect = [s[0] + 6, s[1] + 22, s[2] - 12, (s[2] - 12) * 1.46]
    preview(c, 'p_a', k, ...pr, { r: 5 })
    if (k >= 1) img(c, 'a', ...pr, { r: 5 })
    txt(c, k < 1 ? `${Math.round(k * 28)}/28` : 'Done', s[0] + s[2] / 2, pr[1] + pr[3] + 12, { size: 8, color: k < 1 ? C.muted : C.success, align: 'center', mono: true })
    rr(c, s[0] + 6, s[1] + s[3] - 26, s[2] - 12, 18, 5)
    c.fillStyle = C.p2
    c.fill()
  } else {
    const side = s[2] * 0.26
    for (let i = 0; i < 6; i++) {
      rr(c, s[0] + 8, s[1] + 12 + i * 17, side - 12, 10, 3)
      c.fillStyle = i === 0 ? C.p4 : C.p2
      c.fill()
    }
    rr(c, s[0] + 8, s[1] + s[3] - 22, side - 12, 14, 3)
    c.fillStyle = '#e8e8e8'
    c.fill()
    const ph = s[3] - 20
    const pw = ph / 1.46
    const pr: Rect = [s[0] + side + (s[2] - side - pw - 34) / 2, s[1] + 10, pw, ph]
    preview(c, 'p_a', k, ...pr, { r: 3 })
    if (k >= 1) img(c, 'a', ...pr, { r: 3 })
    for (let i = 0; i < 4; i++) img(c, ['c1', 'c2', 'b_det', 'var_2'][i], s[0] + s[2] - 30, s[1] + 10 + i * 28, 22, 22, { r: 3, crop: [0, 0, 1, 0.7] })
  }
  c.restore()
}

export const spectate: Scene = {
  period: 8,
  still: 4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const k = seg(t, 0.6, 5.6)
    const ms = monitor(c, 18, 40, 256, 166)
    app(c, ms, k, false)
    glass(c, ms, 4)
    const py = lerp(320, 64, out(seg(t, 0.4, 1.2)))
    const ps = phone(c, 296, py, 88, 182)
    app(c, [ps[0], ps[1] + 10, ps[2], ps[3] - 10], k, true)
    island(c, ps)
    glass(c, ps, 13)
    const link = seg(t, 1.2, 1.5)
    if (link > 0) {
      c.save()
      c.globalAlpha *= link
      for (let i = 0; i < 4; i++) {
        const a = (t * 1.6 + i / 4) % 1
        c.fillStyle = `rgba(255,255,255,${0.15 + 0.7 * Math.sin(a * Math.PI)})`
        c.beginPath()
        c.arc(279 + i * 4.5, 140, 1.3, 0, Math.PI * 2)
        c.fill()
      }
      c.restore()
    }
    txt(c, 'Same job, live on both', 146, 282, { size: 11, color: C.muted, align: 'center' })
  },
}

export const notify: Scene = {
  period: 7,
  still: 3,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const ps = phone(c, 128, 6, 144, 290)
    c.save()
    rr(c, ...ps, 24)
    c.clip()
    img(c, 'c3', ...ps, { crop: [0.25, 0, 0.5, 1], filter: 'brightness(0.5) blur(1.5px)' })
    c.restore()
    island(c, ps)
    const cx = ps[0] + ps[2] / 2
    txt(c, '21:47', cx, ps[1] + 62, { size: 38, weight: 500, align: 'center' })
    txt(c, 'Wednesday 9 December', cx, ps[1] + 90, { size: 10, align: 'center', color: 'rgba(255,255,255,0.75)' })
    const k = out(seg(t, 1.0, 1.5))
    if (k > 0) {
      const ny = ps[1] + 112 + 16 * (1 - k)
      const nx = ps[0] + 7
      const nw = ps[2] - 14
      const s = within(t, 3.6, 3.9) ? 0.97 : 1
      c.save()
      c.globalAlpha *= k
      c.translate(nx + nw / 2, ny + 33)
      c.scale(s, s)
      c.translate(-(nx + nw / 2), -(ny + 33))
      box(c, nx, ny, nw, 66, { r: 14, fill: 'rgba(52,52,52,0.86)', line: 'rgba(255,255,255,0.08)' })
      box(c, nx + 9, ny + 9, 17, 17, { r: 4, fill: '#f2f2f2', line: null })
      icon(c, 'bedtime', nx + 17.5, ny + 17.5, 12, '#0f0f0f')
      txt(c, 'Somnia', nx + 32, ny + 18, { size: 9, weight: 600 })
      txt(c, 'now', nx + nw - 10, ny + 18, { size: 8, color: 'rgba(255,255,255,0.6)', align: 'right' })
      txt(c, 'Queue finished', nx + 10, ny + 38, { size: 10, weight: 600 })
      txt(c, '12 images ready', nx + 10, ny + 53, { size: 9, color: 'rgba(255,255,255,0.7)' })
      img(c, 'a', nx + nw - 38, ny + 30, 28, 28, { r: 5, crop: [0.15, 0.02, 0.7, 0.5] })
      c.restore()
    }
    rr(c, cx - 26, ps[1] + ps[3] - 9, 52, 3.5, 2)
    c.fillStyle = 'rgba(255,255,255,0.8)'
    c.fill()
    glass(c, ps, 24)
  },
}

export const plugins: Scene = {
  period: 8.5,
  still: 5.2,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    box(c, 24, 20, 352, 260, { r: 9, fill: C.p1, shadow: true })
    rr(c, 24, 20, 44, 260, [9, 0, 0, 9])
    c.fillStyle = C.p2
    c.fill()
    const rail = ['auto_awesome', 'photo_library', 'brush', 'grid_view', 'settings']
    const added = out(seg(t, 2.8, 3.2))
    const page = t > 3.4
    rail.forEach((ic, i) => icon(c, ic, 46, 46 + i * 36, 18, i === 0 && !page ? C.text : C.faint))
    if (added > 0) {
      c.save()
      c.globalAlpha *= added
      const y = 46 + 5 * 36 + 8 * (1 - added)
      if (page) box(c, 31, y - 14, 30, 28, { r: 6, fill: C.p4, line: null })
      icon(c, 'extension', 46, y, 18, C.text)
      c.restore()
    }
    if (!page) {
      txt(c, 'plugins/', 86, 48, { size: 11, color: C.muted, mono: true })
      const files: [string, string, number][] = [
        ['folder', 'my-tool/', 0],
        ['data_object', 'plugin.json', 1],
        ['code', 'plugin.py', 1],
        ['javascript', 'web/index.js', 1],
      ]
      files.forEach(([ic, f, d], i) => {
        const a = out(seg(t, 0.6 + i * 0.15, 1.1 + i * 0.15))
        c.save()
        c.globalAlpha *= a
        const y = 74 + i * 24 - 8 * (1 - a)
        icon(c, ic, 98 + d * 16, y, 15, i === 0 ? C.warn : C.faint)
        txt(c, f, 112 + d * 16, y + 0.5, { size: 11, mono: true, color: i === 0 ? C.text : C.muted })
        c.restore()
      })
      const toast = out(seg(t, 2.2, 2.5)) * (1 - seg(t, 3.2, 3.4))
      if (toast > 0) {
        c.save()
        c.globalAlpha *= toast
        box(c, 224, 228 + 6 * (1 - toast), 140, 36, { r: 7, fill: C.p3, shadow: true })
        icon(c, 'check_circle', 241, 246 + 6 * (1 - toast), 16, C.success)
        txt(c, 'my-tool reloaded', 256, 246.5 + 6 * (1 - toast), { size: 11 })
        c.restore()
      }
    } else {
      const a = out(seg(t, 3.4, 3.8))
      c.save()
      c.globalAlpha *= a
      c.translate(10 * (1 - a), 0)
      txt(c, 'My tool', 86, 46, { size: 15, weight: 600 })
      txt(c, 'Added by a plugin', 86, 66, { size: 10, color: C.faint })
      ;['c1', 'c2', 'c3'].forEach((p, i) => {
        const y = 84 + i * 52
        box(c, 86, y, 278, 44, { r: 7, fill: C.p2 })
        img(c, p, 94, y + 7, 30, 30, { r: 5 })
        rr(c, 134, y + 12, 120 - i * 20, 7, 3)
        c.fillStyle = C.p4
        c.fill()
        rr(c, 134, y + 25, 70, 6, 3)
        c.fillStyle = C.p3
        c.fill()
      })
      chip(c, 'Run', 318, 248, { icon: 'play_arrow', fill: '#f2f2f2', color: '#0f0f0f', h: 24, size: 11 })
      c.restore()
    }
  },
}
