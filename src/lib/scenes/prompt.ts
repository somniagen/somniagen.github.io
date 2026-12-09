import { C, box, caret, chip, click, cursor, ease, fade, flow, icon, isoEnter, keycap, lerp, measure, out, rr, seg, track, txt, within, type Ctx } from './kit'
import type { Scene } from './index'

// every finished tag reads as a general tag, the one being typed stays plain
function colored(s: string, done = true): [string, string][] {
  const parts = s.split(/(,\s*)/).filter(Boolean)
  return parts.map((p, i) => {
    if (/^,\s*$/.test(p)) return [p, C.faint]
    const last = i === parts.length - 1 && !done
    return [p, last ? C.text : C.general]
  })
}

function promptBox(c: Ctx, y: number, h: number, label = 'Prompt') {
  txt(c, label, 24, y - 12, { size: 10, color: C.faint })
  box(c, 24, y, 352, h, { r: 8, fill: C.p1 })
}

function menu(c: Ctx, x: number, y: number, items: [string, string][], sel: number, k: number) {
  if (k <= 0) return
  c.save()
  c.globalAlpha *= k
  const yy = y + 6 * (1 - k)
  // grows from its top left corner like a popover
  const sc = 0.96 + 0.04 * k
  c.translate(x, yy)
  c.scale(sc, sc)
  c.translate(-x, -yy)
  box(c, x, yy, 176, items.length * 24 + 8, { r: 7, fill: C.p2, shadow: true })
  items.forEach(([name, count], i) => {
    const iy = yy + 4 + i * 24
    if (i === sel) box(c, x + 4, iy, 168, 24, { r: 5, fill: C.p4, line: null })
    txt(c, name, x + 12, iy + 12.5, { size: 11, color: C.general })
    txt(c, count, x + 164, iy + 12.5, { size: 10, color: C.faint, align: 'right', mono: true })
  })
  c.restore()
}

export const autocomplete: Scene = {
  period: 8.5,
  still: 2.4,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const s1 = '1girl, blue hair, hoodie, sm'
    const s2 = '1girl, blue hair, hoodie, smile, rain, bus st'
    const d1 = '1girl, blue hair, hoodie, smile, '
    const d2 = '1girl, blue hair, hoodie, smile, rain, bus stop, '
    let text: string
    let done = false
    if (t < 1.5) text = s1.slice(0, Math.floor(seg(t, 0.3, 1.5) * s1.length))
    else if (t < 2.7) text = s1
    else if (t < 3.0) text = d1
    else if (t < 4.8) text = s2.slice(0, d1.length + Math.floor(seg(t, 3.0, 4.4) * (s2.length - d1.length)))
    else if (t < 5.9) text = s2
    else text = d2
    if (t >= 2.7 && t < 3.0) done = true
    if (t >= 5.9) done = true
    promptBox(c, 40, 84)
    const [ex, ey] = flow(c, colored(text, done), 38, 60, 324, { size: 12 })
    caret(c, ex, ey, t)
    const m1 = out(seg(t, 1.5, 1.7)) * (1 - seg(t, 2.6, 2.75))
    const m2 = out(seg(t, 4.4, 4.6)) * (1 - seg(t, 5.8, 5.95))
    const mx = Math.min(ex - 24, 176)
    menu(c, mx, ey + 14, [['smile', '2.9M'], ['smirk', '128k'], ['smug', '96k'], ['smoke', '74k']], 0, m1)
    menu(c, mx, ey + 14, [['bus stop', '9k'], ['bus', '31k'], ['bus interior', '4k']], 0, m2)
    const press = within(t, 2.45, 2.75) || within(t, 5.65, 5.95)
    c.save()
    c.globalAlpha *= 0.55
    ;['P', '[', ']'].forEach((k, i) => keycap(c, k, 194 + i * 37, 188, false, 33, 33))
    ;[';', "'", '#'].forEach((k, i) => keycap(c, k, 203 + i * 37, 225, false, 33, 33))
    c.restore()
    isoEnter(c, 305, 188, press)
  },
}

export const wiki: Scene = {
  period: 8.5,
  still: 2.8,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const base = '1girl, twintails, smile, school uniform'
    const added = t > 4.1
    promptBox(c, 32, 46)
    const [ex] = flow(c, colored(added ? base + ', hair ribbon' : base), 38, 55, 324)
    const tx = 38 + measure(c, '1girl, ', 12)
    const tw = measure(c, 'twintails', 12)
    const under = out(seg(t, 1.0, 1.25)) * (1 - seg(t, 4.4, 4.7))
    if (under > 0) {
      c.save()
      c.globalAlpha *= under
      c.fillStyle = C.general
      c.fillRect(tx + (tw / 2) * (1 - under), 63, tw * under, 1)
      c.restore()
    }
    const k = out(seg(t, 1.2, 1.5)) * (1 - seg(t, 4.4, 4.7))
    const card = { x: 64, y: 90, w: 268, h: 156 }
    if (k > 0) {
      const y = card.y + 8 * (1 - k)
      c.save()
      c.globalAlpha *= k
      box(c, card.x, y, card.w, card.h, { r: 8, fill: C.p2, shadow: true })
      txt(c, 'twintails', card.x + 14, y + 22, { size: 13, color: C.general, weight: 600 })
      txt(c, '1.9M', card.x + card.w - 14, y + 22, { size: 10, color: C.faint, align: 'right', mono: true })
      txt(c, 'Hair tied into two bunches, one on each', card.x + 14, y + 48, { size: 11, color: C.muted })
      txt(c, 'side of the head.', card.x + 14, y + 64, { size: 11, color: C.muted })
      txt(c, 'Often with', card.x + 14, y + 92, { size: 10, color: C.faint })
      let x = card.x + 14
      for (const r of ['hair ribbon', 'long hair', 'hair bow']) {
        const hot = r === 'hair ribbon' && within(t, 3.0, 3.6)
        x += chip(c, r, x, y + 106, { color: C.general, icon: 'add', fill: hot ? 'raised-hot' : 'raised', h: 24 }) + 6
      }
      c.restore()
    }
    const fly = ease(seg(t, 3.55, 4.1))
    if (fly > 0 && fly < 1) chip(c, 'hair ribbon', lerp(card.x + 14, ex + 4, fly), lerp(card.y + 106, 44, fly), { color: C.general, h: 22 })
    const [cx, cy] = track(t, [
      [0, 330, 280],
      [1.0, tx + tw / 2, 58],
      [2.5, tx + tw / 2, 58],
      [3.2, card.x + 48, card.y + 118],
      [4.4, card.x + 48, card.y + 118],
      [5.4, 340, 300],
    ])
    cursor(c, cx, cy, click(t, 3.4))
  },
}

// select the quality tags, lock them from the selection bar
export const boilerplate: Scene = {
  period: 9,
  still: 5.6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const head = 'masterpiece, best quality, amazing quality'
    const rest = '1girl, blue hair, hoodie, rain, bus stop'
    const hw = measure(c, head, 12)
    promptBox(c, 32, 86)
    const lock = ease(seg(t, 3.9, 4.6))
    const x0 = 38
    // selection
    const sel = ease(seg(t, 1.0, 2.2))
    if (sel > 0 && lock < 1) {
      c.save()
      c.globalAlpha *= 1 - lock
      rr(c, x0 - 2, 46, hw * sel + 4, 20, 3)
      c.fillStyle = 'rgba(127,168,216,0.3)'
      c.fill()
      c.restore()
    }
    // the head text morphs into a locked segment
    if (lock > 0) {
      const bw = hw + 40
      c.save()
      c.globalAlpha *= lock
      box(c, x0 - 4, 42, bw, 28, { r: 5, fill: C.p2, line: null })
      c.fillStyle = C.faint
      c.fillRect(x0 - 4, 46, 2, 20)
      icon(c, 'lock', x0 + 9, 56, 13, C.faint)
      c.restore()
    }
    const hx = x0 + 22 * lock
    if (lock < 1) flow(c, colored(head), hx, 56, 330)
    if (lock > 0) {
      c.save()
      c.globalAlpha *= lock
      txt(c, head, hx, 56, { size: 12, color: C.faint })
      c.restore()
    }
    const ry = lerp(80, 92, lock)
    flow(c, colored(rest), x0, ry, 324)
    if (lock < 1) {
      c.save()
      c.globalAlpha *= 1 - lock
      txt(c, ',', x0 + hw, 56, { size: 12, color: C.faint })
      c.restore()
    }
    // floating selection bar
    const bar = out(seg(t, 2.3, 2.6)) * (1 - seg(t, 4.0, 4.3))
    if (bar > 0) {
      const bx = x0 + hw / 2 - 66
      const by = 128 - 6 * (1 - bar)
      c.save()
      c.globalAlpha *= bar
      box(c, bx, by, 132, 34, { r: 7, fill: C.p3, shadow: true })
      const hot = within(t, 3.5, 3.8)
      box(c, bx + 4, by + 4, 60, 26, { r: 5, fill: hot ? 'accent-hot' : 'accent', line: null })
      icon(c, 'lock', bx + 18, by + 17, 14, '#0f0f0f')
      txt(c, 'Lock', bx + 28, by + 17.5, { size: 11, weight: 600, color: '#0f0f0f' })
      icon(c, 'remove', bx + 82, by + 17, 15, C.muted)
      txt(c, '1.0', bx + 100, by + 17.5, { size: 10, color: C.muted, align: 'center', mono: true })
      icon(c, 'add', bx + 118, by + 17, 15, C.muted)
      c.restore()
    }
    promptBox(c, 214, 44, 'Negative')
    box(c, 32, 222, 230, 28, { r: 5, fill: C.p2, line: null })
    c.fillStyle = C.faint
    c.fillRect(32, 226, 2, 20)
    icon(c, 'lock', 46, 236, 13, C.faint)
    txt(c, 'bad quality, worst quality, sketch', 60, 236.5, { size: 11, color: C.faint })
    const [cx, cy] = track(t, [
      [0, 300, 300],
      [0.8, x0, 60],
      [1.0, x0, 60],
      [2.2, x0 + hw, 60],
      [2.9, x0 + hw, 60],
      [3.4, x0 + hw / 2 - 30, 146],
      [4.0, x0 + hw / 2 - 30, 146],
      [4.9, 330, 300],
    ])
    cursor(c, cx, cy, Math.max(click(t, 0.9), click(t, 3.5)), within(t, 0.96, 2.2))
  },
}

export const weights: Scene = {
  period: 7,
  still: 3,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const ups = [1.0, 1.7, 2.4]
    const downs = [3.8, 4.5]
    let w = 10
    ups.forEach((p) => t >= p && w++)
    downs.forEach((p) => t >= p && w--)
    const v = (w / 10).toFixed(1)
    promptBox(c, 70, 52)
    let x = 38
    const y = 96
    c.font = '400 13px "IBM Plex Sans", system-ui, sans-serif'
    const put = (s: string, color: string) => {
      txt(c, s, x, y, { size: 13, color })
      x += measure(c, s, 13)
    }
    put('1girl', C.general)
    put(', ', C.faint)
    const tag = w === 10 ? 'smile' : `(smile:${v})`
    const tw = measure(c, tag, 13)
    const bump = ups.concat(downs).some((p) => within(t, p, p + 0.25))
    box(c, x - 3, y - 11, tw + 6, 22, { r: 4, fill: bump ? 'rgba(127,168,216,0.3)' : 'rgba(127,168,216,0.16)', line: null })
    if (w === 10) put('smile', C.general)
    else {
      put('(', C.faint)
      put('smile', C.general)
      put(':', C.faint)
      put(v, C.text)
      put(')', C.faint)
    }
    put(', ', C.faint)
    put('blue hair', C.general)
    const hit = (ps: number[]) => ps.some((p) => within(t, p, p + 0.22))
    keycap(c, 'Ctrl', 128, 178, within(t, 0.7, 5.0), 56)
    keycap(c, 'icon:keyboard_arrow_up', 194, 178, hit(ups), 38)
    keycap(c, 'icon:keyboard_arrow_down', 240, 178, hit(downs), 38)
    txt(c, 'Shift for 0.05', 200, 240, { size: 10, color: C.faint, align: 'center' })
  },
}
