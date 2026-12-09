import { C, H, W, art, type Ctx } from './kit'
import { detailer, forge, grid, hires, speed } from './generate'
import { autocomplete, boilerplate, weights, wiki } from './prompt'
import { browse, lora, recreate } from './models'
import { bgremove, compare, inpaint, stacks } from './edit'
import { notify, plugins, spectate } from './anywhere'

export interface Scene {
  period: number
  // frame shown when paused or with reduced motion
  still: number
  draw(c: Ctx, t: number): void
}

export const scenes = { forge, hires, detailer, speed, grid, autocomplete, wiki, boilerplate, weights, browse, recreate, lora, inpaint, bgremove, compare, stacks, spectate, notify, plugins }
export type SceneName = keyof typeof scenes

export function render(c: Ctx, name: SceneName, t: number, w: number, h: number, dpr: number) {
  const s = scenes[name]
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.fillStyle = C.bg
  c.fillRect(0, 0, w, h)
  const k = Math.min(w / W, h / H)
  c.translate((w - W * k) / 2, (h - H * k) / 2)
  c.scale(k, k)
  c.globalAlpha = 1
  s.draw(c, t % s.period)
}

// canvas text and icons need the webfonts loaded first
export const assets = Promise.all([
  art.decode().catch(() => {}),
  document.fonts.load('20px "Material Symbols Rounded"', 'search'),
  document.fonts.load('500 12px "IBM Plex Sans"'),
]).catch(() => {})
