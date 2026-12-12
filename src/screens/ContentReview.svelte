<!--
  Halaman review konten untuk Owen (ARSITEKTUR §8.3), dibuka lewat #/review.
  Semua soal tampil dengan jawaban, pembahasan, dan ayat, supaya bisa diperiksa tanpa membuka JSON.
-->
<script lang="ts">
  import { go } from '../app/router.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { bingoWords, emojiItems, gambarItems, kataItems, kuisItems, pembukaItems, tokohItems } from '../content/load';
  import type { Label, Level } from '../content/schema';

  type Tab = 'kuis' | 'peragakan' | 'siapakah' | 'emoji' | 'cerita' | 'bingo' | 'gambar';
  let tab = $state<Tab>('kuis');
  const TABS: [Tab, string][] = [['kuis', 'Kuis'], ['peragakan', 'Peragakan'], ['siapakah', 'Siapakah Aku'], ['emoji', 'Emoji'], ['cerita', 'Cerita'], ['bingo', 'Bingo'], ['gambar', 'Gambar']];
  const gambarList = gambarItems('natal');
  const kata = $derived(tab === 'gambar' ? gambarList : kataItems('natal'));
  const tokoh = tokohItems('natal');
  const emo = emojiItems('natal');
  const pembuka = pembukaItems('natal');
  const bingo = bingoWords('natal');
  const shownEmo = $derived(emo.filter((i) => label === 'semua' || i.label === label));
  const shownKata = $derived(kata.filter((i) => label === 'semua' || i.label === label));
  const shownTokoh = $derived(tokoh.filter((i) => label === 'semua' || i.label === label));
  const num = (id: string) => id.split('-').at(-1);

  const items = kuisItems('natal');
  const LEVELS: Level[] = ['anak', 'mudah', 'sedang', 'sulit'];
  let label = $state<Label | 'semua'>('semua');
  const shown = $derived(items.filter((i) => label === 'semua' || i.label === label));
  const all = $derived<{ label: Label; reviewed: boolean }[]>(tab === 'kuis' ? items : tab === 'peragakan' || tab === 'gambar' ? kata : tab === 'emoji' ? emo : tab === 'cerita' ? pembuka.map((p) => ({ ...p, label: 'umum' as Label })) : tab === 'bingo' ? bingo.map((p) => ({ ...p, label: 'umum' as Label })) : tokoh);
  const count = (l: Label) => all.filter((i) => i.label === l).length;
</script>

<main class="screen">
  <TopBar title="Review konten · Natal" onback={() => go({ name: 'beranda' })} />
  <div class="body">
    <div class="row filters">
      {#each TABS as [t, name]}
        <button class="chip tab" aria-pressed={tab === t} onclick={() => (tab = t)}>{name}</button>
      {/each}
    </div>
    <p class="tiny muted">
      {all.length} item · {count('alkitab')} Alkitab · {count('tradisi')} Tradisi · {count('umum')} Umum ·
      {all.filter((i) => i.reviewed).length} sudah direview. Catat nomor item yang perlu diubah.
    </p>
    <div class="row filters">
      {#each ['semua', 'alkitab', 'tradisi', 'umum'] as l}
        <button class="chip" aria-pressed={label === l} onclick={() => (label = l as Label | 'semua')}>{l}</button>
      {/each}
    </div>

    {#if tab === 'peragakan' || tab === 'gambar'}
      {#each ['anak', 'umum'] as lv}
        {@const list = shownKata.filter((i) => i.level === lv)}
        {#if list.length}
          <h2 class="h2 lv">{lv === 'anak' ? 'Anak' : 'Umum'} ({list.length})</h2>
          {#each list as i (i.id)}
            <article class="card item">
              <div class="row tiny">
                <b>#{num(i.id)}</b>
                <span class="chip lbl-{i.label}">{i.label}</span>
                {#if i.ref}<span class="ref">{i.ref}</span>{/if}
                <span class="spacer"></span>
                <span class="chip" class:ok={i.reviewed}>{i.reviewed ? '✓ direview' : 'draf'}</span>
              </div>
              <p class="q">{i.emoji ? `${i.emoji} ` : ''}{i.kata}</p>
            </article>
          {/each}
        {/if}
      {/each}
    {:else if tab === 'bingo'}
      <h2 class="h2 lv">Kata bingo ({bingo.length})</h2>
      <div class="row words">
        {#each bingo as w (w.id)}<span class="chip">{w.emoji ?? ''} {w.kata}</span>{/each}
      </div>
    {:else if tab === 'cerita'}
      <h2 class="h2 lv">Kalimat pembuka ({pembuka.length})</h2>
      {#each pembuka as i (i.id)}
        <article class="card item">
          <div class="row tiny">
            <b>#{num(i.id)}</b><span class="spacer"></span>
            <span class="chip" class:ok={i.reviewed}>{i.reviewed ? '✓ direview' : 'draf'}</span>
          </div>
          <p class="q">“{i.kalimat}”</p>
        </article>
      {/each}
    {:else if tab === 'emoji'}
      {#each ['mudah', 'sedang', 'sulit'] as lv}
        {@const list = shownEmo.filter((i) => i.level === lv)}
        {#if list.length}
          <h2 class="h2 lv">{lv[0].toUpperCase() + lv.slice(1)} ({list.length})</h2>
          {#each list as i (i.id)}
            <article class="card item">
              <div class="row tiny">
                <b>#{num(i.id)}</b>
                <span class="chip lbl-{i.label}">{i.label}</span>
                <span class="chip">{i.kategori}</span>
                {#if i.ref}<span class="ref">{i.ref}</span>{/if}
                <span class="spacer"></span>
                <span class="chip" class:ok={i.reviewed}>{i.reviewed ? '✓ direview' : 'draf'}</span>
              </div>
              <p class="q big">{i.emoji}</p>
              <p class="right">{i.jawaban} ✓</p>
              <p class="tiny muted">Pengecoh (versi HP): {i.pengecoh.join(' · ')}</p>
              <p class="ex">{i.pembahasan}</p>
            </article>
          {/each}
        {/if}
      {/each}
    {:else if tab === 'siapakah'}
      {#each shownTokoh as i (i.id)}
        <article class="card item">
          <div class="row tiny">
            <b>#{num(i.id)}</b>
            <span class="chip lbl-{i.label}">{i.label}</span>
            <span class="chip">{i.jenis}</span>
            {#if i.ref}<span class="ref">{i.ref}</span>{/if}
            <span class="spacer"></span>
            <span class="chip" class:ok={i.reviewed}>{i.reviewed ? '✓ direview' : 'draf'}</span>
          </div>
          <p class="q">{i.emoji} {i.nama}</p>
          <ol>{#each i.petunjuk as p}<li>{p}</li>{/each}</ol>
          <p class="ex">{i.penjelasan}</p>
        </article>
      {/each}
    {:else}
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
    {/if}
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
  .big {
    font-size: 2rem;
    letter-spacing: 4px;
  }
  .item p {
    margin: 0;
  }
  .words {
    flex-wrap: wrap;
    gap: 6px;
  }
  .tab {
    font-size: 0.95rem !important;
    font-weight: 800;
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
</style>
