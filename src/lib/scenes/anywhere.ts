import { C, box, swap, chip, fade, glass, glowBar, homeBar, icon, img, island, lerp, monitor, out, phone, preview, rr, screenRadius, seg, txt, within, type Ctx, type Rect } from './kit'
import type { Scene } from './index'

// mini generate view: params, preview under the glow bar, recent strip
function app(c: Ctx, s: Rect, k: number, compact: boolean, done = k >= 1 ? 1 : 0) {
  c.save()
  rr(c, ...s, compact ? screenRadius(s) : 4)
  c.clip()
  c.fillStyle = C.bg
  c.fillRect(...s)
  if (compact) {
    // below the status bar and island, like the pwa's safe area padding
    const top = s[1] + s[2] * 0.15
    glowBar(c, s[0], top, s[2], k, 1.5)
    const pad = s[2] * 0.06
    const pr: Rect = [s[0] + pad, top + pad, s[2] - 2 * pad, (s[2] - 2 * pad) * 1.5]
    preview(c, 'p_a', k, ...pr, { r: 4 })
    if (done > 0) img(c, 'a', ...pr, { r: 4, alpha: done })
    const lx = s[0] + s[2] / 2
    const ly = pr[1] + pr[3] + 10
    swap(
      c,
      done,
      () => txt(c, `${Math.round(k * 28)}/28`, lx, ly, { size: 7.5, color: C.muted, align: 'center', mono: true }),
      () => txt(c, 'Done', lx, ly, { size: 7.5, color: C.success, align: 'center', mono: true }),
    )
    box(c, s[0] + pad, s[1] + s[3] - s[2] * 0.1 - 16, s[2] - 2 * pad, 14, { r: 4, fill: 'accent', line: null })
    txt(c, 'Generate', s[0] + s[2] / 2, s[1] + s[3] - s[2] * 0.1 - 8.5, { size: 7, weight: 600, align: 'center', color: '#0f0f0f' })
  } else {
    glowBar(c, s[0], s[1], s[2], k, 1.5)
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
    if (done > 0) img(c, 'a', ...pr, { r: 3, alpha: done })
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
    const done = seg(t, 5.6, 6.0)
    app(c, ms, k, false, done)
    glass(c, ms, 4)
    const py = lerp(320, 64, out(seg(t, 0.4, 1.2)))
    const ps = phone(c, 294, py, 88)
    app(c, ps, k, true, done)
    island(c, ps)
    homeBar(c, ps)
    glass(c, ps)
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
    const ps = phone(c, 130, 4, 140)
    const sr = screenRadius(ps)
    const sw = ps[2]
    c.save()
    rr(c, ...ps, sr)
    c.clip()
    img(c, 'c3', ...ps, { crop: [0.25, 0, 0.5, 1], filter: 'brightness(0.5) blur(1.5px)' })
    c.restore()
    island(c, ps)
    const cx = ps[0] + sw / 2
    // ios lock screen: small date above a big clock, notifications low, two shortcut buttons
    txt(c, 'Wednesday 9 December', cx, ps[1] + ps[3] * 0.115, { size: sw * 0.058, weight: 500, align: 'center', color: 'rgba(255,255,255,0.8)' })
    txt(c, '21:47', cx, ps[1] + ps[3] * 0.2, { size: sw * 0.29, weight: 600, align: 'center' })
    const k = out(seg(t, 1.0, 1.5))
    if (k > 0) {
      const m = sw * 0.04
      const nw = sw - 2 * m
      const u = nw / 100
      const nh = u * 30
      const ny = ps[1] + ps[3] * 0.62 + 16 * (1 - k)
      const nx = ps[0] + m
      const s = within(t, 3.6, 3.9) ? 0.97 : 1
      c.save()
      c.globalAlpha *= k
      c.translate(nx + nw / 2, ny + nh / 2)
      c.scale(s, s)
      c.translate(-(nx + nw / 2), -(ny + nh / 2))
      box(c, nx, ny, nw, nh, { r: u * 8, fill: 'rgba(60,60,60,0.8)', line: 'rgba(255,255,255,0.08)' })
      box(c, nx + u * 5, ny + (nh - u * 15) / 2, u * 15, u * 15, { r: u * 3.6, fill: 'accent', line: null })
      icon(c, 'bedtime', nx + u * 12.5, ny + nh / 2, u * 10, '#0f0f0f')
      const tx = nx + u * 24
      txt(c, 'Somnia', tx, ny + u * 9.5, { size: u * 6.4, weight: 600 })
      txt(c, 'now', nx + nw - u * 5, ny + u * 9.5, { size: u * 5.4, color: 'rgba(255,255,255,0.55)', align: 'right' })
      txt(c, 'Queue finished,', tx, ny + u * 17, { size: u * 6, color: 'rgba(255,255,255,0.85)' })
      txt(c, '12 images ready', tx, ny + u * 24, { size: u * 6, color: 'rgba(255,255,255,0.85)' })
      img(c, 'a', nx + nw - u * 18, ny + u * 13, u * 13, u * 13, { r: u * 2.6, crop: [0.15, 0.02, 0.7, 0.5] })
      c.restore()
    }
    const bd = sw * 0.13
    for (const [bx, ic] of [
      [ps[0] + sw * 0.17, 'flashlight_on'],
      [ps[0] + sw * 0.83, 'photo_camera'],
    ] as [number, string][]) {
      c.beginPath()
      c.arc(bx, ps[1] + ps[3] - sw * 0.2, bd / 2, 0, Math.PI * 2)
      c.fillStyle = 'rgba(40,40,40,0.7)'
      c.fill()
      icon(c, ic, bx, ps[1] + ps[3] - sw * 0.2, bd * 0.5, 'rgba(255,255,255,0.9)')
    }
    homeBar(c, ps)
    glass(c, ps)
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
    const pageK = out(seg(t, 3.3, 3.6))
    const page = t > 3.4
    rail.forEach((ic, i) => {
      if (i) icon(c, ic, 46, 46 + i * 36, 18, C.faint)
      else swap(c, pageK, () => icon(c, ic, 46, 46 + i * 36, 18, C.text), () => icon(c, ic, 46, 46 + i * 36, 18, C.faint))
    })
    if (added > 0) {
      c.save()
      c.globalAlpha *= added
      const y = 46 + 5 * 36 + 8 * (1 - added)
      if (pageK > 0) {
        c.save()
        c.globalAlpha *= pageK
        box(c, 31, y - 14, 30, 28, { r: 6, fill: C.p4, line: null })
        c.restore()
      }
      icon(c, 'extension', 46, y, 18, C.text)
      c.restore()
    }
    if (!page) {
      c.save()
      c.globalAlpha *= 1 - seg(t, 3.15, 3.4)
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
      c.restore()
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
      chip(c, 'Run', 318, 248, { icon: 'play_arrow', fill: 'accent', color: '#0f0f0f', h: 24, size: 11 })
      c.restore()
    }
  },
}
