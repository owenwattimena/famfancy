<!-- G5 Bingo, mode Satu HP dengan kartu cetak: H-62 undi, H-63 periksa kartu. -->
<script lang="ts">
  import { addPoints } from '../../app/store.svelte';
  import PauseCurtain from '../../components/PauseCurtain.svelte';
  import ScoreBar from '../../components/ScoreBar.svelte';
  import ScoreSheet from '../../components/ScoreSheet.svelte';
  import TeamChip from '../../components/TeamChip.svelte';
  import TopBar from '../../components/TopBar.svelte';
  import UndoSnackbar from '../../components/UndoSnackbar.svelte';
  import { bingoListFor } from '../../content/load';
  import { seasonInfo } from '../../content/seasons';
  import type { HostProps } from '../types';
  import CardGrid from './CardGrid.svelte';
  import { cardOf, drawnWords, lastWord, MAX_KARTU, POIN_BINGO, reduce, type BingoAction, type BingoState } from './logic';

  let { run, gameState, season, mode, teams, onstate, onend }: HostProps<BingoState> = $props();

  const PATTERN = { garis: 'satu garis', sudut: 'empat sudut', penuh: 'kartu penuh' } as const;

  let paused = $state(false);
  let sheet = $state(false);
  let asking = $state(false);
  let numberInput = $state('');
  /** Animasi undi: kata acak berganti cepat sebelum kata sebenarnya muncul. */
  let rolling = $state<string | null>(null);

  const emoji = $derived(Object.fromEntries((bingoListFor(gameState.code)?.words ?? []).flatMap((w) => (w.emoji ? [[w.kata, w.emoji]] : []))));
  const last = $derived(lastWord(gameState));
  const history = $derived(drawnWords(gameState).slice(0, -1).reverse());
  const left = $derived(gameState.order.length - gameState.drawn);
  const check = $derived(gameState.check);
  const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function act(a: BingoAction) {
    const o = reduce(gameState, a);
    if (o.state === gameState) return;
    onstate(o.state);
    for (const sc of o.score ?? []) addPoints(sc.teamId, sc.points, sc.reason, run.id);
    if (o.state.phase === 'selesai') onend();
  }

  function draw() {
    if (rolling || left === 0) return;
    if (reduceMotion) return act({ type: 'undi' });
    const pool = gameState.words;
    const started = Date.now();
    const id = setInterval(() => {
      rolling = pool[Math.floor(Math.random() * pool.length)];
      if (Date.now() - started > 700) {
        clearInterval(id);
        rolling = null;
        act({ type: 'undi' });
        navigator.vibrate?.(40);
      }
    }, 70);
  }

  function submitNumber(e: SubmitEvent) {
    e.preventDefault();
    const n = Number(numberInput);
    if (!Number.isInteger(n) || n < 1 || n > MAX_KARTU) return;
    asking = false;
    numberInput = '';
    act({ type: 'periksa', number: n });
  }
</script>

<main class="screen" inert={paused || sheet || asking}>
  <TopBar title="Bingo · {PATTERN[gameState.pattern]}">
    {#snippet right()}
      <span class="chip">{gameState.code}</span>
      <button class="icon-btn" onclick={() => (paused = true)} aria-label="Jeda">⏸</button>
    {/snippet}
  </TopBar>
  <ScoreBar onopen={() => (sheet = true)} turnTeamId={null} />

  {#if check}
    {@const cells = cardOf(gameState, check.number)}
    <div class="body">
      {#if check.already}
        <div class="banner none">Kartu No. {check.number} sudah menang tadi.</div>
      {:else if check.win}
        <div class="banner ok big">BINGO SAH! 🎉</div>
      {:else}
        <div class="banner none">Belum bingo, lanjut! 🙂</div>
      {/if}
      <div class="cardwrap">
        <CardGrid {cells} {emoji} number={check.number} code={gameState.code} title="Bingo {seasonInfo(season).name}"
          drawn={drawnWords(gameState)} win={check.win} />
      </div>
      {#if check.win && !check.already}
        {#if mode === 'tim'}
          <div class="tiny who">Kartu ini milik tim mana? (+{POIN_BINGO})</div>
          <div class="teams">
            {#each teams as t (t.id)}
              <button class="btn sm team" style:background="var(--team-{t.colorIndex})" onclick={() => act({ type: 'sah', teamId: t.id })}>
                <TeamChip team={t} solid />
              </button>
            {/each}
          </div>
        {:else}
          <button class="btn" onclick={() => act({ type: 'sah', teamId: null })}>Rayakan! 🎉</button>
        {/if}
      {/if}
    </div>
    <div class="bottom">
      <button class="btn ghost" onclick={() => act({ type: 'tutupPeriksa' })}>{check.win && !check.already ? 'Batal' : 'Lanjut undi'}</button>
    </div>
  {:else}
    <div class="body">
      <div class="draw" aria-live="polite">
        {#if rolling}
          <div class="word rolling">{rolling}</div>
        {:else if last}
          {#if emoji[last]}<div class="em" aria-hidden="true">{emoji[last]}</div>{/if}
          <div class="word">{last}</div>
          <div class="tiny muted">kata ke-{gameState.drawn} dari {gameState.order.length}</div>
        {:else}
          <div class="em" aria-hidden="true">🎲</div>
          <div class="muted">Tekan Undi kata untuk mulai.</div>
        {/if}
      </div>
      <button class="btn accent lg roll" disabled={!!rolling || left === 0} onclick={draw}>
        {left === 0 ? 'Semua kata sudah keluar' : '🎲 Undi kata'}
      </button>
      {#if gameState.winners.length}
        <div class="tiny muted">Sudah menang: {gameState.winners.map((w) => `No. ${w.number}`).join(', ')}</div>
      {/if}
      {#if history.length}
        <div class="tiny lbl">Sudah keluar ({gameState.drawn})</div>
        <div class="hist">
          {#each history as w (w)}<span class="chip">{emoji[w] ?? ''} {w}</span>{/each}
        </div>
      {/if}
      {#if gameState.drawn > 0}
        <button class="link" onclick={() => act({ type: 'batalUndi' })}>↩ Batalkan undian terakhir</button>
      {/if}
    </div>
    <div class="bottom">
      <button class="btn" disabled={gameState.drawn === 0} onclick={() => (asking = true)}>Ada yang Bingo! Periksa kartu</button>
    </div>
  {/if}
</main>

{#if asking}
  <div class="scrim" role="dialog" aria-modal="true" aria-label="Periksa kartu">
    <form class="sheet card" onsubmit={submitNumber}>
      <h2 class="h2">Nomor kartu berapa?</h2>
      <p class="tiny muted">Lihat di pojok kartu, mis. "No. 07".</p>
      <!-- svelte-ignore a11y_autofocus -->
      <input bind:value={numberInput} inputmode="numeric" pattern="[0-9]*" maxlength="3" autofocus aria-label="Nomor kartu" />
      <div class="row">
        <button type="button" class="btn ghost" onclick={() => ((asking = false), (numberInput = ''))}>Batal</button>
        <button class="btn" disabled={!numberInput}>Periksa</button>
      </div>
    </form>
  </div>
{/if}
<UndoSnackbar />
{#if sheet}<ScoreSheet onclose={() => (sheet = false)} />{/if}
{#if paused}
  <PauseCurtain onresume={() => (paused = false)} onend={() => ((paused = false), act({ type: 'akhiri' }))} />
{/if}

<style>
  .draw {
    min-height: 34vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-align: center;
  }
  .em {
    font-size: 4rem;
  }
  .word {
    font: 800 2.6rem/1.1 var(--font-display);
  }
  .rolling {
    opacity: 0.5;
  }
  .roll {
    flex: 0 0 auto;
    padding: 22px;
  }
  .lbl {
    font-weight: 800;
    color: var(--ink-2);
  }
  .hist {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .link {
    border: 0;
    background: none;
    color: var(--ink-2);
    font-weight: 700;
    font-size: 0.85rem;
    padding: 4px 0;
    text-align: left;
    align-self: flex-start;
  }
  .banner {
    border-radius: 14px;
    padding: 12px 14px;
    font-weight: 800;
    text-align: center;
  }
  .banner.ok {
    background: #e7f5ec;
    color: var(--ok);
  }
  .banner.big {
    font: 800 1.6rem var(--font-display);
  }
  .banner.none {
    background: var(--surface-2);
    color: var(--ink-2);
  }
  .cardwrap {
    max-width: 380px;
    width: 100%;
    align-self: center;
    font-size: 1.05rem;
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
  }
  .scrim {
    position: fixed;
    inset: 0;
    z-index: 40;
    background: rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .sheet {
    width: 100%;
    max-width: 560px;
    border-radius: 20px 20px 0 0;
    padding: 20px 18px calc(20px + env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .sheet p {
    margin: 0;
  }
  .sheet input {
    border: 2px solid var(--line);
    border-radius: 14px;
    padding: 14px;
    font: 800 2rem var(--font-body);
    text-align: center;
    background: var(--surface);
    color: var(--ink);
  }
</style>
