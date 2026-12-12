<script lang="ts">
  import { Button } from '$lib/ui'
  import { startHero } from '$lib/hero-gl'
  import banner from '../assets/banner.webp'
  import bannerSmall from '../assets/banner-1600.webp'
  import mask from '../assets/mask.webp'
  import Logo from './Logo.svelte'
  import GitHubMark from './GitHubMark.svelte'
  import { REPO } from '../site'

  let hero: HTMLElement
  let canvas: HTMLCanvasElement
  let live = $state(false)

  // portrait screens crop toward the face
  const focus = (): [number, number] => (innerWidth / innerHeight < 0.9 ? [0.88, 0.3] : [0.62, 0.3])

  $effect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    return startHero(canvas, {
      sources: [
        { src: bannerSmall, width: 1600 },
        { src: banner, width: 2918 },
      ],
      aspect: 2918 / 1638,
      mask,
      focus,
      reduced: () => motion.matches,
      onready: () => (live = true),
      onlost: () => (live = false),
    })
  })

  // scroll progress drives the contraction in css, the page itself scrolls normally
  $effect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    const update = () => {
      raf = 0
      const p = motion.matches ? 0 : Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.9)))
      hero.style.setProperty('--p', p.toFixed(4))
    }
    const onscroll = () => (raf ||= requestAnimationFrame(update))
    update()
    addEventListener('scroll', onscroll, { passive: true })
    addEventListener('resize', onscroll)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onscroll)
      removeEventListener('resize', onscroll)
    }
  })
</script>

<section class="hero" bind:this={hero}>
  <div class="art">
    <img
      src={bannerSmall}
      srcset="{bannerSmall} 1600w, {banner} 2918w"
      sizes="(max-aspect-ratio: 9/10) 240vh, 100vw"
      alt="A girl in a silver circlet whose long white hair opens onto a painted galaxy"
      fetchpriority="high"
    />
    <canvas bind:this={canvas} class:live aria-hidden="true"></canvas>
    <div class="fade"></div>
  </div>
  <div class="copy">
    <h1><Logo size={44} /> Somnia</h1>
    <p>A local image generation studio for Illustrious, Anima and Krea 2. Great results with the default settings, a smart inpainter, and a UI that works just as well on your phone.</p>
    <div class="cta">
      <Button variant="primary" icon="download" href="#start">Get started</Button>
      <Button href={REPO} target="_blank" rel="noopener">
        <span class="gh"><GitHubMark /> GitHub</span>
      </Button>
    </div>
  </div>
  <a class="scroll" href="#features" aria-label="Scroll to features">
    <span>Scroll</span>
    <span class="beam" aria-hidden="true"></span>
  </a>
</section>

<style>
  .hero {
    --p: 0;
    position: relative;
    height: 100vh;
    height: 100svh;
    min-height: 480px;
  }
  .art {
    position: absolute;
    inset: 0;
    overflow: hidden;
    clip-path: inset(calc(var(--p) * 7%) calc(var(--p) * 5%) round calc(var(--p) * 32px));
    transform: translateY(calc(var(--p) * 6%));
    will-change: clip-path, transform;
  }
  img,
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: scale(calc(1 + var(--p) * 0.08));
  }
  img {
    object-fit: cover;
    object-position: 62% 30%;
  }
  canvas {
    display: block;
    opacity: 0;
    transition: opacity 400ms var(--ease);
  }
  canvas.live {
    opacity: 1;
  }
  .fade {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(0deg, var(--bg) 0%, var(--overlay) 30%, transparent 55%),
      linear-gradient(90deg, var(--scrim) 0%, transparent 50%);
    opacity: calc(1 - var(--p) * 0.6);
    pointer-events: none;
  }
  .copy {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    max-width: 1120px;
    margin: 0 auto;
    padding: 0 var(--sp-5) clamp(110px, 14vh, 150px);
    opacity: calc(1 - var(--p) * 1.8);
    transform: translateY(calc(var(--p) * -60px));
  }
  h1 {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    margin: 0 0 var(--sp-3);
    font-size: clamp(2.5rem, 5vw, 3.5rem);
    font-weight: 600;
    letter-spacing: 0.02em;
    line-height: 1;
    text-shadow: 0 2px 24px var(--bg);
  }
  p {
    max-width: 30em;
    margin: 0 0 var(--sp-5);
    color: var(--text-muted);
    font-size: var(--fs-lg);
    line-height: 1.5;
    text-shadow: 0 1px 12px var(--bg);
  }
  .cta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-3);
  }
  .cta :global(.btn) {
    --h: 42px;
    padding: 0 18px;
  }
  .gh {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .scroll {
    position: absolute;
    left: 50%;
    bottom: max(var(--sp-4), env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--sp-2);
    padding: var(--sp-2) var(--sp-3);
    color: var(--text-faint);
    font-size: var(--fs-xs);
    letter-spacing: 0.04em;
    text-decoration: none;
    transform: translateX(-50%);
    opacity: calc(1 - var(--p) * 5);
    transition: color var(--dur) var(--ease);
  }
  .scroll:hover {
    color: var(--text);
  }
  .beam {
    position: relative;
    width: 1px;
    height: 44px;
    overflow: hidden;
    background: var(--hairline);
  }
  .beam::after {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    width: 1px;
    height: 18px;
    background: linear-gradient(180deg, transparent, var(--text));
    box-shadow: 0 0 6px var(--text);
    animation: beam 2.2s var(--ease) infinite;
  }
  @keyframes beam {
    0% {
      transform: translateY(-18px);
    }
    65%,
    100% {
      transform: translateY(44px);
    }
  }

  @media (max-width: 720px) {
    .fade {
      background: linear-gradient(0deg, var(--bg) 0%, var(--overlay) 38%, transparent 62%);
    }
    .copy {
      padding: 0 var(--sp-4) 104px;
    }
    h1 {
      font-size: 2.4rem;
    }
    p {
      font-size: var(--fs-md);
    }
    .cta :global(.btn) {
      flex: 1;
    }
  }
  @media (max-aspect-ratio: 9/10) {
    img {
      object-position: 88% 30%;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .beam::after {
      animation: none;
      transform: translateY(13px);
    }
  }
</style>
