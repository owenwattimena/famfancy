<!-- Pratinjau cerita bergaya kartu (H-83). -->
<script lang="ts">
  import { bylineOf, type Kalimat } from './logic';

  let { title, at, lines, full = false }: { title: string; at: number; lines: Kalimat[]; full?: boolean } = $props();
  const date = $derived(new Date(at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }));
</script>

<article class="story">
  <div class="tiny meta">FamFancy · {date}</div>
  <h2 class="h2">{title || 'Tanpa judul'}</h2>
  {#if full}
    {#each lines as l, i (i)}
      <p class="line">{l.text}{#if l.author}<span class="by">&nbsp;— {l.author}</span>{/if}</p>
    {/each}
  {:else}
    <p class="line clamp">{lines.map((l) => l.text).join(' ')}</p>
  {/if}
  <div class="tiny meta">{bylineOf(lines)}</div>
</article>

<style>
  .story {
    background: var(--hero);
    color: var(--hero-ink);
    border-radius: var(--r-md);
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .h2 {
    color: inherit;
    margin: 0;
  }
  .meta {
    opacity: 0.8;
  }
  .line {
    margin: 0;
    font: 600 1rem/1.55 var(--font-display);
    opacity: 0.95;
  }
  .clamp {
    display: -webkit-box;
    -webkit-line-clamp: 5;
    line-clamp: 5;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .by {
    font: 700 0.8rem var(--font-body);
    opacity: 0.7;
  }
</style>
