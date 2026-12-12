<!-- H-06 Pilih game (gaya meriah) -->
<script lang="ts">
  import { ask } from '../app/confirm.svelte';
  import { applyUpdate, pwa } from '../app/pwa.svelte';
  import { go } from '../app/router.svelte';
  import { app, dispatch } from '../app/store.svelte';
  import FestHills from '../components/FestHills.svelte';
  import ScoreBar from '../components/ScoreBar.svelte';
  import ScoreSheet from '../components/ScoreSheet.svelte';
  import UndoSnackbar from '../components/UndoSnackbar.svelte';
  import { GAMES } from '../games/registry';

  let sheet = $state(false);
  const s = $derived(app.session);
  const played = $derived(new Set(s?.runs.map((r) => r.gameId) ?? []));

  $effect(() => {
    if (!app.session) go({ name: 'beranda' });
    else if (app.session.phase === 'persiapan') go({ name: 'baru', step: 'tim' });
    else if (app.session.phase === 'selesai') go({ name: 'hasil' });
  });

  async function finish() {
    const ok = await ask({
      title: 'Selesai dan lihat hasil?',
      message: 'Skor dikunci dan juara diumumkan.',
      yes: 'Lihat hasil',
    });
    if (!ok) return;
    dispatch({ type: 'finish', now: Date.now() });
    go({ name: 'hasil' });
  }
</script>

{#if s}
  <main class="screen">
    <header class="band">
      <span class="spark" style="top:14px;right:70px">✦</span>
      <span class="spark only-natal" style="top:36px;right:24px">❄</span>
      <span class="spark only-paskah" style="top:36px;right:24px">✿</span>
      <div class="row">
        <span class="logo">FamFancy</span>
        <span class="spacer"></span>
        <span class="mode">{s.mode === 'tim' ? '🏆 Tim' : '⭐ Bersama'}</span>
      </div>
      <h1 class="sub">Pilih game</h1>
      <FestHills height={26} />
    </header>

    <ScoreBar onopen={() => (sheet = true)} />

    <div class="body">
      {#if pwa.updateReady}
        <div class="card row">
          <span>✨ Versi baru tersedia</span><span class="spacer"></span>
          <button class="btn sm accent" onclick={applyUpdate}>Perbarui</button>
        </div>
      {/if}

      <div class="grid">
        {#each GAMES as g (g.id)}
          <button class="tile g-{g.id}" class:done={played.has(g.id)} class:wide={g.id === 'cerita'}
            onclick={() => go({ name: 'main', game: g.id })}>
            <span class="badges">
              {#if played.has(g.id)}<span>✓ Sudah</span>{/if}
              {#if g.supportsPhones}<span title="Bisa dengan HP pemain">📱</span>{/if}
            </span>
            <span class="il" aria-hidden="true">{g.icon}</span>
            <span class="tt">{g.title}</span>
            <span class="tg">{g.tagline}</span>
            <span class="mt">{g.minutes} mnt · {g.players} · {g.vibe}</span>
          </button>
        {/each}
      </div>
    </div>

    <div class="bottom">
      <button class="btn ghost" onclick={finish}>Selesai &amp; lihat hasil</button>
    </div>
  </main>

  <UndoSnackbar />
  {#if sheet}<ScoreSheet onclose={() => (sheet = false)} />{/if}
{/if}

<style>
  .band {
    position: relative;
    overflow: hidden;
    background: var(--hero-rays), var(--hero);
    color: var(--hero-ink);
    padding: calc(14px + env(safe-area-inset-top)) 16px 34px;
  }
  .spark {
    position: absolute;
    color: #ffe7a0;
    text-shadow: 0 0 8px rgba(255, 220, 130, 0.8);
  }
  .logo {
    font: 900 1.6rem/1 var(--font-body);
    letter-spacing: -0.5px;
    background: linear-gradient(180deg, #fff0b8, #f6c343 50%, #d9951a);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 2px 0 var(--logo-shadow));
  }
  .mode {
    background: rgba(255, 255, 255, 0.18);
    border-radius: 99px;
    padding: 5px 12px;
    font-weight: 800;
    font-size: 0.8rem;
  }
  .sub {
    margin: 6px 0 0;
    font: 800 0.95rem var(--font-body);
    opacity: 0.9;
  }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .tile {
    position: relative;
    overflow: hidden;
    border: 0;
    border-radius: 20px;
    color: #fff;
    text-align: left;
    padding: 38px 12px 12px;
    min-height: 120px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.18), 0 6px 12px -8px rgba(0, 0, 0, 0.5);
  }
  .tile::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 85% 15%, rgba(255, 255, 255, 0.35), transparent 50%);
  }
  .tile:active {
    transform: scale(0.98);
  }
  .tile > * {
    position: relative;
  }
  .wide {
    grid-column: span 2;
    min-height: 96px;
  }
  .done {
    filter: saturate(0.55) brightness(0.95);
  }
  .il {
    position: absolute;
    top: 8px;
    right: 10px;
    font-size: 2.6rem;
    filter: drop-shadow(0 3px 2px rgba(0, 0, 0, 0.25));
  }
  .badges {
    position: absolute;
    top: 10px;
    left: 10px;
    display: flex;
    gap: 4px;
  }
  .badges span {
    background: rgba(255, 255, 255, 0.92);
    color: #222;
    font-size: 0.68rem;
    font-weight: 800;
    padding: 2px 7px;
    border-radius: 99px;
  }
  .tt {
    font: 900 1.05rem/1.1 var(--font-body);
    text-shadow: 0 1px 0 rgba(0, 0, 0, 0.2);
  }
  .tg {
    font-size: 0.75rem;
    font-weight: 700;
    opacity: 0.95;
    margin-top: 2px;
  }
  .mt {
    font-size: 0.66rem;
    font-weight: 700;
    opacity: 0.8;
    margin-top: 4px;
  }
  .g-kuis { background: linear-gradient(160deg, #e5533f, #b3261e); }
  .g-peragakan { background: linear-gradient(160deg, #3baa62, #1f7a43); }
  .g-siapakah-aku { background: linear-gradient(160deg, #2fa39a, #157068); }
  .g-emoji { background: linear-gradient(160deg, #3d86e6, #1f57b8); }
  .g-bingo { background: linear-gradient(160deg, #9a63db, #6b36b0); }
  .g-gambar { background: linear-gradient(160deg, #f28a2e, #cc5a12); }
  .g-cerita { background: linear-gradient(160deg, #1e7f78, #0f4f4b); }
</style>
