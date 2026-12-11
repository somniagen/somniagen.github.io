import { C, H, W, type Ctx } from './kit'
import { detailer, forge, grid, hires, speed } from './generate'
import { autocomplete, boilerplate, weights, wiki } from './prompt'
import { browse, lora, recreate } from './models'
import { bgremove, compare, inpaint, stacks } from './edit'
import { notify, plugins, spectate } from './anywhere'
import { helper, refiner } from './krea'

export interface Scene {
  period: number
  // frame shown when paused or with reduced motion
  still: number
  draw(c: Ctx, t: number): void
}

export const scenes = { forge, hires, detailer, refiner, speed, grid, helper, autocomplete, wiki, boilerplate, weights, browse, recreate, lora, inpaint, bgremove, compare, stacks, spectate, notify, plugins }
export type SceneName = keyof typeof scenes

export function render(c: Ctx, name: SceneName, t: number, w: number, h: number, dpr: number) {
  const s = scenes[name]
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  c.fillStyle = C.bg
  c.fillRect(0, 0, w, h)
  const k = Math.min(w / W, h / H)
  c.translate((w - W * k) / 2, (h - H * k) / 2)
  c.scale(k, k)
  c.globalAlpha = 1
  c.filter = 'none'
  s.draw(c, t % s.period)
}

// canvas text and icons need the webfonts; renders load per scene as they are drawn
export const assets =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all([
        document.fonts.load('20px "Material Symbols Rounded"', 'search'),
        ...['400', '500', '600'].map((w) => document.fonts.load(`${w} 12px "IBM Plex Sans"`)),
        ...['400', '500'].map((w) => document.fonts.load(`${w} 12px "IBM Plex Mono"`)),
      ]).catch(() => {})

// a scene asks for its renders as it draws them, so a dry run over its timeline starts every download up front
const warmed = new Set<SceneName>()
export function warm(name: SceneName) {
  if (warmed.has(name)) return
  warmed.add(name)
  const c = document.createElement('canvas').getContext('2d')
  if (!c) return
  const s = scenes[name]
  for (let t = 0; t < s.period; t += 0.25) render(c, name, t, 1, 1, 1)
}
