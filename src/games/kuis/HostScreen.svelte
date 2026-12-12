<!-- G1 Kuis, mode Satu HP: H-20 soal, H-21 buka jawaban / lempar. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { addPoints, removePoints, undoLastScore } from '../../app/store.svelte';
  import type { ScoreEvent } from '../../core/types';
  import PauseCurtain from '../../components/PauseCurtain.svelte';
  import ScoreBar from '../../components/ScoreBar.svelte';
  import ScoreSheet from '../../components/ScoreSheet.svelte';
  import TeamChip from '../../components/TeamChip.svelte';
  import TimerView from '../../components/TimerView.svelte';
  import TopBar from '../../components/TopBar.svelte';
  import UndoSnackbar from '../../components/UndoSnackbar.svelte';
  import { kuisItem } from '../../content/load';
  import { createTimer, startTimer } from '../../core/timer';
  import type { HostProps } from '../types';
  import { reduce, type KuisAction, type KuisState } from './logic';

  let { run, gameState, season, teams, onstate, onused, onend }: HostProps<KuisState> = $props();

  const SHAPES = ['▲', '◆', '●', '■'];
  const LABEL_TEXT = { alkitab: 'Alkitab', tradisi: 'Tradisi', umum: 'Umum' } as const;

  let paused = $state(false);
  let sheet = $state(false);
  /** Id catatan poin dari "Kunci jawaban" terakhir, supaya bisa dihapus saat Batalkan. */
  let lastScoreId = $state<string | null>(null);

  const item = $derived(kuisItem(season, gameState.questionIds[gameState.index]));
  const answering = $derived(teams.find((t) => t.id === gameState.answeringTeamId));
  const resultTeam = $derived(gameState.result?.teamId ? teams.find((t) => t.id === gameState.result!.teamId) : undefined);
  const isLast = $derived(gameState.index === gameState.questionIds.length - 1);
  const ctx = $derived({ teams, correctOf: (id: string) => kuisItem(season, id)?.benar ?? -1 });

  function act(a: KuisAction) {
    const o = reduce(gameState, a, ctx);
    if (o.state === gameState) return;
    onstate(o.state);
    if (o.used?.length) onused(o.used);
    lastScoreId = null;
    for (const sc of o.score ?? []) lastScoreId = addPoints(sc.teamId, sc.points, sc.reason, run.id);
    if (o.state.phase === 'selesai') onend();
  }

  /** Batalkan "Kunci jawaban": hapus poinnya (kalau ada) dan kembali ke layar soal. */
  function undoLock() {
    if (lastScoreId) removePoints(lastScoreId);
    lastScoreId = null;
    act({ type: 'batal' });
  }

  /**
   * Snackbar bisa masih menampilkan poin soal sebelumnya. Hanya poin dari "Kunci jawaban" terakhir
   * yang ikut mengembalikan layar ke soal; poin lain cukup dihapus.
   */
  function undoFromSnackbar(event: ScoreEvent) {
    if (event.id === lastScoreId && gameState.prev) undoLock();
    else undoLastScore();
  }

  // Lanjut setelah HP mati / muat ulang: kembali ke awal ronde, timer diulang dari penuh (ARSITEKTUR §6).
  onMount(() => {
    if (gameState.phase === 'soal' && gameState.timerSec) {
      onstate({ ...gameState, timer: startTimer(createTimer(gameState.timerSec * 1000), Date.now()) });
    }
  });

  function togglePause() {
    paused = !paused;
    act(paused ? { type: 'timerJeda', now: Date.now() } : { type: 'timerMulai', now: Date.now() });
  }

  // Keyboard untuk host di laptop: 1–4 pilih, Enter kunci/lanjut, Spasi jeda.
  function onkey(e: KeyboardEvent) {
    if (paused || sheet || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (gameState.phase === 'soal' && ['1', '2', '3', '4'].includes(e.key)) act({ type: 'pilih', opsi: Number(e.key) - 1 });
    else if (e.key === 'Enter' && gameState.phase === 'soal') act({ type: 'kunci', now: Date.now() });
    else if (e.key === 'Enter' && gameState.phase === 'dibuka') act({ type: 'lanjut', now: Date.now() });
  }

  function optClass(i: number) {
    if (gameState.phase === 'dibuka') return i === item?.benar ? 'right' : gameState.wrong.includes(i) ? 'wrong' : 'dim';
    if (gameState.wrong.includes(i)) return 'wrong';
    return gameState.chosen === i ? 'sel' : '';
  }
</script>

<svelte:window onkeydown={onkey} />

<main class="screen" inert={paused || sheet}>
  <TopBar title="Kuis · {gameState.index + 1}/{gameState.questionIds.length}">
    {#snippet right()}
      {#if item}<span class="chip lbl-{item.label}">{LABEL_TEXT[item.label]}</span>{/if}
      <button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>
    {/snippet}
  </TopBar>
  <ScoreBar onopen={() => (sheet = true)} turnTeamId={gameState.phase === 'dibuka' ? null : gameState.answeringTeamId} />

  {#if item}
    <div class="body">
      {#if gameState.phase !== 'dibuka' && answering}
        <div class="row turn">
          <span class="tiny muted">{gameState.stealing ? 'Lemparan untuk' : 'Giliran'}</span>
          <TeamChip team={answering} solid />
        </div>
      {/if}

      <h1 class="q-text">{item.soal}</h1>

      <div class="opts" role="group" aria-label="Pilihan jawaban">
        {#each item.opsi as o, i}
          <button class="opt {optClass(i)}" disabled={gameState.phase !== 'soal' || gameState.wrong.includes(i)}
            aria-pressed={gameState.chosen === i} onclick={() => act({ type: 'pilih', opsi: i })}>
            <span class="sh s{i}" aria-hidden="true">{SHAPES[i]}</span>
            <span class="ot">{o}</span>
            {#if gameState.phase === 'dibuka' && i === item.benar}<span aria-label="jawaban benar">✓</span>{/if}
            {#if gameState.wrong.includes(i)}<span aria-label="salah">✗</span>{/if}
          </button>
        {/each}
      </div>

      {#if gameState.phase === 'soal' && gameState.timerSec}
        <TimerView timer={gameState.timer} onup={() => navigator.vibrate?.(250)} />
      {/if}

      {#if gameState.phase === 'lempar'}
        <div class="card steal">
          <h2 class="h2">Belum tepat. Lempar ke tim lain?</h2>
          <p class="tiny muted">Ketuk tim yang angkat tangan duluan (+5 kalau benar).</p>
          <div class="teams">
            {#each teams.filter((t) => !gameState.tried.includes(t.id)) as t (t.id)}
              <button class="btn sm team" style:background="var(--team-{t.colorIndex})"
                onclick={() => act({ type: 'lemparKe', teamId: t.id, now: Date.now() })}>
                <TeamChip team={t} solid />
              </button>
            {/each}
          </div>
          <button class="undo" onclick={undoLock}>↩ Salah ketuk? Kembali ke soal</button>
        </div>
      {/if}

      {#if gameState.phase === 'dibuka'}
        {#if resultTeam && gameState.result}
          <div class="banner ok">🎉 Benar! +{gameState.result.points} <TeamChip team={resultTeam} /></div>
        {:else}
          <div class="banner none">Belum ada yang tepat. Jawabannya:</div>
        {/if}
        <div class="explain">
          {item.pembahasan}
          {#if item.ref}<b class="ref">{item.ref}</b>{/if}
        </div>
        <div class="row tiny muted meta">
          {#if !item.reviewed}<span class="chip draft" title="Belum direview">Draf</span>{/if}
          <span class="spacer"></span>
          {#if !resultTeam}<button class="undo" onclick={undoLock}>↩ Salah ketuk?</button>{/if}
        </div>
      {/if}
    </div>

    <div class="bottom">
      {#if gameState.phase === 'soal'}
        <button class="btn ghost sm" onclick={() => act({ type: 'lewati', now: Date.now() })}>Lewati</button>
        <button class="btn" disabled={gameState.chosen === null} onclick={() => act({ type: 'kunci', now: Date.now() })}>Kunci jawaban</button>
      {:else if gameState.phase === 'lempar'}
        <button class="btn ghost" onclick={() => act({ type: 'tidakAda' })}>Tidak ada, buka jawaban</button>
      {:else if gameState.phase === 'dibuka'}
        <button class="btn" onclick={() => act({ type: 'lanjut', now: Date.now() })}>{isLast ? 'Lihat skor' : 'Soal berikutnya'}</button>
      {/if}
    </div>
  {:else}
    <div class="body"><p class="muted">Soal tidak ditemukan. Lewati saja.</p></div>
    <div class="bottom"><button class="btn" onclick={() => act({ type: 'lewati', now: Date.now() })}>Lewati</button></div>
  {/if}
</main>

<UndoSnackbar onundo={undoFromSnackbar} />
{#if sheet}<ScoreSheet onclose={() => (sheet = false)} />{/if}
{#if paused}
  <PauseCurtain onresume={togglePause} onskip={() => ((paused = false), act({ type: 'lewati', now: Date.now() }))}
    onend={() => ((paused = false), act({ type: 'akhiri' }))} />
{/if}

<style>
  .turn {
    gap: 8px;
  }
  .q-text {
    font: 700 1.5rem/1.3 var(--font-display);
    margin: 0;
  }
  .opts {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .opt {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 14px;
    min-height: 56px;
    border-radius: 14px;
    background: var(--surface);
    border: 2px solid var(--line);
    font-weight: 700;
    font-size: 1.05rem;
    text-align: left;
  }
  .opt:disabled {
    cursor: default;
  }
  .ot {
    flex: 1;
  }
  .opt.sel {
    border-color: var(--ink);
    box-shadow: 0 0 0 2px var(--ink) inset;
  }
  .opt.right {
    border-color: var(--ok);
    background: #e7f5ec;
    color: #14532d;
  }
  .opt.wrong {
    border-color: var(--bad);
    background: #fbe9e5;
    color: #7f1d1d;
    text-decoration: line-through;
  }
  .opt.dim {
    opacity: 0.45;
  }
  .sh {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    display: grid;
    place-items: center;
    color: #fff;
    font-size: 0.9rem;
    flex: 0 0 auto;
    text-decoration: none;
  }
  .s0 { background: var(--opt-0); }
  .s1 { background: var(--opt-1); }
  .s2 { background: var(--opt-2); }
  .s3 { background: var(--opt-3); }
  .steal {
    border: 2px dashed var(--warn);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .steal p {
    margin: 0;
  }
  .teams {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .team {
    flex: 1 1 40%;
    color: #fff;
  }
  .undo {
    border: 0;
    background: none;
    color: var(--ink-2);
    font-weight: 700;
    font-size: 0.85rem;
    text-align: left;
    padding: 4px 0;
  }
  .banner {
    display: flex;
    align-items: center;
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
  .meta {
    min-height: 28px;
  }
  .draft {
    background: #fde68a;
    color: #78350f;
  }
  .lbl-alkitab { background: #e3efe7; color: #1f5e3b; }
  .lbl-tradisi { background: #f6e7bf; color: #7a5a10; }
</style>
