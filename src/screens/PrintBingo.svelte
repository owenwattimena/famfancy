<!--
  H-60 Cetak kartu Bingo. Halaman cetak browser (bisa disimpan sebagai PDF), 4 kartu per halaman A4, tanpa library PDF.
  Isi kartu dihitung dari kode cetak + nomor, jadi tidak ada yang perlu disimpan.
-->
<script lang="ts">
  import { go } from '../app/router.svelte';
  import { app } from '../app/store.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { bingoWords } from '../content/load';
  import { SEASONS, seasonInfo } from '../content/seasons';
  import type { Season } from '../core/types';
  import { makeCard } from '../games/bingo/card';
  import CardGrid from '../games/bingo/CardGrid.svelte';
  import { currentCode } from '../games/bingo/current';
  import { MAX_KARTU } from '../games/bingo/logic';

  let season = $state<Season>(app.session?.season ?? 'natal');
  let count = $state(20);
  let from = $state(1);

  const words = $derived(bingoWords(season));
  const code = $derived(currentCode(season));
  const emoji = $derived(Object.fromEntries(words.flatMap((w) => (w.emoji ? [[w.kata, w.emoji]] : []))));
  const to = $derived(Math.min(MAX_KARTU, from + count - 1));
  const numbers = $derived(Array.from({ length: to - from + 1 }, (_, i) => from + i));
  const pages = $derived(Array.from({ length: Math.ceil(numbers.length / 4) }, (_, p) => numbers.slice(p * 4, p * 4 + 4)));
  const kata = $derived(words.map((w) => w.kata));
</script>

<main class="screen no-print">
  <TopBar title="🖨️ Cetak kartu Bingo" onback={() => go({ name: 'beranda' })} />
  <div class="body">
    <div class="settings-form">
      <fieldset>
        <legend>Musim</legend>
        {#each SEASONS as s}
          <button class="opt" aria-pressed={season === s.id} disabled={!bingoWords(s.id).length} onclick={() => (season = s.id)}>
            {s.name}{bingoWords(s.id).length ? '' : ' (segera)'}
          </button>
        {/each}
      </fieldset>
      <fieldset>
        <legend>Jumlah kartu</legend>
        {#each [8, 12, 20, 32, 40] as n}
          <button class="opt" aria-pressed={count === n} onclick={() => (count = n)}>{n}</button>
        {/each}
      </fieldset>
      <label class="from">
        <span class="tiny lbl">Mulai dari nomor</span>
        <input type="number" min="1" max={MAX_KARTU} bind:value={from} onchange={() => (from = Math.max(1, Math.min(MAX_KARTU, Math.floor(from || 1))))} />
      </label>
    </div>
    <div class="card info">
      <div>Kartu <b>No. {String(from).padStart(2, '0')}–{String(to).padStart(2, '0')}</b> · {pages.length} halaman A4</div>
      <div class="tiny muted">Kode cetak <b>{code}</b> tertulis di setiap kartu. Saat bermain, host memasukkan nomor kartu untuk memeriksa bingo.</div>
      <div class="tiny muted">Satu orang satu kartu. Siapkan pulpen untuk mencoret.</div>
    </div>
    <div class="tiny lbl">Pratinjau</div>
    <div class="preview">
      <CardGrid cells={makeCard(code, from, kata)} {emoji} number={from} {code} title="Bingo {seasonInfo(season).name}" />
    </div>
  </div>
  <div class="bottom">
    <button class="btn" disabled={!words.length} onclick={() => window.print()}>🖨️ Cetak {numbers.length} kartu</button>
  </div>
</main>

<!-- Hanya tampil saat dicetak. -->
<div class="print-sheet" aria-hidden="true">
  {#each pages as page, p (p)}
    <section class="page">
      {#each page as n (n)}
        <CardGrid cells={makeCard(code, n, kata)} {emoji} number={n} {code} title="Bingo {seasonInfo(season).name}" />
      {/each}
    </section>
  {/each}
</div>

<style>
  .lbl {
    font-weight: 800;
    color: var(--ink-2);
  }
  .from {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .from input {
    width: 90px;
    border: 2px solid var(--line);
    border-radius: 10px;
    padding: 8px;
    font: 800 1rem var(--font-body);
    background: var(--surface);
    color: var(--ink);
  }
  .info {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .preview {
    max-width: 340px;
    width: 100%;
    align-self: center;
  }
  .print-sheet {
    display: none;
  }

  @media print {
    @page {
      size: A4;
      margin: 10mm;
    }
    :global(body) {
      background: #fff !important;
    }
    .no-print,
    :global(.app-chrome) {
      display: none !important;
    }
    .print-sheet {
      display: block;
    }
    .page {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr 1fr;
      gap: 8mm;
      height: 270mm;
      break-after: page;
      font-size: 15px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page:last-child {
      break-after: auto;
    }
  }
</style>
