<!-- G4 Tebak Emoji, mode Satu HP: H-50 soal + petunjuk bertahap, lalu jawaban dan pembahasan. -->
<script lang="ts">
  import { addPoints, removePoints, undoLastScore } from '../../app/store.svelte';
  import PauseCurtain from '../../components/PauseCurtain.svelte';
  import ScoreBar from '../../components/ScoreBar.svelte';
  import ScoreSheet from '../../components/ScoreSheet.svelte';
  import TeamChip from '../../components/TeamChip.svelte';
  import TopBar from '../../components/TopBar.svelte';
  import UndoSnackbar from '../../components/UndoSnackbar.svelte';
  import { emojiItem } from '../../content/load';
  import type { ScoreEvent } from '../../core/types';
  import type { HostProps } from '../types';
  import { currentId, hintText, pointsFor, reduce, type EmojiAction, type EmojiState } from './logic';

  let { run, gameState, season, teams, onstate, onused, onend }: HostProps<EmojiState> = $props();

  const LEVEL = { mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit' } as const;
  const LABEL = { alkitab: 'Alkitab', tradisi: 'Tradisi', umum: 'Umum' } as const;

  let paused = $state(false);
  let sheet = $state(false);
  /** Tim yang sedang menjawab (diketuk host), menunggu Benar/Salah. */
  let answering = $state<string | null>(null);
  let lastScoreId = $state<string | null>(null);

  const item = $derived(emojiItem(season, currentId(gameState)));
  const answeringTeam = $derived(teams.find((t) => t.id === answering));
  const resultTeam = $derived(gameState.result?.teamId ? teams.find((t) => t.id === gameState.result!.teamId) : undefined);
  const isLast = $derived(gameState.index === gameState.ids.length - 1);

  function act(a: EmojiAction) {
    const o = reduce(gameState, a, teams);
    if (o.state === gameState) return;
    answering = null;
    onstate(o.state);
    if (o.used?.length) onused(o.used);
    lastScoreId = null;
    for (const sc of o.score ?? []) lastScoreId = addPoints(sc.teamId, sc.points, sc.reason, run.id);
    if (o.state.phase === 'selesai') onend();
  }

  function undoReveal() {
    if (lastScoreId) removePoints(lastScoreId);
    lastScoreId = null;
    act({ type: 'batal' });
  }

  function undoFromSnackbar(event: ScoreEvent) {
    if (event.id === lastScoreId && gameState.prev) undoReveal();
    else undoLastScore();
  }
</script>

<main class="screen" inert={paused || sheet}>
  <TopBar title="Tebak Emoji · {gameState.index + 1}/{gameState.ids.length}">
    {#snippet right()}
      {#if item}<span class="chip">{LEVEL[item.level]}</span>{/if}
      <button class="icon-btn" onclick={() => (paused = true)} aria-label="Jeda">⏸</button>
    {/snippet}
  </TopBar>
  <ScoreBar onopen={() => (sheet = true)} turnTeamId={answering} />

  {#if item}
    <div class="body">
      <div class="card emoji" role="img" aria-label="Rangkaian emoji">{item.emoji}</div>

      {#if gameState.phase === 'soal'}
        <div class="hints">
          {#each [1, 2, 3] as const as n}
            {#if n <= gameState.hints}
              <div class="hint"><span class="chip">{n}</span><span>{['Kategori', 'Huruf awal', 'Jumlah kata'][n - 1]}: <b>{hintText(item, n)}</b></span></div>
            {:else if n === gameState.hints + 1}
              <button class="hint next" onclick={() => act({ type: 'petunjuk' })}>
                <span class="chip">{n}</span><span>{['Kategori', 'Huruf awal', 'Jumlah kata'][n - 1]} · <b>Buka petunjuk</b></span>
              </button>
            {/if}
          {/each}
        </div>
        <div class="tiny muted">Nilai sekarang: <b>+{pointsFor(gameState.hints)}</b></div>

        {#if answeringTeam}
          <div class="card judge">
            <div class="row"><TeamChip team={answeringTeam} solid /><span class="tiny muted">menjawab…</span></div>
            <div class="row">
              <button class="btn ghost sm" onclick={() => act({ type: 'salah', teamId: answeringTeam.id })}>✗ Salah</button>
              <button class="btn sm yes" onclick={() => act({ type: 'benar', teamId: answeringTeam.id })}>✓ Benar</button>
            </div>
            <button class="link" onclick={() => (answering = null)}>Batal pilih tim</button>
          </div>
        {:else}
          <div class="tiny who">Siapa yang menjawab?</div>
          <div class="teams">
            {#each teams as t (t.id)}
              <button class="btn sm team" style:background="var(--team-{t.colorIndex})" disabled={gameState.tried.includes(t.id)}
                onclick={() => (answering = t.id)} aria-label="Tim {t.name}{gameState.tried.includes(t.id) ? ', sudah salah' : ''}">
                <TeamChip team={t} solid />{#if gameState.tried.includes(t.id)}<span aria-hidden="true">✗</span>{/if}
              </button>
            {/each}
          </div>
        {/if}
      {:else if gameState.phase === 'dibuka'}
        {#if resultTeam && gameState.result}
          <div class="banner ok">🎉 Benar! +{gameState.result.points} <TeamChip team={resultTeam} /></div>
        {:else}
          <div class="banner none">Belum ada yang tepat. Jawabannya:</div>
        {/if}
        <h1 class="h-display answer">{item.jawaban}</h1>
        <div class="explain">
          {item.pembahasan}
          {#if item.ref}<b class="ref">{item.ref}</b>{/if}
        </div>
        <div class="row tiny muted">
          <span class="chip lbl-{item.label}">{LABEL[item.label]}</span>
          {#if !item.reviewed}<span class="chip draft" title="Belum direview">Draf</span>{/if}
          <span class="spacer"></span>
          <button class="link" onclick={undoReveal}>↩ Salah ketuk?</button>
        </div>
      {/if}
    </div>

    <div class="bottom">
      {#if gameState.phase === 'soal'}
        <button class="btn ghost" onclick={() => act({ type: 'tidakAda' })}>Tidak ada, buka jawaban</button>
      {:else if gameState.phase === 'dibuka'}
        <button class="btn" onclick={() => act({ type: 'lanjut' })}>{isLast ? 'Lihat skor' : 'Soal berikutnya'}</button>
      {/if}
    </div>
  {:else}
    <div class="body"><p class="muted">Soal tidak ditemukan. Lewati saja.</p></div>
    <div class="bottom"><button class="btn" onclick={() => act({ type: 'lewati' })}>Lewati</button></div>
  {/if}
</main>

<UndoSnackbar onundo={undoFromSnackbar} />
{#if sheet}<ScoreSheet onclose={() => (sheet = false)} />{/if}
{#if paused}
  <PauseCurtain onresume={() => (paused = false)} onskip={() => ((paused = false), act({ type: 'lewati' }))}
    onend={() => ((paused = false), act({ type: 'akhiri' }))} />
{/if}

<style>
  .emoji {
    font-size: 3.6rem;
    text-align: center;
    padding: 26px 8px;
    letter-spacing: 6px;
    line-height: 1.2;
  }
  .hints {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .hint {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--surface);
    border: 1px solid var(--line);
    text-align: left;
    font: inherit;
  }
  .hint.next {
    border-style: dashed;
    color: var(--ink-2);
  }
  .hint.next b {
    color: var(--primary);
  }
  .who {
    font-weight: 800;
  }
  .teams {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .team {
    flex: 1 1 40%;
    color: #fff;
    gap: 6px;
  }
  .team:disabled {
    opacity: 0.35;
  }
  .judge {
    display: flex;
    flex-direction: column;
    gap: 10px;
    border: 2px solid var(--ink);
  }
  .judge .btn {
    flex: 1;
  }
  .yes {
    background: var(--ok);
  }
  .link {
    border: 0;
    background: none;
    color: var(--ink-2);
    font-weight: 700;
    font-size: 0.85rem;
    padding: 4px 0;
    text-align: left;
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
  .answer {
    text-align: center;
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
</style>
