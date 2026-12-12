<!-- G2 Peragakan, mode Satu HP: H-30 giliran, H-12 jangan diintip, H-31 ronde, H-32 rekap. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { addPoints } from '../../app/store.svelte';
  import PauseCurtain from '../../components/PauseCurtain.svelte';
  import ScoreBar from '../../components/ScoreBar.svelte';
  import ScoreSheet from '../../components/ScoreSheet.svelte';
  import SecretGate from '../../components/SecretGate.svelte';
  import TeamChip from '../../components/TeamChip.svelte';
  import TimerView from '../../components/TimerView.svelte';
  import TopBar from '../../components/TopBar.svelte';
  import UndoSnackbar from '../../components/UndoSnackbar.svelte';
  import { kataItem } from '../../content/load';
  import { callName, memberCount } from '../names';
  import type { HostProps } from '../types';
  import { reduce, roundPoints, teamOfTurn, type PeragakanAction, type PeragakanState } from './logic';

  let { run, gameState, season, teams, players, onstate, onused, onend }: HostProps<PeragakanState> = $props();

  let paused = $state(false);
  let sheet = $state(false);
  let gate = $state(false);

  const team = $derived(teams.find((t) => t.id === teamOfTurn(gameState)));
  const who = $derived(callName(players, teams, gameState.performerId, teamOfTurn(gameState)));
  const word = $derived(gameState.phase === 'ronde' ? kataItem(season, gameState.deck[0]) : undefined);
  const okCount = $derived(gameState.results.filter((r) => r.ok).length);
  const isLast = $derived(gameState.turn === gameState.order.length - 1);
  const ctx = $derived({ teams, players });

  function act(a: PeragakanAction) {
    const o = reduce(gameState, a, ctx);
    if (o.state === gameState) return;
    onstate(o.state);
    if (o.used?.length) onused(o.used);
    for (const sc of o.score ?? []) addPoints(sc.teamId, sc.points, sc.reason, run.id);
    if (o.state.phase === 'selesai') onend();
  }

  // Dimuat ulang di tengah ronde: tutup dulu dengan tirai supaya kata tidak terlihat semua orang.
  onMount(() => {
    if (gameState.phase === 'ronde') {
      paused = true;
      act({ type: 'timerJeda', now: Date.now() });
    }
  });

  function togglePause() {
    paused = !paused;
    act(paused ? { type: 'timerJeda', now: Date.now() } : { type: 'timerMulai', now: Date.now() });
  }

  function timeUp() {
    navigator.vibrate?.([200, 100, 200]);
    act({ type: 'waktuHabis', now: Date.now() });
  }
</script>

<main class="screen" inert={paused || sheet || gate}>
  {#if gameState.phase === 'giliran' && team}
    <TopBar title="Peragakan · giliran {gameState.turn + 1}/{gameState.order.length}">
      {#snippet right()}<button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>{/snippet}
    </TopBar>
    <ScoreBar onopen={() => (sheet = true)} turnTeamId={team.id} />
    <div class="body center">
      <TeamChip {team} solid />
      <div class="tiny muted">Pemeraga</div>
      {#if gameState.performerId}
        <h1 class="h-display who">{who}</h1>
      {:else}
        <h1 class="h-display who sm">Satu orang dari tim {team.name}</h1>
      {/if}
      {#if memberCount(players, team.id) > 1}
        <button class="btn ghost sm swap" onclick={() => act({ type: 'gantiPemeraga' })}>Ganti pemeraga</button>
      {/if}
      <p class="muted tip">
        Peragakan tanpa suara selama {gameState.durationSec} detik. Tim {team.name} menebak sebanyak-banyaknya.
        Setiap kata benar +10.
      </p>
    </div>
    <div class="bottom"><button class="btn lg" onclick={() => (gate = true)}>Oper HP ke {who} →</button></div>

  {:else if gameState.phase === 'ronde' && team}
    <div class="topbar">
      <span class="t" style:color="var(--team-{team.colorIndex})">{who}</span>
      <span class="spacer"></span>
      <span class="chip">✓ {okCount}</span>
      <button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>
    </div>
    <div class="body">
      <TimerView timer={gameState.timer} onup={timeUp} />
      <div class="word">
        {#if word}
          {#if word.emoji}<div class="emoji" aria-hidden="true">{word.emoji}</div>{/if}
          <div class="kata">{word.kata}</div>
          <span class="chip">{word.level === 'anak' ? 'Anak' : 'Umum'}</span>
        {/if}
      </div>
    </div>
    <div class="bottom col">
      <button class="btn lg yes" onclick={() => act({ type: 'benar' })}>✓ Benar</button>
      <button class="btn ghost" disabled={gameState.skipsLeft <= 0 || gameState.deck.length < 2} onclick={() => act({ type: 'lewati' })}>
        Lewati → {gameState.skipLimit < 99 ? `(sisa ${gameState.skipsLeft})` : ''}
      </button>
    </div>

  {:else if gameState.phase === 'rekap' && team}
    <TopBar title={gameState.deck.length ? 'Waktu habis! ⏰' : 'Kata habis! 🎉'} />
    <div class="body">
      <h2 class="h2">Rekap ronde {who}</h2>
      <p class="tiny muted">Ketuk kata untuk mengoreksi (✓ ↔ ✗). Kata yang dilewati kembali ke tumpukan.</p>
      <div class="list">
        {#each gameState.results as r, i (i)}
          <button class="res" class:ok={r.ok} onclick={() => act({ type: 'koreksi', index: i })} aria-pressed={r.ok}>
            <span aria-hidden="true">{r.ok ? '✓' : '→'}</span>
            {kataItem(season, r.id)?.kata ?? r.id}
          </button>
        {:else}
          <p class="muted">Belum ada kata di ronde ini.</p>
        {/each}
      </div>
      <div class="row total">
        <span>Total</span><span class="spacer"></span>
        <span style:color="var(--team-{team.colorIndex})">+{roundPoints(gameState)}</span>
      </div>
    </div>
    <div class="bottom">
      <button class="btn" onclick={() => act({ type: 'simpan' })}>{isLast ? 'Simpan & lihat skor' : 'Simpan & tim berikutnya'}</button>
    </div>
  {/if}
</main>

{#if gate && team}
  <SecretGate who={who} {team} onready={() => ((gate = false), act({ type: 'mulai', now: Date.now() }))} />
{/if}
{#if gameState.phase !== 'ronde'}<UndoSnackbar />{/if}
{#if sheet}<ScoreSheet onclose={() => (sheet = false)} />{/if}
{#if paused}
  <PauseCurtain onresume={togglePause} onskip={() => ((paused = false), act({ type: 'lewatiGiliran' }))}
    onend={() => ((paused = false), act({ type: 'akhiri' }))} />
{/if}

<style>
  .center {
    align-items: center;
    justify-content: center;
    text-align: center;
  }
  .who {
    font-size: 2.4rem;
  }
  .who.sm {
    font-size: 1.7rem;
  }
  .swap {
    flex: 0;
  }
  .tip {
    max-width: 30ch;
    margin: 8px 0 0;
  }
  .t {
    font-weight: 800;
  }
  .word {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    text-align: center;
  }
  .emoji {
    font-size: 4.5rem;
  }
  .kata {
    font: 800 2.2rem/1.15 var(--font-display);
  }
  .col {
    flex-direction: column;
  }
  .yes {
    background: var(--ok);
    padding: 26px;
    font-size: 1.4rem;
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .res {
    display: flex;
    gap: 10px;
    text-align: left;
    padding: 11px 14px;
    border-radius: 12px;
    border: 2px solid var(--line);
    background: var(--surface);
    color: var(--ink-2);
    font-weight: 700;
  }
  .res.ok {
    border-color: var(--ok);
    background: #e7f5ec;
    color: #14532d;
  }
  .total {
    font-weight: 800;
    font-size: 1.15rem;
  }
</style>
