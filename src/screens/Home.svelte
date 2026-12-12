<script lang="ts">
  import { go } from '../app/router.svelte';
  import { applyUpdate, pwa } from '../app/pwa.svelte';
  import FestHills from '../components/FestHills.svelte';
  import { ask } from '../app/confirm.svelte';
  import { app } from '../app/store.svelte';
  import { standings } from '../core/scoring';
  import { seasonInfo } from '../content/seasons';

  /** Sesi yang bisa dilanjutkan: sudah punya tim (persiapan kosong tidak dihitung). */
  const resumable = $derived(app.session && app.session.teams.length > 0 ? app.session : null);
  const leader = $derived(resumable && resumable.mode === 'tim' ? standings(resumable)[0] : null);

  function resume() {
    const s = resumable!;
    if (s.phase === 'persiapan') go({ name: 'baru', step: 'tim' });
    else if (s.phase === 'selesai') go({ name: 'hasil' });
    else go({ name: 'main' });
  }

  async function start() {
    if (resumable && resumable.phase !== 'selesai') {
      const ok = await ask({
        title: 'Mulai sesi baru?',
        message: 'Sesi yang sekarang akan disimpan ke Riwayat, tidak dihapus.',
        yes: 'Mulai baru',
      });
      if (!ok) return;
    }
    go({ name: 'baru', step: 'musim' });
  }
</script>

<main class="screen">
  <header class="hero">
    <span class="spark" style="top:18px;left:20px">✦</span>
    <span class="spark big" style="top:52px;right:26px">★</span>
    <span class="spark only-natal" style="top:120px;left:30px">❄</span>
    <span class="spark only-natal" style="top:150px;right:36px">❄</span>
    <span class="spark only-paskah" style="top:120px;left:30px">✿</span>
    <span class="spark only-paskah" style="top:150px;right:36px">✿</span>

    <div class="star" aria-hidden="true"><span class="only-natal">⭐</span><span class="only-paskah">🌅</span></div>
    <h1 class="logo">FamFancy</h1>
    <div class="ribbon">Make Every Gathering Special</div>
    <p class="sub">Main, tertawa, dan rayakan bersama keluarga.</p>
    <FestHills />
  </header>

  <div class="body">
    {#if pwa.updateReady}
      <div class="card row update">
        <span>✨ Versi baru tersedia</span>
        <span class="spacer"></span>
        <button class="btn sm accent" onclick={applyUpdate}>Perbarui</button>
      </div>
    {/if}

    {#if resumable}
      <button class="card row resume" onclick={resume}>
        <span class="ri">⏯️</span>
        <span class="rt">
          <b>{resumable.phase === 'selesai' ? 'Lihat hasil' : 'Lanjutkan sesi'} {seasonInfo(resumable.season).name}</b>
          <span class="tiny muted">
            {resumable.teams.length} tim · {resumable.runs.length} game
            {#if leader && leader.points > 0}· {leader.team.name} memimpin{/if}
          </span>
        </span>
        <span class="arrow">›</span>
      </button>
    {/if}

    <button class="cta" onclick={start}>
      <span class="play" aria-hidden="true">▶</span>Mulai Bermain
    </button>

    <div class="spacer"></div>

    <nav class="menu" aria-label="Menu lain">
      <button onclick={() => go({ name: 'cetak-bingo' })}><b>🖨️</b>Cetak Bingo</button>
      <button onclick={() => go({ name: 'cerita' })}><b>📖</b>Cerita</button>
      <button onclick={() => go({ name: 'riwayat' })}><b>🕘</b>Riwayat</button>
      <button onclick={() => go({ name: 'pengaturan' })}><b>⚙️</b>Atur</button>
    </nav>
  </div>
</main>

<style>
  .hero {
    position: relative;
    overflow: hidden;
    text-align: center;
    color: var(--hero-ink);
    background: var(--hero-rays), radial-gradient(circle at 50% 30%, var(--glow), transparent 60%), var(--hero);
    padding: calc(40px + env(safe-area-inset-top)) 20px 78px;
  }
  .spark {
    position: absolute;
    color: #ffe7a0;
    font-size: 15px;
    text-shadow: 0 0 8px rgba(255, 220, 130, 0.8);
  }
  :global([data-season='paskah']) .spark {
    color: #e8b93e;
  }
  .spark.big {
    font-size: 20px;
  }
  .star {
    font-size: 32px;
    line-height: 1;
    filter: drop-shadow(0 0 10px rgba(255, 220, 120, 0.9));
  }
  .logo {
    margin: 2px 0 0;
    font: 900 3.4rem/0.95 var(--font-body);
    letter-spacing: -2px;
    background: linear-gradient(180deg, #fff0b8 0%, #f6c343 50%, #d9951a 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 3px 0 var(--logo-shadow)) drop-shadow(0 8px 12px rgba(0, 0, 0, 0.3));
  }
  .ribbon {
    display: inline-block;
    margin-top: 12px;
    background: var(--primary);
    color: #fff;
    font: 800 0.88rem/1 var(--font-body);
    padding: 9px 28px;
    transform: rotate(-2.5deg);
    clip-path: polygon(0 0, 100% 0, 95% 50%, 100% 100%, 0 100%, 5% 50%);
  }
  .sub {
    margin: 14px auto 0;
    max-width: 260px;
    opacity: 0.9;
    line-height: 1.4;
  }
  .cta {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    width: 100%;
    border: 0;
    border-radius: 999px;
    padding: 19px;
    font: 900 1.3rem/1 var(--font-body);
    color: #4a2a00;
    background: linear-gradient(180deg, #ffdf73, #f2b21b);
    box-shadow: 0 5px 0 #b9800a, 0 12px 20px -6px rgba(0, 0, 0, 0.35);
    margin-top: 8px;
  }
  .cta:active {
    transform: translateY(3px);
    box-shadow: 0 2px 0 #b9800a, 0 6px 12px -6px rgba(0, 0, 0, 0.35);
  }
  .play {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: #4a2a00;
    color: #ffd75e;
    display: grid;
    place-items: center;
    font-size: 12px;
  }
  .menu {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    padding-bottom: env(safe-area-inset-bottom);
  }
  .menu button {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 10px 2px;
    font-size: 0.75rem;
    font-weight: 800;
    color: var(--ink-2);
  }
  .menu b {
    display: block;
    font-size: 1.4rem;
    margin-bottom: 2px;
  }
  .update {
    border-color: var(--gold);
  }
  .resume {
    border-color: var(--gold);
    text-align: left;
    width: 100%;
  }
  .ri {
    font-size: 1.5rem;
  }
  .rt {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .arrow {
    font-weight: 900;
    font-size: 1.4rem;
    color: var(--accent);
  }
</style>
