import { C, CROP, box, chip, ease, fade, frame, glowBar, icon, img, lerp, out, seg, sub, txt, type Ctx, type Rect } from './kit'
import type { Scene } from './index'

function phone(c: Ctx, x: number, y: number, w: number, h: number) {
  box(c, x, y, w, h, { r: 16, fill: '#0b0b0b', line: 'rgba(255,255,255,0.18)', shadow: true })
  box(c, x + w / 2 - 14, y + 7, 28, 7, { r: 4, fill: '#000', line: null })
}

// mini generate view: preview filling in under the glow bar
function preview(c: Ctx, r: Rect, k: number) {
  glowBar(c, r[0], r[1], r[2], k, 2)
  img(c, CROP.portrait, r[0], r[1] + 6, r[2], r[3] - 6, { pix: k })
}

export const spectate: Scene = {
  period: 7.5,
  still: 3.6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const k = seg(t, 0.4, 5.6)
    // desktop
    frame(c, 24, 36, 250, 168)
    c.fillStyle = C.p2
    c.fillRect(24, 36, 250, 14)
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.arc(34 + i * 9, 43, 2.5, 0, Math.PI * 2)
      c.fillStyle = C.p4
      c.fill()
    }
    for (let i = 0; i < 6; i++) box(c, 32, 60 + i * 20, 74, 12, { r: 3, fill: C.p3, line: null })
    preview(c, [116, 58, 150, 138], k)
    c.fillStyle = C.p3
    c.fillRect(140, 204, 18, 18)
    box(c, 112, 220, 74, 6, { r: 3, fill: C.p3, line: null })
    // phone
    const py = lerp(330, 62, out(seg(t, 0.6, 1.3)))
    phone(c, 300, py, 82, 170)
    preview(c, [306, py + 22, 70, 120], k)
    txt(c, `Step ${Math.round(k * 28)}/28`, 341, py + 154, { size: 9, color: C.muted, align: 'center', mono: true })
    // sync dots
    const link = seg(t, 1.3, 1.6)
    if (link > 0) {
      c.save()
      c.globalAlpha *= link
      for (let i = 0; i < 4; i++) {
        const a = ((t * 2 + i / 4) % 1) * 1
        c.fillStyle = `rgba(255,255,255,${0.25 + 0.6 * Math.sin(a * Math.PI)})`
        c.fillRect(278 + i * 5, 128, 2.5, 2.5)
      }
      c.restore()
    }
    txt(c, k < 1 ? `Step ${Math.round(k * 28)}/28` : 'Done', 149, 262, { size: 11, color: k < 1 ? C.muted : C.success, align: 'center' })
  },
}

export const notify: Scene = {
  period: 7,
  still: 3,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const x = 125
    const y = 10
    const w = 150
    const h = 280
    phone(c, x, y, w, h)
    c.save()
    c.beginPath()
    c.roundRect(x + 4, y + 4, w - 8, h - 8, 13)
    c.clip()
    img(c, sub(CROP.wide, 0.1, 0, 0.6, 1), x, y, w, h, { filter: 'brightness(0.45) blur(2px)' })
    c.restore()
    txt(c, '21:47', x + w / 2, y + 62, { size: 34, weight: 500, align: 'center' })
    txt(c, 'Wednesday 9 December', x + w / 2, y + 88, { size: 10, align: 'center', color: C.muted })
    const k = out(seg(t, 1.0, 1.5))
    if (k > 0) {
      const ny = y + 108 + 14 * (1 - k)
      c.save()
      c.globalAlpha *= k
      box(c, x + 10, ny, w - 20, 64, { r: 12, fill: 'rgba(40,40,40,0.92)', line: null })
      box(c, x + 18, ny + 9, 16, 16, { r: 4, fill: '#f2f2f2', line: null })
      icon(c, 'bedtime', x + 26, ny + 17, 11, '#0f0f0f')
      txt(c, 'Somnia', x + 40, ny + 17.5, { size: 9, weight: 600 })
      txt(c, 'now', x + w - 18, ny + 17.5, { size: 8, color: C.faint, align: 'right' })
      txt(c, 'Queue finished', x + 18, ny + 36, { size: 10, weight: 600 })
      txt(c, '12 images ready', x + 18, ny + 51, { size: 9, color: C.muted })
      c.save()
      c.beginPath()
      c.roundRect(x + w - 50, ny + 28, 30, 28, 4)
      c.clip()
      img(c, sub(CROP.portrait, 0.2, 0.05, 0.6, 0.5), x + w - 50, ny + 28, 30, 28)
      c.restore()
      c.restore()
    }
    const tap = t > 3.6 && t < 3.9
    if (tap) {
      c.beginPath()
      c.arc(x + w / 2, y + 140, 16, 0, Math.PI * 2)
      c.fillStyle = 'rgba(255,255,255,0.2)'
      c.fill()
    }
  },
}

export const plugins: Scene = {
  period: 8.5,
  still: 5,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    frame(c, 24, 24, 352, 252)
    c.fillStyle = C.p2
    c.fillRect(24, 24, 40, 252)
    const rail = ['auto_awesome', 'photo_library', 'brush', 'grid_view', 'settings']
    const added = out(seg(t, 2.8, 3.2))
    const page = t > 3.4
    rail.forEach((ic, i) => icon(c, ic, 44, 48 + i * 34, 17, i === 0 && !page ? C.text : C.faint))
    if (added > 0) {
      c.save()
      c.globalAlpha *= added
      box(c, 30, 48 + 5 * 34 - 13 + 8 * (1 - added), 28, 26, { r: 5, fill: page ? C.p4 : 'transparent', line: null })
      icon(c, 'extension', 44, 48 + 5 * 34 + 8 * (1 - added), 17, C.text)
      c.restore()
    }
    if (!page) {
      // file tree
      txt(c, 'plugins/', 84, 52, { size: 11, color: C.muted, mono: true })
      const drop = ease(seg(t, 0.6, 1.4))
      const files = ['my-tool/', '  plugin.json', '  plugin.py', '  web/index.js']
      files.forEach((f, i) => {
        const a = seg(t, 0.6 + i * 0.15, 1.2 + i * 0.15)
        c.save()
        c.globalAlpha *= a
        const y = 76 + i * 22 - 20 * (1 - drop)
        icon(c, i === 0 ? 'folder' : 'description', 96 + (i ? 14 : 0), y, 14, i === 0 ? C.warn : C.faint)
        txt(c, f.trim(), 108 + (i ? 14 : 0), y + 0.5, { size: 11, mono: true, color: i === 0 ? C.text : C.muted })
        c.restore()
      })
      const toast = out(seg(t, 2.2, 2.5)) * (1 - seg(t, 3.2, 3.4))
      if (toast > 0) {
        c.save()
        c.globalAlpha *= toast
        box(c, 226, 230, 140, 34, { r: 6, fill: C.p3, shadow: true })
        icon(c, 'check_circle', 242, 247, 15, C.success)
        txt(c, 'my-tool reloaded', 256, 247.5, { size: 11 })
        c.restore()
      }
    } else {
      const a = out(seg(t, 3.4, 3.8))
      c.save()
      c.globalAlpha *= a
      c.translate(10 * (1 - a), 0)
      txt(c, 'My tool', 84, 52, { size: 15, weight: 600 })
      txt(c, 'Added by a plugin', 84, 72, { size: 10, color: C.faint })
      for (let i = 0; i < 3; i++) {
        box(c, 84, 92 + i * 52, 278, 42, { r: 6, fill: C.p2 })
        c.save()
        c.beginPath()
        c.roundRect(92, 98 + i * 52, 30, 30, 4)
        c.clip()
        img(c, [CROP.portrait, CROP.hair, CROP.face][i], 92, 98 + i * 52, 30, 30)
        c.restore()
        box(c, 132, 104 + i * 52, 120 - i * 20, 7, { r: 3, fill: C.p4, line: null })
        box(c, 132, 117 + i * 52, 70, 6, { r: 3, fill: C.p3, line: null })
      }
      chip(c, 'Run', 318, 250, { icon: 'play_arrow', fill: '#f2f2f2', color: '#0f0f0f' })
      c.restore()
    }
  },
}
