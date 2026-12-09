import type { SceneName } from '$lib/scenes'

export const REPO = 'https://github.com/somniagen/somnia'

export interface Feature {
  scene: SceneName
  title: string
  text: string
}

export interface Group {
  id: string
  icon: string
  title: string
  text: string
  features: Feature[]
}

export const groups: Group[] = [
  {
    id: 'generate',
    icon: 'auto_awesome',
    title: 'Good images on the first try',
    text: 'Defaults tuned for WAI-Illustrious and Anima, plus the extra passes you would usually need three extensions for.',
    features: [
      { scene: 'forge', title: 'Same seed as Forge', text: 'Noise, prompt parsing and samplers work like Forge and ComfyUI, so a recipe from Civitai gives you the picture that was posted.' },
      { scene: 'hires', title: 'Second pass', text: 'Render at the native size, upscale in latent space or with an upscale model, then a few more steps add the detail.' },
      { scene: 'detailer', title: 'Face and hand detailers', text: 'YOLO finds faces and hands, repaints each one at full resolution and blends it back in.' },
      { scene: 'speed', title: 'Step cache', text: 'Steps that barely change reuse the last result. Much faster, nearly the same image.' },
      { scene: 'grid', title: 'X/Y/Z grid', text: 'Pick a few settings and get every combination on one labeled sheet.' },
    ],
  },
  {
    id: 'prompt',
    icon: 'sell',
    title: 'A prompt box that knows Danbooru',
    text: 'Tags get colored by category, completed as you type and explained when you hover them.',
    features: [
      { scene: 'autocomplete', title: 'Autocomplete', text: 'Suggestions sorted by how often a tag is used, aliases included. Start with @ to search artists.' },
      { scene: 'wiki', title: 'Wiki on hover', text: 'See what a tag means and what usually goes with it. Click a suggestion to add it.' },
      { scene: 'boilerplate', title: 'Locked boilerplate', text: 'Quality tags and the negative live in locked, greyed out blocks. LoRA trigger words can become one with a click.' },
      { scene: 'weights', title: 'Weights from the keyboard', text: 'Ctrl+Up and Ctrl+Down change the weight of the tag under the cursor. No typing brackets.' },
    ],
  },
  {
    id: 'models',
    icon: 'deployed_code',
    title: 'Models without leaving the app',
    text: 'Civitai and Hugging Face are built in, example images and their prompts included.',
    features: [
      { scene: 'browse', title: 'Browse and download', text: 'Search, filter by base model and download with resume. Updates to models you have show up by themselves.' },
      { scene: 'recreate', title: 'Recreate any example', text: 'Open an example and hit Use all. Prompt, settings and LoRAs carry over, and whatever is missing installs in one click.' },
      { scene: 'lora', title: 'LoRA weights', text: 'Sliders fill from zero and turn red when a LoRA goes negative. Every LoRA remembers the weight you like it at.' },
    ],
  },
  {
    id: 'edit',
    icon: 'brush',
    title: 'Fix it in place',
    text: 'Inpainting, cutouts and comparisons work on anything in your gallery.',
    features: [
      { scene: 'inpaint', title: 'Smart inpainter', text: 'The brush snaps to edges, YOLO can select faces and hands for you, and the result renders live inside the area.' },
      { scene: 'bgremove', title: 'Background removal', text: 'A transparent cutout in one click, with a model trained on anime art.' },
      { scene: 'compare', title: 'Compare', text: 'Drag a divider between two images, zoom both at once and see which settings differ.' },
      { scene: 'stacks', title: 'Stacks', text: 'Variations, detail passes and edits file themselves under the original instead of flooding the gallery.' },
    ],
  },
  {
    id: 'anywhere',
    icon: 'devices',
    title: 'Runs on your PC, works on your phone',
    text: 'Every screen is built for touch as much as for a mouse.',
    features: [
      { scene: 'spectate', title: 'Watch from any device', text: 'Queue on the desktop and watch it render on your phone. Switching devices never stops a job.' },
      { scene: 'notify', title: 'Notifications', text: 'Add it to your home screen and get a ping when the queue is done.' },
      { scene: 'plugins', title: 'Plugins', text: 'Drop a folder in plugins to add pages, image actions or job hooks. Edits reload while it runs.' },
    ],
  },
]
