<!--
  G3 Siapakah Aku?, mode Satu HP: H-40 giliran, H-41 penebak balik badan, H-42 identitas (5 detik),
  H-43 layar tanya, lalu identitas dibuka dengan penjelasan dan ayat.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { addPoints, removePoints, undoLastScore } from '../../app/store.svelte';
  import HoldButton from '../../components/HoldButton.svelte';
  import PauseCurtain from '../../components/PauseCurtain.svelte';
  import ScoreBar from '../../components/ScoreBar.svelte';
  import ScoreSheet from '../../components/ScoreSheet.svelte';
  import TeamChip from '../../components/TeamChip.svelte';
  import TimerView from '../../components/TimerView.svelte';
  import TopBar from '../../components/TopBar.svelte';
  import UndoSnackbar from '../../components/UndoSnackbar.svelte';
  import { tokohItem } from '../../content/load';
  import type { ScoreEvent } from '../../core/types';
  import { callName, memberCount } from '../names';
  import type { HostProps } from '../types';
  import { currentId, pointsFor, reduce, teamOfTurn, type SiapakahAction, type SiapakahState } from './logic';

  let { run, gameState, season, teams, players, onstate, onused, onend }: HostProps<SiapakahState> = $props();

  const SHOW_MS = 5000;
  const JENIS = { tokoh: 'Tokoh', benda: 'Benda' } as const;
  const LABEL = { alkitab: 'Alkitab', tradisi: 'Tradisi', umum: 'Umum' } as const;

  let paused = $state(false);
  let sheet = $state(false);
  /** H-41: layar "balik badan" sebelum identitas ditunjukkan. */
  let turnAway = $state(false);
  /** Tombol 👁 sedang ditahan. */
  let peek = $state(false);
  let lastScoreId = $state<string | null>(null);
  let showLeft = $state(SHOW_MS / 1000);

  const team = $derived(teams.find((t) => t.id === teamOfTurn(gameState)));
  const who = $derived(callName(players, teams, gameState.guesserId, teamOfTurn(gameState)));
  const item = $derived(tokohItem(season, currentId(gameState)));
  const isLast = $derived(gameState.turn === gameState.order.length - 1);
  const atLimit = $derived(gameState.questions >= gameState.limit);
  const ctx = $derived({ teams, players });

  function act(a: SiapakahAction) {
    const o = reduce(gameState, a, ctx);
    if (o.state === gameState) return;
    onstate(o.state);
    if (o.used?.length) onused(o.used);
    lastScoreId = null;
    for (const sc of o.score ?? []) lastScoreId = addPoints(sc.teamId, sc.points, sc.reason, run.id);
    if (o.state.phase === 'selesai') onend();
  }

  /** "Salah ketuk?": hapus poinnya (kalau ada) dan kembali ke layar tanya. */
  function undoFinish() {
    if (lastScoreId) removePoints(lastScoreId);
    lastScoreId = null;
    act({ type: 'batal', now: Date.now() });
  }

  function undoFromSnackbar(event: ScoreEvent) {
    if (event.id === lastScoreId && gameState.prev) undoFinish();
    else undoLastScore();
  }

  // H-42: identitas tampil 5 detik, lalu tertutup sendiri.
  $effect(() => {
    if (gameState.phase !== 'identitas' || paused) return;
    const until = Date.now() + SHOW_MS;
    showLeft = SHOW_MS / 1000;
    const id = setInterval(() => {
      showLeft = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      if (showLeft === 0) act({ type: 'tutup', now: Date.now() });
    }, 200);
    return () => clearInterval(id);
  });

  // Dimuat ulang saat timer berjalan: jeda dulu, host melanjutkan sendiri.
  onMount(() => {
    if (gameState.phase === 'tanya' && gameState.timerSec) {
      paused = true;
      act({ type: 'timerJeda', now: Date.now() });
    }
  });

  function togglePause() {
    paused = !paused;
    act(paused ? { type: 'timerJeda', now: Date.now() } : { type: 'timerMulai', now: Date.now() });
  }
</script>

<main class="screen" inert={paused || sheet || turnAway}>
  {#if gameState.phase === 'giliran' && team}
    <TopBar title="Siapakah Aku? · giliran {gameState.turn + 1}/{gameState.order.length}">
      {#snippet right()}<button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>{/snippet}
    </TopBar>
    <ScoreBar onopen={() => (sheet = true)} turnTeamId={team.id} />
    <div class="body center">
      <TeamChip {team} solid />
      <div class="tiny muted">Penebak</div>
      {#if gameState.guesserId}
        <h1 class="h-display who">{who}</h1>
      {:else}
        <h1 class="h-display who sm">Satu orang dari tim {team.name}</h1>
      {/if}
      {#if memberCount(players, team.id) > 1}
        <button class="btn ghost sm swap" onclick={() => act({ type: 'gantiPenebak' })}>Ganti penebak</button>
      {/if}
      <p class="muted tip">
        {who} menebak identitas rahasia dengan pertanyaan Ya/Tidak. Paling banyak {gameState.limit} pertanyaan.
      </p>
    </div>
    <div class="bottom"><button class="btn lg" onclick={() => (turnAway = true)}>Mulai</button></div>

  {:else if gameState.phase === 'identitas' && item}
    <div class="hero" role="dialog" aria-label="Identitas rahasia">
      <div class="tiny up">{who} adalah…</div>
      <div class="emoji" aria-hidden="true">{item.emoji}</div>
      <div class="h-display name">{item.nama}</div>
      <span class="chip lbl-{item.label}">{JENIS[item.jenis]} · {LABEL[item.label]}</span>
      <div class="count">{showLeft}</div>
      <button class="link" onclick={() => act({ type: 'tutup', now: Date.now() })}>Tutup sekarang</button>
    </div>

  {:else if gameState.phase === 'tanya' && team && item}
    <div class="topbar">
      <span class="t" style:color="var(--team-{team.colorIndex})">{who} menebak</span>
      <span class="spacer"></span>
      <button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>
    </div>
    <ScoreBar onopen={() => (sheet = true)} turnTeamId={team.id} />
    <div class="body center">
      {#if gameState.timerSec}<div class="full"><TimerView timer={gameState.timer} onup={() => act({ type: 'menyerah', now: Date.now() })} /></div>{/if}
      <div class="tiny muted">Pertanyaan</div>
      <button class="counter" onclick={() => act({ type: 'kurangi' })} aria-label="{gameState.questions} dari {gameState.limit} pertanyaan. Ketuk untuk mengurangi.">
        {gameState.questions}<span>/{gameState.limit}</span>
      </button>
      <button class="btn accent lg plus" disabled={atLimit} onclick={() => act({ type: 'tanya' })}>
        {atLimit ? 'Tebakan terakhir!' : '+1 Pertanyaan'}
      </button>
      <div class="row full">
        <button class="btn ghost sm" disabled={gameState.hints >= 3} onclick={() => act({ type: 'petunjuk' })}>💡 Petunjuk (−5)</button>
        <button class="btn ghost sm" onpointerdown={() => (peek = true)} onpointerup={() => (peek = false)}
          onpointerleave={() => (peek = false)} onpointercancel={() => (peek = false)} oncontextmenu={(e) => e.preventDefault()}>
          👁 Tahan lihat
        </button>
      </div>
      {#if gameState.hints}
        <ol class="hints">
          {#each item.petunjuk.slice(0, gameState.hints) as p}<li>{p}</li>{/each}
        </ol>
      {/if}
      <div class="tiny muted">Poin kalau tertebak sekarang: <b>+{pointsFor(gameState.questions, gameState.hints)}</b> · ketuk angka untuk mengurangi</div>
    </div>
    <div class="bottom">
      <button class="btn ghost sm" onclick={() => act({ type: 'menyerah', now: Date.now() })}>Menyerah</button>
      <button class="btn yes" onclick={() => act({ type: 'tertebak', now: Date.now() })}>Tertebak! 🎉</button>
    </div>

  {:else if gameState.phase === 'dibuka' && team && item}
    <TopBar title="Siapakah Aku? · giliran {gameState.turn + 1}/{gameState.order.length}" />
    <ScoreBar onopen={() => (sheet = true)} turnTeamId={null} />
    <div class="body">
      {#if gameState.result?.guessed}
        <div class="banner ok">🎉 Tertebak dalam {gameState.questions} pertanyaan! +{gameState.result.points} <TeamChip {team} /></div>
      {:else}
        <div class="banner none">Belum tertebak. Jawabannya:</div>
      {/if}
      <div class="reveal">
        <div class="emoji sm" aria-hidden="true">{item.emoji}</div>
        <div class="h-display">{item.nama}</div>
      </div>
      <div class="explain">
        {item.penjelasan}
        {#if item.ref}<b class="ref">{item.ref}</b>{/if}
      </div>
      <div class="row tiny muted">
        <span class="chip lbl-{item.label}">{LABEL[item.label]}</span>
        {#if !item.reviewed}<span class="chip draft" title="Belum direview">Draf</span>{/if}
        <span class="spacer"></span>
        <button class="link" onclick={undoFinish}>↩ Salah ketuk?</button>
      </div>
    </div>
    <div class="bottom">
      <button class="btn" onclick={() => act({ type: 'lanjut' })}>{isLast ? 'Lihat skor' : 'Giliran berikutnya'}</button>
    </div>
  {/if}
</main>

{#if turnAway}
  <div class="secret" role="dialog" aria-modal="true" aria-label="Penebak balik badan">
    <div class="center grow">
      <div class="big">🙈</div>
      <h2 class="h-display away">{who},<br />balik badan dulu ya!</h2>
      <p>Yang lain akan melihat siapa kamu.</p>
    </div>
    <div class="foot">
      <HoldButton ondone={() => ((turnAway = false), act({ type: 'tunjukkan' }))}>Tahan untuk tunjukkan</HoldButton>
      <button class="link light" onclick={() => (turnAway = false)}>Kembali</button>
    </div>
  </div>
{/if}
{#if peek && item}
  <div class="peek" aria-live="polite"><span>{item.emoji}</span>{item.nama}</div>
{/if}
{#if gameState.phase !== 'identitas'}<UndoSnackbar onundo={undoFromSnackbar} />{/if}
{#if sheet}<ScoreSheet onclose={() => (sheet = false)} />{/if}
{#if paused}
  <PauseCurtain onresume={togglePause} onskip={() => ((paused = false), act({ type: 'lewatiGiliran' }))}
    onend={() => ((paused = false), act({ type: 'akhiri' }))} />
{/if}

<style>
  .center {
    align-items: center;
    text-align: center;
  }
  .full {
    width: 100%;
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
  .hero {
    flex: 1;
    background: var(--hero);
    color: var(--hero-ink);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    text-align: center;
    padding: 24px;
  }
  .up {
    opacity: 0.8;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  .emoji {
    font-size: 4.5rem;
  }
  .emoji.sm {
    font-size: 3rem;
  }
  .name {
    font-size: 2.8rem;
    color: inherit;
    text-transform: uppercase;
  }
  .count {
    margin-top: 16px;
    font: 800 3rem var(--font-body);
  }
  .link {
    border: 0;
    background: none;
    color: inherit;
    opacity: 0.75;
    font-weight: 700;
    padding: 8px;
  }
  .counter {
    border: 0;
    background: none;
    font: 800 5.2rem/1 var(--font-body);
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .counter span {
    font-size: 1.9rem;
    color: var(--ink-2);
  }
  .plus {
    flex: 0 0 auto;
    width: 100%;
    padding: 26px;
  }
  .row.full .btn {
    flex: 1;
  }
  .hints {
    width: 100%;
    margin: 0;
    padding: 10px 14px 10px 32px;
    text-align: left;
    background: var(--surface-2);
    border-radius: 12px;
    line-height: 1.45;
  }
  .yes {
    background: var(--ok);
  }
  .banner {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    border-radius: 14px;
    padding: 12px 14px;
    font-weight: 800;
  }
  .banner.ok {
    background: #e7f5ec;
    color: var(--ok);
  }
  .banner.none {
    background: var(--surface-2);
    color: var(--ink-2);
  }
  .reveal {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .explain {
    background: var(--surface-2);
    border-radius: 14px;
    padding: 14px;
    line-height: 1.5;
  }
  .ref {
    display: inline-block;
    margin-left: 4px;
    color: var(--accent);
    white-space: nowrap;
  }
  .secret {
    position: fixed;
    inset: 0;
    z-index: 45;
    background: var(--secret);
    color: #f4efe6;
    display: flex;
    flex-direction: column;
  }
  .grow {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 14px;
    padding: 24px;
  }
  .big {
    font-size: 4rem;
  }
  .away {
    color: #fff;
    font-size: 2rem;
  }
  .secret p {
    margin: 0;
    opacity: 0.75;
  }
  .foot {
    padding: 16px 24px calc(24px + env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
  }
  .light {
    color: #f4efe6;
  }
  .peek {
    position: fixed;
    inset: auto 16px 110px;
    z-index: 40;
    background: var(--ink);
    color: var(--bg);
    border-radius: 16px;
    padding: 18px;
    text-align: center;
    font: 800 1.8rem var(--font-display);
    display: flex;
    gap: 12px;
    justify-content: center;
    align-items: center;
  }
</style>
