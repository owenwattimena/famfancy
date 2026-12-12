<!--
  Halaman review konten untuk Owen (ARSITEKTUR §8.3), dibuka lewat #/review.
  Semua soal tampil dengan jawaban, pembahasan, dan ayat, supaya bisa diperiksa tanpa membuka JSON.
-->
<script lang="ts">
  import { go } from '../app/router.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { kuisItems } from '../content/load';
  import type { Label, Level } from '../content/schema';

  const items = kuisItems('natal');
  const LEVELS: Level[] = ['anak', 'mudah', 'sedang', 'sulit'];
  let label = $state<Label | 'semua'>('semua');
  const shown = $derived(items.filter((i) => label === 'semua' || i.label === label));
  const count = (l: Label) => items.filter((i) => i.label === l).length;
</script>

<main class="screen">
  <TopBar title="Review konten · Kuis Natal" onback={() => go({ name: 'beranda' })} />
  <div class="body">
    <p class="tiny muted">
      {items.length} soal · {count('alkitab')} Alkitab · {count('tradisi')} Tradisi · {count('umum')} Umum ·
      {items.filter((i) => i.reviewed).length} sudah direview. Catat nomor soal yang perlu diubah.
    </p>
    <div class="row filters">
      {#each ['semua', 'alkitab', 'tradisi', 'umum'] as l}
        <button class="chip" aria-pressed={label === l} onclick={() => (label = l as Label | 'semua')}>{l}</button>
      {/each}
    </div>

    {#each LEVELS as lv}
      {@const list = shown.filter((i) => i.level === lv)}
      {#if list.length}
        <h2 class="h2 lv">{lv[0].toUpperCase() + lv.slice(1)} ({list.length})</h2>
        {#each list as i (i.id)}
          <article class="card item">
            <div class="row tiny">
              <b>#{i.id.split('-').at(-1)}</b>
              <span class="chip lbl-{i.label}">{i.label}</span>
              {#if i.ref}<span class="ref">{i.ref}</span>{/if}
              <span class="spacer"></span>
              <span class="chip" class:ok={i.reviewed}>{i.reviewed ? '✓ direview' : 'draf'}</span>
            </div>
            <p class="q">{i.soal}</p>
            <ol type="A">
              {#each i.opsi as o, k}<li class:right={k === i.benar}>{o}{k === i.benar ? ' ✓' : ''}</li>{/each}
            </ol>
            <p class="ex">{i.pembahasan}</p>
          </article>
        {/each}
      {/if}
    {/each}
  </div>
</main>

<style>
  .filters {
    flex-wrap: wrap;
    gap: 6px;
  }
  .filters .chip {
    border: 0;
    font-size: 0.85rem;
    padding: 6px 12px;
  }
  .filters .chip[aria-pressed='true'] {
    background: var(--ink);
    color: var(--bg);
  }
  .lv {
    margin-top: 10px;
  }
  .item {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .q {
    font-weight: 800;
    margin: 0;
  }
  ol {
    margin: 0;
    padding-left: 22px;
  }
  .right {
    color: var(--ok);
    font-weight: 800;
  }
  .ex {
    margin: 0;
    font-size: 0.9rem;
    color: var(--ink-2);
    line-height: 1.45;
  }
  .ref {
    color: var(--accent);
    font-weight: 800;
  }
  .ok {
    background: #e7f5ec;
    color: var(--ok);
  }
  .lbl-alkitab { background: #e3efe7; color: #1f5e3b; }
  .lbl-tradisi { background: #f6e7bf; color: #7a5a10; }
</style>
