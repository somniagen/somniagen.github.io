<script lang="ts">
  import { assets, render, type SceneName } from '$lib/scenes'
  import { onPic } from '$lib/scenes/kit'

  // the carousel owns the clock, so the scene and the slide indicator never drift apart
  let { name, t }: { name: SceneName; t: number } = $props()

  let canvas: HTMLCanvasElement
  let ctx: CanvasRenderingContext2D | null = null
  let w = $state(0)
  let h = $state(0)
  let dpr = $state(1)
  let ready = $state(false)
  // only scenes near the viewport draw (and so fetch their renders)
  let near = $state(false)
  let redraw = $state(0)

  $effect(() => {
    ctx = canvas.getContext('2d')
    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(2, devicePixelRatio || 1)
      canvas.width = Math.round(r.width * dpr)
      canvas.height = Math.round(r.height * dpr)
      w = r.width
      h = r.height
      redraw++
    })
    const io = new IntersectionObserver(([e]) => (near = e.isIntersecting), { rootMargin: '800px 0px' })
    ro.observe(canvas)
    io.observe(canvas)
    const off = onPic(() => redraw++)
    assets.then(() => (ready = true))
    return () => {
      ro.disconnect()
      io.disconnect()
      off()
    }
  })

  $effect(() => {
    if (ctx && w && ready && near && redraw) render(ctx, name, t, w, h, dpr)
  })
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
