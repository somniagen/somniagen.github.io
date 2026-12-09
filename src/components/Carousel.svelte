<script lang="ts">
  import { scenes } from '$lib/scenes'
  import type { Group } from '../site'
  import SceneCanvas from './SceneCanvas.svelte'

  let { group, flip = false }: { group: Group; flip?: boolean } = $props()

  const n = $derived(group.features.length)
  let active = $state(0)
  let progress = $state(0)
  let hovered = $state(false)
  let still = $state(false)
  let focused = $state(false)
  let root: HTMLElement
  let tabs: HTMLButtonElement[] = $state([])
  // where the rail highlight sits, follows the active tab while its text expands
  let mark = $state({ top: 0, height: 0 })

  // slot of a card relative to the front one: 0 front, 1 and 2 peek behind
  const slot = (i: number) => (i - active + n) % n

  function go(i: number, focus = false) {
    active = (i + n) % n
    progress = 0
    if (focus) tabs[active]?.focus()
  }

  $effect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => (still = motion.matches)
    sync()
    motion.addEventListener('change', sync)
    let visible = false
    let raf = 0
    let last = 0
    const io = new IntersectionObserver(([e]) => (visible = e.intersectionRatio > 0.4), { threshold: [0, 0.4, 1] })
    io.observe(root)
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const t = tabs[active]
      if (t && (t.offsetTop !== mark.top || t.offsetHeight !== mark.height)) mark = { top: t.offsetTop, height: t.offsetHeight }
      if (visible && !hovered && !focused && !still && !document.hidden) {
        // one loop of the scene, then the next card
        progress = Math.min(1, progress + dt / scenes[group.features[active].scene].period)
        if (progress >= 1) go(active + 1)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame((t) => {
      last = t
      tick(t)
    })
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      motion.removeEventListener('change', sync)
    }
  })

  function onkey(e: KeyboardEvent) {
    const next = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (next) {
      e.preventDefault()
      go(active + next, true)
    } else if (e.key === 'Home') {
      e.preventDefault()
      go(0, true)
    } else if (e.key === 'End') {
      e.preventDefault()
      go(n - 1, true)
    }
  }

  let sx = 0
  let sy = 0
  let swiping = false
  function down(e: PointerEvent) {
    if (e.pointerType === 'mouse') return
    sx = e.clientX
    sy = e.clientY
    swiping = true
  }
  function up(e: PointerEvent) {
    if (!swiping) return
    swiping = false
    const dx = e.clientX - sx
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - sy) * 1.4) go(active + (dx < 0 ? 1 : -1))
  }
</script>

<div
  class="carousel"
  class:flip
  bind:this={root}
  role="region"
  aria-roledescription="carousel"
  aria-labelledby="{group.id}-title"
  onpointerenter={(e) => e.pointerType === 'mouse' && (hovered = true)}
  onpointerleave={() => (hovered = false)}
  onfocusin={(e) => (focused = (e.target as HTMLElement).matches(':focus-visible'))}
  onfocusout={() => (focused = false)}
>
  <div class="head">
    <span class="icon" aria-hidden="true">{group.icon}</span>
    <h3 id="{group.id}-title">{group.title}</h3>
    <p class="lead">{group.text}</p>
  </div>
  <div class="picker" role="tablist" aria-orientation="vertical" tabindex="-1" onkeydown={onkey}>
    <span class="rail" aria-hidden="true">
      <span class="mark" style:transform="translateY({mark.top}px)" style:height="{mark.height}px">
        <span class="fill" style:transform="scaleY({progress})"></span>
      </span>
    </span>
    {#each group.features as f, i (f.scene)}
      <button
        bind:this={tabs[i]}
        class="tab"
        class:on={i === active}
        role="tab"
        id="{group.id}-tab-{i}"
        aria-selected={i === active}
        aria-controls="{group.id}-card-{i}"
        tabindex={i === active ? 0 : -1}
        onclick={() => go(i)}
      >
        <span class="name">{f.title}</span>
        <span class="text"><span>{f.text}</span></span>
      </button>
    {/each}
  </div>
  <div class="stage" onpointerdown={down} onpointerup={up} onpointercancel={() => (swiping = false)} role="presentation">
    {#each group.features as f, i (f.scene)}
      {@const s = slot(i)}
      <div
        class="card"
        id="{group.id}-card-{i}"
        role="tabpanel"
        aria-labelledby="{group.id}-tab-{i}"
        aria-hidden={s !== 0}
        style:--s={Math.min(s, 3)}
        style:z-index={n - s}
        class:front={s === 0}
        class:gone={s > 2}
      >
        <SceneCanvas name={f.scene} t={s === 0 && !still ? progress * scenes[f.scene].period : scenes[f.scene].still} />
        {#if s !== 0}
          <button class="peek" tabindex="-1" aria-label="Show {f.title}" onclick={() => go(i)}></button>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  .carousel {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
    grid-template-rows: auto auto 1fr;
    grid-template-areas: 'head stage' 'picker stage' '. stage';
    column-gap: clamp(var(--sp-5), 5vw, 72px);
  }
  .carousel.flip {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    grid-template-areas: 'stage head' 'stage picker' 'stage .';
  }
  .head {
    grid-area: head;
    min-width: 0;
    padding-top: var(--sp-2);
  }
  .icon {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    margin-bottom: var(--sp-3);
    border-radius: var(--r-md);
    background: var(--grad-3);
    box-shadow: var(--sheen), var(--shadow-1);
    font-family: 'Material Symbols Rounded';
    font-size: 20px;
  }
  h3 {
    margin: 0 0 var(--sp-2);
    font-size: var(--fs-xl);
    font-weight: 600;
    line-height: 1.2;
  }
  .lead {
    margin: 0 0 var(--sp-5);
    color: var(--text-muted);
    line-height: 1.5;
  }
  .picker {
    grid-area: picker;
    position: relative;
    display: flex;
    flex-direction: column;
    padding-left: var(--sp-4);
    outline: none;
  }
  .rail {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 2px;
    border-radius: 1px;
    background: var(--hairline);
  }
  .mark {
    position: absolute;
    top: 0;
    left: 0;
    width: 2px;
    border-radius: 1px;
    background: var(--surface-4);
    overflow: hidden;
  }
  .fill {
    position: absolute;
    inset: 0;
    background: var(--text);
    transform-origin: top;
  }
  .tab {
    display: flex;
    flex-direction: column;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .name {
    padding: 9px 0;
    color: var(--text-faint);
    font-weight: 500;
    transition:
      color var(--dur) var(--ease),
      padding var(--dur) var(--ease);
  }
  .tab:hover .name {
    color: var(--text-muted);
  }
  .tab.on .name {
    padding-bottom: 4px;
    color: var(--text);
  }
  .text {
    display: grid;
    grid-template-rows: 0fr;
    color: var(--text-muted);
    font-size: var(--fs-sm);
    line-height: 1.5;
    opacity: 0;
    transition:
      grid-template-rows 480ms var(--ease-glide),
      opacity 480ms var(--ease-glide);
  }
  .text > span {
    overflow: hidden;
  }
  .tab.on .text {
    grid-template-rows: 1fr;
    opacity: 1;
  }
  .tab.on .text > span {
    padding-bottom: 10px;
  }
  .tab:focus-visible {
    outline: 2px solid var(--focus-line);
    outline-offset: 2px;
    border-radius: var(--r-sm);
  }

  .stage {
    grid-area: stage;
    position: relative;
    align-self: start;
    aspect-ratio: 4 / 3;
    margin-right: 40px;
    touch-action: pan-y;
  }
  .flip .stage {
    margin: 0 0 0 40px;
  }
  .card {
    --dir: 1;
    position: absolute;
    inset: 0;
    overflow: hidden;
    border: 1px solid var(--hairline);
    border-radius: var(--r-lg);
    background: var(--surface-1);
    box-shadow: var(--shadow-2);
    transform: translateX(calc(var(--s) * 20px * var(--dir))) scale(calc(1 - var(--s) * 0.06));
    transform-origin: calc(50% + 50% * var(--dir)) 50%;
    filter: brightness(calc(1 - var(--s) * 0.28));
    transition:
      transform 760ms var(--ease-glide),
      filter 760ms var(--ease-glide),
      opacity 600ms var(--ease-glide);
  }
  .flip .card {
    --dir: -1;
  }
  .card.front {
    box-shadow: var(--sheen), var(--shadow-3);
  }
  .card.gone {
    opacity: 0;
  }
  .peek {
    position: absolute;
    inset: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }

  @media (max-width: 860px) {
    .carousel,
    .carousel.flip {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto;
      grid-template-areas: 'head' 'stage' 'picker';
      gap: var(--sp-4);
    }
    .head {
      padding: 0;
    }
    .icon {
      display: none;
    }
    .lead {
      margin: 0;
    }
    h3 {
      font-size: var(--fs-lg);
    }
    .stage,
    .flip .stage {
      margin: 0 22px 0 0;
    }
    .flip .stage {
      margin: 0 0 0 22px;
    }
    .card {
      transform: translateX(calc(var(--s) * 11px * var(--dir))) scale(calc(1 - var(--s) * 0.05));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .card,
    .text,
    .mark {
      transition: none;
    }
  }
</style>
