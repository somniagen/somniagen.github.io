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
    text: 'Defaults tuned for WAI-Illustrious, Anima and Krea 2, plus the extra passes you would usually need three extensions for.',
    features: [
      { scene: 'hires', title: 'Second pass', text: 'Render at the native size, upscale, then a few more steps add the detail back.' },
      { scene: 'detailer', title: 'Face and hand detailers', text: 'YOLO finds faces and hands, repaints each one at full resolution and blends it back in.' },
      { scene: 'refiner', title: 'Refine with Krea 2', text: 'Render with Illustrious or Anima, then let Krea 2 repaint it as the second pass, with its own prompt and LoRAs.' },
      { scene: 'grid', title: 'X/Y/Z grid', text: 'Pick a few settings or LoRAs and get every combination on one labeled sheet.' },
      { scene: 'speed', title: 'Step cache', text: 'Steps that barely change reuse the last result. Much faster, nearly the same image.' },
      { scene: 'forge', title: 'Same seed as Forge', text: 'Noise, prompt parsing and samplers match Forge, so a recipe from Civitai gives you the picture that was posted.' },
    ],
  },
  {
    id: 'prompt',
    icon: 'sell',
    title: 'A prompt box that keeps up',
    text: 'Tags are colored, completed as you type and explained when you hover them. Krea 2 gets a writer of its own.',
    features: [
      { scene: 'autocomplete', title: 'Autocomplete', text: 'Suggestions sorted by how often a tag is used, aliases included. Start with @ to search artists.' },
      { scene: 'wiki', title: 'Wiki on hover', text: 'See what a tag means and what usually goes with it. Click a suggestion to add it.' },
      { scene: 'helper', title: 'Prompt helper', text: 'Write tags or a rough idea and hit Perfect to get the long caption Krea 2 wants, composed for your aspect ratio. Runs on Claude Code or any ACP agent, with no tools or file access.' },
      { scene: 'boilerplate', title: 'Locked boilerplate', text: 'Select the tags you always use and lock them. They stay greyed out and out of your way.' },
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
      { scene: 'inpaint', title: 'Smart inpainter', text: 'Scribble over something and the selection snaps to its edges. The result renders live inside the area.' },
      { scene: 'bgremove', title: 'Background removal', text: 'A transparent cutout in one click, with a model trained on anime art.' },
      { scene: 'compare', title: 'Compare', text: 'Drag a divider between two images and see exactly which settings and tags differ.' },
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
