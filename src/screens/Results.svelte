<!-- H-90 Hasil akhir. Tidak ada kata "kalah": setiap tim mendapat sebutan hangat. -->
<script lang="ts">
  import { ask } from '../app/confirm.svelte';
  import { go } from '../app/router.svelte';
  import { app, closeSession, dispatch, playAgain } from '../app/store.svelte';
  import TeamChip from '../components/TeamChip.svelte';
  import { bersamaStars } from '../core/session';
  import { bersamaTarget, recap, standings } from '../core/scoring';
  import { teamSymbol } from '../core/teams';
  import { seasonInfo } from '../content/seasons';
  import { GAMES } from '../games/registry';

  const s = $derived(app.session);
  const rows = $derived(s ? standings(s) : []);
  const champs = $derived(rows.filter((r) => r.rank === 1 && r.points > 0));
  const others = $derived(rows.filter((r) => !champs.includes(r)));
  const pack = $derived(s ? seasonInfo(s.season).pack : null);
  const rec = $derived(s ? recap(s) : {});
  const playedGames = $derived(GAMES.filter((g) => s?.runs.some((r) => r.gameId === g.id) && g.scored));
  let showRecap = $state(false);

  $effect(() => {
    if (!app.session) go({ name: 'beranda' });
    else if (app.session.phase !== 'selesai') go({ name: 'main' });
  });

  /** Sebutan bawaan: berbeda untuk tiap tim, sesuai urutan. */
  const awardFor = (teamId: string, i: number) => s?.awards[teamId] ?? pack?.awards[i % pack.awards.length] ?? '';

  async function done() {
    const ok = await ask({ title: 'Tutup sesi ini?', message: 'Hasil tetap tersimpan di Riwayat.', yes: 'Tutup sesi' });
    if (!ok) return;
    closeSession();
    go({ name: 'beranda' });
  }
  function again() {
    playAgain();
    go({ name: 'main' });
  }
</script>

{#if s && pack}
  <main class="screen">
    <div class="confetti" aria-hidden="true">
      {#each Array(24) as _, i}<i style:left="{(i * 37) % 100}%" style:animation-delay="{(i % 8) * 0.35}s" class="c{i % 4}"></i>{/each}
    </div>

    {#if s.mode === 'bersama'}
      {@const stars = bersamaStars(s)}
      {@const target = bersamaTarget(s)}
      <header class="hero">
        <div class="trophy">{stars >= target ? '🌟' : '⭐'}</div>
        <h1 class="h-display">{stars >= target ? 'Kita berhasil bersama!' : 'Hampir! Seru banget hari ini'}</h1>
        <div class="big">{stars} ⭐</div>
        <div class="prog"><i style:width="{Math.min(100, (stars / target) * 100)}%"></i></div>
        <div class="tiny">target {target} bintang · {pack.greeting}</div>
      </header>
    {:else}
      <header class="hero">
        <div class="trophy">🏆</div>
        <div class="tiny label">{champs.length > 1 ? 'Juara bersama' : 'Juara'}</div>
        {#each champs as c (c.team.id)}
          <h1 class="h-display">{teamSymbol(c.team.colorIndex)} {c.team.name}</h1>
        {:else}
          <h1 class="h-display">Semua juara hari ini!</h1>
        {/each}
        {#if champs[0]}<div class="big">{champs[0].points} poin</div>{/if}
        <div class="tiny">{pack.greeting}</div>
      </header>

      <div class="body">
        {#each others as r, i (r.team.id)}
          <div class="lb">
            <span class="rk">{r.rank}</span>
            <div class="nm">
              <TeamChip team={r.team} />
              <select value={awardFor(r.team.id, i)} onchange={(e) => dispatch({ type: 'setAward', teamId: r.team.id, award: e.currentTarget.value })}
                aria-label="Sebutan untuk {r.team.name}">
                {#each pack.awards as a}<option value={a}>{a}</option>{/each}
              </select>
            </div>
            <b class="pt">{r.points}</b>
          </div>
        {/each}

        {#if playedGames.length}
          <button class="link" onclick={() => (showRecap = !showRecap)}>{showRecap ? 'Tutup rekap ▴' : 'Lihat rekap per game ▾'}</button>
          {#if showRecap}
            <div class="recap card">
              <table>
                <thead><tr><th></th>{#each playedGames as g}<th title={g.title}>{g.icon}</th>{/each}<th>Total</th></tr></thead>
                <tbody>
                  {#each rows as r (r.team.id)}
                    <tr>
                      <td><TeamChip team={r.team} /></td>
                      {#each playedGames as g}<td>{rec[r.team.id]?.[g.id] ?? 0}</td>{/each}
                      <td><b>{r.points}</b></td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          {/if}
        {/if}
      </div>
    {/if}

    {#if s.mode === 'bersama'}<div class="body"></div>{/if}

    <div class="bottom">
      <button class="btn ghost" onclick={again}>Main lagi</button>
      <button class="btn" onclick={done}>Selesai</button>
    </div>
  </main>
{/if}

<style>
  .hero {
    position: relative;
    text-align: center;
    background: var(--hero-rays), var(--hero);
    color: var(--hero-ink);
    padding: calc(30px + env(safe-area-inset-top)) 20px 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .trophy {
    font-size: 3.4rem;
  }
  .label {
    letter-spacing: 1px;
    text-transform: uppercase;
    opacity: 0.85;
  }
  .h-display {
    color: inherit;
    font-size: 2rem;
  }
  .big {
    font: 800 1.3rem var(--font-body);
  }
  .prog {
    width: 100%;
    max-width: 320px;
    height: 16px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.25);
    overflow: hidden;
  }
  .prog i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, var(--gold), #f0c75e);
  }
  .lb {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border-radius: 14px;
    background: var(--surface);
    border: 1px solid var(--line);
  }
  .rk {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-weight: 800;
    background: var(--surface-2);
    flex: 0 0 auto;
  }
  .nm {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  select {
    font: inherit;
    font-size: 0.82rem;
    color: var(--ink-2);
    border: 0;
    background: var(--surface-2);
    border-radius: 8px;
    padding: 4px 6px;
    max-width: 100%;
  }
  .pt {
    font-size: 1.2rem;
  }
  .link {
    border: 0;
    background: none;
    color: var(--primary);
    font-weight: 800;
    padding: 8px;
  }
  .recap {
    overflow-x: auto;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.85rem;
  }
  th,
  td {
    padding: 6px;
    text-align: center;
    border-bottom: 1px solid var(--line);
  }
  td:first-child {
    text-align: left;
  }
  .confetti {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 5;
  }
  .confetti i {
    position: absolute;
    top: -12px;
    width: 8px;
    height: 12px;
    border-radius: 2px;
    animation: fall 3.2s linear 2 forwards;
  }
  .c0 { background: var(--gold); }
  .c1 { background: var(--primary); }
  .c2 { background: var(--accent); }
  .c3 { background: #fff; }
  @keyframes fall {
    to {
      transform: translateY(105vh) rotate(540deg);
    }
  }
</style>
