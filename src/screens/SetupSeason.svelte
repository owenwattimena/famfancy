<!-- H-02 Pilih musim -->
<script lang="ts">
  import { go } from '../app/router.svelte';
  import { app, newSession } from '../app/store.svelte';
  import { SEASONS } from '../content/seasons';
  import TopBar from '../components/TopBar.svelte';
  import type { Season } from '../core/types';

  let picked = $state<Season>(app.session?.phase === 'persiapan' ? app.session.season : 'natal');

  function next() {
    // Sesi persiapan dengan musim yang sama dipakai lagi (mis. host kembali dari layar berikutnya).
    if (!app.session || app.session.phase !== 'persiapan' || app.session.season !== picked) newSession(picked);
    go({ name: 'baru', step: 'perangkat' });
  }
</script>

<main class="screen">
  <TopBar title="Pilih musim" onback={() => go({ name: 'beranda' })} />
  <div class="body">
    {#each SEASONS as s (s.id)}
      <button class="season {s.id}" class:on={picked === s.id} disabled={s.status !== 'siap'} onclick={() => (picked = s.id)}
        aria-pressed={picked === s.id}>
        {#if s.status !== 'siap'}<span class="chip soon">Segera</span>{/if}
        <span class="emo">{s.emoji}</span>
        <span class="h-display">{s.name}</span>
        <span class="tiny blurb">{s.blurb}</span>
      </button>
    {/each}
  </div>
  <div class="bottom"><button class="btn" onclick={next}>Lanjut</button></div>
</main>

<style>
  .season {
    position: relative;
    border: 0;
    border-radius: 20px;
    padding: 22px;
    min-height: 170px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 6px;
    text-align: left;
  }
  .natal {
    background: linear-gradient(160deg, #1f5e3b, #143f28);
    color: #fff8e8;
  }
  .paskah {
    background: linear-gradient(160deg, #fff3d6, #e6d9f7);
    color: #3a2a55;
  }
  .on {
    box-shadow: 0 0 0 3px var(--gold);
  }
  .season:disabled {
    opacity: 0.75;
    cursor: default;
  }
  .emo {
    font-size: 2.6rem;
  }
  .h-display {
    color: inherit;
  }
  .blurb {
    opacity: 0.85;
  }
  .soon {
    position: absolute;
    top: 14px;
    right: 14px;
  }
</style>
