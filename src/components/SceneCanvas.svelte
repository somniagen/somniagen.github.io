<script lang="ts">
  import { assets, render, warm, type SceneName } from '$lib/scenes'
  import { onPic } from '$lib/scenes/kit'

  // the carousel owns the clock, so the scene and the slide indicator never drift apart
  // only the front card and the one after it fetch their whole timeline, peeking cards just draw their still frame
  let { name, t, warmUp = false }: { name: SceneName; t: number; warmUp?: boolean } = $props()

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
    // layout size, not the transformed rect: cards behind the front one are scaled down
    const fit = () => {
      dpr = Math.min(3, Math.max(1, devicePixelRatio || 1))
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      redraw++
    }
    const ro = new ResizeObserver(fit)
    // browser zoom changes the pixel ratio without resizing the element
    let mq: MediaQueryList
    const watch = () => {
      mq = matchMedia(`(resolution: ${devicePixelRatio}dppx)`)
      mq.addEventListener('change', onzoom, { once: true })
    }
    const onzoom = () => {
      fit()
      watch()
    }
    watch()
    const io = new IntersectionObserver(([e]) => (near = e.isIntersecting), { rootMargin: '800px 0px' })
    ro.observe(canvas)
    io.observe(canvas)
    const off = onPic(() => redraw++)
    assets.then(() => (ready = true))
    return () => {
      ro.disconnect()
      io.disconnect()
      mq.removeEventListener('change', onzoom)
      off()
    }
  })

  $effect(() => {
    if (near && warmUp) warm(name)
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
