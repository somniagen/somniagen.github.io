<script lang="ts">
  import { groups } from '../site'
  import Carousel from './Carousel.svelte'
</script>

<section class="features" id="features" aria-labelledby="features-title">
  <header>
    <h2 id="features-title">Everything built in</h2>
    <p>No extensions to hunt down. It all ships in the box and runs on your own GPU.</p>
  </header>
  <div class="list">
    {#each groups as g, i (g.id)}
      <Carousel group={g} flip={i % 2 === 1} />
    {/each}
  </div>
</section>

<style>
  .features {
    max-width: 1120px;
    margin: 0 auto;
    padding: var(--sp-6) var(--sp-5);
  }
  header {
    margin-bottom: var(--sp-6);
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: clamp(80px, 10vw, 128px);
  }
  h2 {
    margin: 0 0 var(--sp-2);
    font-size: var(--fs-xl);
    font-weight: 600;
  }
  p {
    margin: 0;
    color: var(--text-muted);
  }
  @media (max-width: 720px) {
    .features {
      padding: var(--sp-6) var(--sp-4);
    }
  }
</style>
