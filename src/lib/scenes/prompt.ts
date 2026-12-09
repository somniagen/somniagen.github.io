import { C, box, caret, chip, cursor, ease, fade, icon, keycap, lerp, measure, out, runs, seg, track, txt } from './kit'
import type { Scene } from './index'

const SEP = C.faint

// colors a comma separated prompt like the app's tag coloring
function colored(s: string, cats: Record<string, string>): [string, string][] {
  const out: [string, string][] = []
  s.split(/(,\s*)/).forEach((p) => {
    if (!p) return
    if (/^,\s*$/.test(p)) out.push([p, SEP])
    else out.push([p, cats[p.replace(/[()]/g, '').replace(/:[\d.]+$/, '')] ?? C.text])
  })
  return out
}

export const autocomplete: Scene = {
  period: 8,
  still: 2.2,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const cats: Record<string, string> = { '1girl': C.general, long_hair: C.general, smile: C.general, '@wlop': C.artist }
    let text: string
    let menu: { items: [string, string, string][]; sel: number } | null = null
    const a = '1girl, long_hair, sm'
    const b = '1girl, long_hair, smile, '
    if (t < 1.3) text = a.slice(0, Math.floor(seg(t, 0.3, 1.3) * a.length))
    else if (t < 2.8) {
      text = a
      menu = {
        items: [
          ['smile', '2.9M', C.general],
          ['small_breasts', '1.2M', C.general],
          ['smirk', '412k', C.general],
          ['smug', '96k', C.general],
        ],
        sel: 0,
      }
    } else if (t < 4.2) text = b + '@wlop'.slice(0, Math.floor(seg(t, 3.1, 3.7) * 5))
    else text = b + '@wlop, '
    if (t >= 3.5 && t < 4.2) menu = { items: [['@wlop', '2.3k', C.artist]], sel: 0 }

    box(c, 24, 40, 352, 64, { r: 8, fill: C.p1 })
    txt(c, 'Prompt', 24, 24, { size: 10, color: C.faint })
    const end = runs(c, colored(text, cats), 36, 62, 12)
    caret(c, end, 62, t)
    if (menu) {
      const x = Math.min(end - 30, 190)
      const k = out(seg(t, t < 2.8 ? 1.3 : 3.5, t < 2.8 ? 1.5 : 3.7))
      c.save()
      c.globalAlpha *= k
      box(c, x, 76 + 8 * (1 - k), 180, menu.items.length * 24 + 8, { r: 6, fill: C.p2, shadow: true })
      menu.items.forEach(([name, count, color], i) => {
        const y = 84 + 8 * (1 - k) + i * 24
        if (i === menu!.sel) box(c, x + 4, y, 172, 22, { r: 4, fill: C.p4, line: null })
        txt(c, name, x + 12, y + 11.5, { size: 11, color })
        txt(c, count, x + 168, y + 11.5, { size: 10, color: C.faint, align: 'right', mono: true })
      })
      c.restore()
    }
    const enter = (t > 2.6 && t < 2.9) || (t > 4.0 && t < 4.3)
    keycap(c, 'Enter', 296, 236, enter, 56)
  },
}

export const wiki: Scene = {
  period: 8.5,
  still: 2.6,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const cats: Record<string, string> = { '1girl': C.general, twintails: C.general, smile: C.general, school_uniform: C.general, hair_ribbon: C.general }
    const base = '1girl, twintails, smile, school_uniform'
    const added = t > 4.1
    box(c, 24, 30, 352, 44, { r: 8, fill: C.p1 })
    const parts = colored(added ? base + ', hair_ribbon' : base, cats)
    const end = runs(c, parts, 36, 52, 12)
    const tx = 36 + measure(c, '1girl, ', 12)
    const tw = measure(c, 'twintails', 12)
    const hover = t > 1.1 && t < 4.6
    if (hover) {
      c.fillStyle = C.general
      c.fillRect(tx, 60, tw, 1)
    }
    const k = out(seg(t, 1.2, 1.45)) * (1 - seg(t, 4.4, 4.7))
    const card = { x: 70, y: 84, w: 250, h: 150 }
    if (k > 0) {
      c.save()
      c.globalAlpha *= k
      box(c, card.x, card.y + 6 * (1 - k), card.w, card.h, { r: 8, fill: C.p2, shadow: true })
      const y = card.y + 6 * (1 - k)
      txt(c, 'twintails', card.x + 14, y + 20, { size: 13, color: C.general, weight: 600 })
      txt(c, '1.9M', card.x + card.w - 14, y + 20, { size: 10, color: C.faint, align: 'right', mono: true })
      txt(c, 'Hair tied into two bunches, one on', card.x + 14, y + 44, { size: 11, color: C.muted })
      txt(c, 'each side of the head.', card.x + 14, y + 60, { size: 11, color: C.muted })
      txt(c, 'Often with', card.x + 14, y + 86, { size: 10, color: C.faint })
      let x = card.x + 14
      for (const r of ['hair_ribbon', 'long_hair', 'hair_bow']) {
        const pressed = r === 'hair_ribbon' && t > 3.4 && t < 3.6
        x += chip(c, r, x, y + 100, { color: C.general, icon: 'add', fill: pressed ? C.p4 : C.p3 }) + 6
      }
      c.restore()
    }
    // the clicked suggestion flies into the prompt
    const fly = ease(seg(t, 3.55, 4.1))
    if (fly > 0 && fly < 1) {
      const x = lerp(card.x + 14, end + 6, fly)
      const y = lerp(card.y + 100, 42, fly)
      chip(c, 'hair_ribbon', x, y, { color: C.general })
    }
    const path: [number, number, number][] = [
      [0, 300, 250],
      [1.0, tx + tw / 2, 54],
      [2.6, tx + tw / 2, 54],
      [3.3, card.x + 50, card.y + 110],
      [4.4, card.x + 50, card.y + 110],
      [5.4, 330, 260],
    ]
    let p = path[0]
    for (let i = 1; i < path.length; i++) {
      const [ta, xa, ya] = path[i - 1]
      const [tb, xb, yb] = path[i]
      if (t >= ta && t <= tb) {
        const f = ease((t - ta) / (tb - ta))
        p = [t, lerp(xa, xb, f), lerp(ya, yb, f)]
        break
      }
      if (t > tb) p = path[i]
    }
    cursor(c, p[1], p[2], t > 3.4 && t < 3.6)
  },
}

export const boilerplate: Scene = {
  period: 8.5,
  still: 5,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const cats: Record<string, string> = { '1girl': C.general, smile: C.general, white_hair: C.general, looking_back: C.general }
    txt(c, 'Prompt', 24, 20, { size: 10, color: C.faint })
    box(c, 24, 30, 352, 132, { r: 8, fill: C.p1 })
    const locked = (y: number, label: string, color: string, w = 332) => {
      box(c, 34, y, w, 28, { r: 5, fill: C.p2, line: null })
      c.fillStyle = color
      c.fillRect(34, y + 4, 2, 20)
      icon(c, 'lock', 48, y + 14, 13, C.faint)
      txt(c, label, 62, y + 14.5, { size: 11, color: C.faint })
    }
    locked(40, 'masterpiece, best quality, amazing quality', C.faint)
    const add = ease(seg(t, 3.7, 4.2))
    const free = '1girl, smile, white_hair, looking_back'
    const typed = free.slice(0, Math.floor(seg(t, 0.4, 2.2) * free.length))
    const freeY = lerp(86, 120, add)
    if (add > 0) {
      c.save()
      c.globalAlpha *= add
      locked(74, 'velina airgid', C.lora, 120)
      c.restore()
    }
    const end = runs(c, colored(typed, cats), 40, freeY, 12)
    if (t < 3.6) caret(c, end, freeY, t)
    const sug = out(seg(t, 2.4, 2.7)) * (1 - seg(t, 3.6, 3.9))
    txt(c, 'Trigger words', 24, 180, { size: 10, color: C.faint })
    if (sug > 0) {
      c.save()
      c.globalAlpha *= sug
      chip(c, 'velina airgid', 24, 190, { color: C.lora, icon: 'lock', fill: t > 3.3 && t < 3.5 ? C.p4 : C.p3, h: 24, size: 11 })
      c.restore()
    }
    txt(c, 'Negative', 24, 234, { size: 10, color: C.faint })
    box(c, 24, 244, 352, 40, { r: 8, fill: C.p1 })
    box(c, 32, 250, 336, 28, { r: 5, fill: C.p2, line: null })
    icon(c, 'lock', 46, 264, 13, C.faint)
    txt(c, 'bad quality, worst quality, worst detail', 60, 264.5, { size: 11, color: C.faint })
    const [cx, cy] = track(t, [
      [2.5, 340, 300],
      [3.2, 80, 204],
      [3.6, 80, 204],
      [4.4, 300, 310],
    ])
    if (t > 2.4 && t < 4.4) cursor(c, cx, cy, t > 3.3 && t < 3.5)
  },
}

export const weights: Scene = {
  period: 7,
  still: 3,
  draw(c, t) {
    c.globalAlpha = fade(t, this.period)
    const ups = [1.0, 1.7, 2.4]
    const downs = [3.8, 4.5]
    let w = 1
    ups.forEach((p) => t >= p && (w += 0.1))
    downs.forEach((p) => t >= p && (w -= 0.1))
    w = Math.round(w * 10) / 10
    box(c, 24, 70, 352, 52, { r: 8, fill: C.p1 })
    let x = 38
    x = runs(c, [['1girl', C.general], [', ', SEP]], x, 96, 13)
    const tag = w === 1 ? 'smile' : `(smile:${w.toFixed(1)})`
    const tw = measure(c, tag, 13)
    box(c, x - 2, 86, tw + 4, 20, { r: 3, fill: 'rgba(127,168,216,0.18)', line: null })
    if (w === 1) x = runs(c, [['smile', C.general]], x, 96, 13)
    else x = runs(c, [['(', C.faint], ['smile', C.general], [':', C.faint], [w.toFixed(1), C.text], [')', C.faint]], x, 96, 13)
    runs(c, [[', ', SEP], ['looking_at_viewer', C.general]], x, 96, 13)
    const ctrl = t > 0.7 && t < 5.0
    const hit = (ps: number[]) => ps.some((p) => t >= p && t < p + 0.2)
    keycap(c, 'Ctrl', 132, 176, ctrl, 52)
    keycap(c, '\u2191', 196, 176, hit(ups))
    keycap(c, '\u2193', 238, 176, hit(downs))
    txt(c, 'Shift for 0.05', 200, 236, { size: 10, color: C.faint, align: 'center' })
  },
}
