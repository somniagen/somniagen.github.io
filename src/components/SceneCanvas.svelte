<script lang="ts">
  import { assets, render, scenes, type SceneName } from '$lib/scenes'

  let { name, active = false }: { name: SceneName; active?: boolean } = $props()

  let canvas: HTMLCanvasElement
  let sync = () => {}
  let restart = () => {}

  $effect(() => {
    const c = canvas.getContext('2d')!
    const scene = scenes[name]
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let visible = false
    let t0 = 0
    let elapsed = 0
    const animate = () => active && visible && !motion.matches && !document.hidden

    const draw = (t: number) => w && render(c, name, t, w, h, dpr)
    const frame = (now: number) => {
      elapsed += Math.min(0.1, (now - t0) / 1000)
      t0 = now
      draw(elapsed)
      raf = requestAnimationFrame(frame)
    }
    sync = () => {
      cancelAnimationFrame(raf)
      if (animate()) {
        t0 = performance.now()
        raf = requestAnimationFrame(frame)
      } else draw(active && !motion.matches ? elapsed : scene.still)
    }
    restart = () => {
      elapsed = 0
      sync()
    }
    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(2, devicePixelRatio || 1)
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      sync()
    })
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      sync()
    })
    ro.observe(canvas)
    io.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    assets.then(() => sync())
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  })

  $effect(() => {
    if (active) restart()
    else sync()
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
