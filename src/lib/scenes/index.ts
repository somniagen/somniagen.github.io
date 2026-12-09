import { C, H, W, loadAll, type Ctx } from './kit'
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

// canvas text and icons need the webfonts, scenes need the renders
const names = ['a', 'a_base', 'a_sunset', 'a_pink', 'a_cut', 'a_hairmask', 'a_face_lo', 'a_face_hi', 'b', 'b_det', 'b_face_lo', 'b_face_hi', 'c1', 'c2', 'c3', 'var_1', 'var_2', 'var_3', 'grid_3_12', 'grid_3_28', 'grid_6_12', 'grid_9_12', 'grid_9_28', 'p_a', 'p_det', 'p_pink']
// the page is prerendered on the server, where there is nothing to load
export const assets =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all([
        loadAll(names),
        document.fonts.load('20px "Material Symbols Rounded"', 'search'),
        ...['400', '500', '600'].map((w) => document.fonts.load(`${w} 12px "IBM Plex Sans"`)),
        ...['400', '500'].map((w) => document.fonts.load(`${w} 12px "IBM Plex Mono"`)),
      ]).catch(() => {})

