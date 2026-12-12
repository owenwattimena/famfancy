<!--
  Kartu bingo 5×5. Dipakai di halaman cetak (hitam-putih) dan di layar periksa (kotak yang keluar disorot).
-->
<script lang="ts">
  import { FREE } from './card';

  let {
    cells,
    emoji = {},
    number,
    code,
    title = 'Bingo',
    drawn,
    win = null,
  }: {
    cells: (string | null)[];
    emoji?: Record<string, string>;
    number: number;
    code: string;
    title?: string;
    /** Kalau diisi: kotak yang katanya sudah keluar ditandai. */
    drawn?: readonly string[];
    win?: number[] | null;
  } = $props();

  const drawnSet = $derived(new Set(drawn ?? []));
  const pad = (n: number) => String(n).padStart(2, '0');
</script>

<div class="bcard" class:check={!!drawn}>
  <div class="head"><b>{title}</b><span>No. {pad(number)}</span></div>
  <div class="grid">
    {#each cells as w, i (i)}
      <div class="cell" class:free={i === FREE} class:hit={!!drawn && (w === null || drawnSet.has(w))} class:win={win?.includes(i)}>
        {#if w === null}
          <span class="em">⭐</span><span class="kt">Gratis</span>
        {:else}
          {#if emoji[w]}<span class="em">{emoji[w]}</span>{/if}<span class="kt" class:long={w.split(' ').some((p) => p.length > 9)}>{w}</span>
        {/if}
      </div>
    {/each}
  </div>
  <div class="foot">No. {pad(number)} · {code}</div>
</div>

<style>
  .bcard {
    border: 2px solid #222;
    border-radius: 10px;
    padding: 8px;
    background: #fff;
    color: #111;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-family: var(--font-display);
  }
  .head b {
    font-size: 1.1rem;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 3px;
  }
  .cell {
    aspect-ratio: 1;
    border: 1.5px solid #333;
    border-radius: 6px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 2px;
    overflow: hidden;
  }
  .em {
    font-size: 1.1em;
    line-height: 1.1;
  }
  .kt {
    font-weight: 800;
    font-size: 0.6em;
    line-height: 1.1;
    /* Kata tidak dipotong di tengah (kata bingo maks. 14 huruf). */
    word-break: normal;
    overflow-wrap: normal;
  }
  .kt.long {
    font-size: 0.52em;
  }
  .free {
    background: #f3f3f3;
  }
  /* Cetak: kartu mengisi seluruh petak di halaman, kotak memanjang. */
  @media print {
    .bcard {
      height: 100%;
      padding: 4mm;
      gap: 3mm;
      break-inside: avoid;
    }
    .head b {
      font-size: 1.5rem;
    }
    .grid {
      flex: 1;
      grid-template-rows: repeat(5, 1fr);
      gap: 1.5mm;
    }
    .cell {
      aspect-ratio: auto;
    }
    .cell {
      padding: 1px;
    }
    .em {
      font-size: 1.7em;
    }
    .kt {
      font-size: 0.56em;
    }
    .kt.long {
      font-size: 0.47em;
    }
    .foot {
      font-size: 0.8rem;
    }
  }
  .foot {
    font: 800 0.7rem var(--font-body);
    text-align: right;
    letter-spacing: 0.5px;
  }
  /* Layar periksa */
  .check .cell {
    opacity: 0.45;
  }
  .check .cell.hit {
    opacity: 1;
    background: #e7f5ec;
    border-color: var(--ok);
  }
  .check .cell.win {
    background: var(--ok);
    color: #fff;
  }
</style>
