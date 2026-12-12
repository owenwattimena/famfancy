<!--
  G6 Gambar & Tebak, mode kertas: H-70 siapkan, giliran + H-12 jangan diintip, kata rahasia (tahan untuk lihat),
  H-71 timer besar, curi 10 detik, lalu kata dibuka.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { addPoints, removePoints, undoLastScore } from '../../app/store.svelte';
  import PauseCurtain from '../../components/PauseCurtain.svelte';
  import ScoreBar from '../../components/ScoreBar.svelte';
  import ScoreSheet from '../../components/ScoreSheet.svelte';
  import SecretGate from '../../components/SecretGate.svelte';
  import TeamChip from '../../components/TeamChip.svelte';
  import TimerView from '../../components/TimerView.svelte';
  import TopBar from '../../components/TopBar.svelte';
  import UndoSnackbar from '../../components/UndoSnackbar.svelte';
  import { gambarItem } from '../../content/load';
  import type { ScoreEvent } from '../../core/types';
  import { callName, memberCount } from '../names';
  import type { HostProps } from '../types';
  import { currentId, POIN_CURI, POIN_TEBAK, reduce, teamOfTurn, type GambarAction, type GambarState } from './logic';

  let { run, gameState, season, teams, players, onstate, onused, onend }: HostProps<GambarState> = $props();

  let paused = $state(false);
  let sheet = $state(false);
  let gate = $state(false);
  /** Kata sedang ditahan untuk dilihat. */
  let peek = $state(false);
  let lastScoreId = $state<string | null>(null);

  const team = $derived(teams.find((t) => t.id === teamOfTurn(gameState)));
  const who = $derived(callName(players, teams, gameState.drawerId, teamOfTurn(gameState)));
  const word = $derived(gambarItem(season, currentId(gameState)));
  const resultTeam = $derived(gameState.result?.teamId ? teams.find((t) => t.id === gameState.result!.teamId) : undefined);
  const isLast = $derived(gameState.turn === gameState.order.length - 1);
  const ctx = $derived({ teams, players });

  function act(a: GambarAction) {
    const o = reduce(gameState, a, ctx);
    if (o.state === gameState) return;
    peek = false;
    onstate(o.state);
    if (o.used?.length) onused(o.used);
    lastScoreId = null;
    for (const sc of o.score ?? []) lastScoreId = addPoints(sc.teamId, sc.points, sc.reason, run.id);
    if (o.state.phase === 'selesai') onend();
  }

  function undoReveal() {
    if (lastScoreId) removePoints(lastScoreId);
    lastScoreId = null;
    act({ type: 'batal', now: Date.now() });
  }
  function undoFromSnackbar(event: ScoreEvent) {
    if (event.id === lastScoreId && gameState.prev) undoReveal();
    else undoLastScore();
  }

  onMount(() => {
    // Dimuat ulang saat kata rahasia/timer tampil: tutup dulu dengan tirai jeda.
    if (['lihat', 'gambar', 'curi'].includes(gameState.phase)) {
      paused = true;
      act({ type: 'timerJeda', now: Date.now() });
    }
  });

  function togglePause() {
    paused = !paused;
    act(paused ? { type: 'timerJeda', now: Date.now() } : { type: 'timerMulai', now: Date.now() });
  }

  const holdProps = {
    onpointerdown: () => (peek = true),
    onpointerup: () => (peek = false),
    onpointerleave: () => (peek = false),
    onpointercancel: () => (peek = false),
    onkeydown: (e: KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (peek = !peek),
    oncontextmenu: (e: Event) => e.preventDefault(),
  };
</script>

<main class="screen" inert={paused || sheet || gate}>
  {#if gameState.phase === 'siapkan'}
    <TopBar title="Gambar & Tebak" />
    <div class="body center">
      <div class="big" aria-hidden="true">🖍️</div>
      <h1 class="h-display">Siapkan kertas dan spidol</h1>
      <p class="muted tip">
        Kertas besar, papan, atau whiteboard yang bisa dilihat semua orang. Penggambar tidak boleh menulis huruf atau angka.
      </p>
    </div>
    <div class="bottom"><button class="btn lg" onclick={() => act({ type: 'siap' })}>Sudah siap</button></div>

  {:else if gameState.phase === 'giliran' && team}
    <TopBar title="Gambar & Tebak · giliran {gameState.turn + 1}/{gameState.order.length}">
      {#snippet right()}<button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>{/snippet}
    </TopBar>
    <ScoreBar onopen={() => (sheet = true)} turnTeamId={team.id} />
    <div class="body center">
      <TeamChip {team} solid />
      <div class="tiny muted">Penggambar</div>
      {#if gameState.drawerId}
        <h1 class="h-display who">{who}</h1>
      {:else}
        <h1 class="h-display who sm">Satu orang dari tim {team.name}</h1>
      {/if}
      {#if memberCount(players, team.id) > 1}
        <button class="btn ghost sm swap" onclick={() => act({ type: 'gantiPenggambar' })}>Ganti penggambar</button>
      {/if}
      <p class="muted tip">
        Gambar selama {gameState.durationSec} detik, tim {team.name} menebak (+{POIN_TEBAK}). Kalau waktu habis, tim lain boleh mencuri (+{POIN_CURI}).
      </p>
    </div>
    <div class="bottom"><button class="btn lg" onclick={() => (gate = true)}>Oper HP ke {who} →</button></div>

  {:else if gameState.phase === 'lihat' && word}
    <div class="secret-screen">
      <div class="tiny up">Kata rahasia untuk {who}</div>
      <button class="peek-box" {...holdProps} aria-label="Tahan untuk melihat kata">
        {#if peek}
          {#if word.emoji}<span class="em" aria-hidden="true">{word.emoji}</span>{/if}
          <span class="kata">{word.kata}</span>
        {:else}
          <span class="hint">👁 Tahan untuk lihat kata</span>
        {/if}
      </button>
      <p class="tiny">Sudah hafal? Kembalikan HP ke host, lalu mulai menggambar.</p>
      <button class="btn lg go" onclick={() => act({ type: 'mulai', now: Date.now() })}>Sudah hafal, mulai timer</button>
    </div>

  {:else if gameState.phase === 'gambar' && team}
    <div class="topbar">
      <span class="t" style:color="var(--team-{team.colorIndex})">{who} menggambar</span>
      <span class="spacer"></span>
      <button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>
    </div>
    <div class="body center">
      <div class="full"><TimerView timer={gameState.timer} big onup={() => (navigator.vibrate?.([200, 100, 200]), act({ type: 'waktuHabis', now: Date.now() }))} /></div>
      <div class="muted">Tim <TeamChip {team} /> menebak</div>
      <button class="link" {...holdProps}>{peek && word ? `${word.emoji ?? ''} ${word.kata}` : '👁 Tahan untuk lihat kata'}</button>
    </div>
    <div class="bottom"><button class="btn lg yes" onclick={() => act({ type: 'tertebak', now: Date.now() })}>✓ Tertebak +{POIN_TEBAK}</button></div>

  {:else if gameState.phase === 'curi' && team}
    <TopBar title="Waktu habis! ⏰" />
    <ScoreBar onopen={() => (sheet = true)} turnTeamId={null} />
    <div class="body">
      <h1 class="h-display">Tim lain boleh mencuri!</h1>
      <TimerView timer={gameState.timer} onup={() => navigator.vibrate?.(150)} />
      <p class="tiny muted">Ketuk tim yang menebak benar duluan (+{POIN_CURI}).</p>
      <div class="teams">
        {#each teams.filter((t) => t.id !== team.id) as t (t.id)}
          <button class="btn sm teamb" style:background="var(--team-{t.colorIndex})" onclick={() => act({ type: 'curi', teamId: t.id, now: Date.now() })}>
            <TeamChip team={t} solid />
          </button>
        {/each}
      </div>
    </div>
    <div class="bottom"><button class="btn ghost" onclick={() => act({ type: 'tidakAda', now: Date.now() })}>Tidak ada, buka kata</button></div>

  {:else if gameState.phase === 'dibuka' && word}
    <TopBar title="Gambar & Tebak · giliran {gameState.turn + 1}/{gameState.order.length}" />
    <ScoreBar onopen={() => (sheet = true)} turnTeamId={null} />
    <div class="body center">
      {#if resultTeam && gameState.result}
        <div class="banner ok">🎉 {gameState.result.stolen ? 'Dicuri!' : 'Tertebak!'} +{gameState.result.points} <TeamChip team={resultTeam} /></div>
      {:else}
        <div class="banner none">Belum tertebak. Katanya:</div>
      {/if}
      {#if word.emoji}<div class="big" aria-hidden="true">{word.emoji}</div>{/if}
      <h1 class="h-display kata">{word.kata}</h1>
      {#if word.ref}<span class="ref">{word.ref}</span>{/if}
      <div class="row tiny muted full">
        {#if !word.reviewed}<span class="chip draft">Draf</span>{/if}
        <span class="spacer"></span>
        <button class="link sm" onclick={undoReveal}>↩ Salah ketuk?</button>
      </div>
    </div>
    <div class="bottom"><button class="btn" onclick={() => act({ type: 'lanjut' })}>{isLast ? 'Lihat skor' : 'Giliran berikutnya'}</button></div>
  {/if}
</main>

{#if gate && team}
  <SecretGate {who} {team} message="Hanya penggambar yang boleh melihat katanya!" onready={() => ((gate = false), act({ type: 'buka' }))} />
{/if}
{#if !['lihat', 'gambar'].includes(gameState.phase)}<UndoSnackbar onundo={undoFromSnackbar} />{/if}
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
  .full {
    width: 100%;
  }
  .big {
    font-size: 4rem;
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
    max-width: 32ch;
    margin: 8px 0 0;
  }
  .t {
    font-weight: 800;
  }
  .secret-screen {
    flex: 1;
    background: var(--secret);
    color: #f4efe6;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding: 24px;
    text-align: center;
  }
  .up {
    letter-spacing: 1px;
    text-transform: uppercase;
    opacity: 0.7;
  }
  .peek-box {
    width: 100%;
    max-width: 420px;
    min-height: 200px;
    border-radius: 20px;
    border: 2px dashed rgba(255, 255, 255, 0.35);
    background: rgba(255, 255, 255, 0.06);
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  .em {
    font-size: 3.5rem;
  }
  .kata {
    font: 800 2.2rem/1.15 var(--font-display);
  }
  .hint {
    font-weight: 800;
    opacity: 0.85;
  }
  .secret-screen p {
    margin: 0;
    opacity: 0.7;
  }
  .go {
    flex: 0 0 auto;
    padding: 16px 28px;
  }
  .link {
    border: 0;
    background: none;
    color: var(--primary);
    font-weight: 800;
    padding: 10px;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  .link.sm {
    color: var(--ink-2);
    font-size: 0.85rem;
    padding: 4px 0;
  }
  .yes {
    background: var(--ok);
  }
  .teams {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .teamb {
    flex: 1 1 40%;
    color: #fff;
  }
  .banner {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    border-radius: 14px;
    padding: 12px 14px;
    font-weight: 800;
    width: 100%;
    justify-content: center;
  }
  .banner.ok {
    background: #e7f5ec;
    color: var(--ok);
  }
  .banner.none {
    background: var(--surface-2);
    color: var(--ink-2);
  }
  .kata {
    margin: 0;
  }
  .ref {
    color: var(--accent);
    font-weight: 800;
  }
</style>
