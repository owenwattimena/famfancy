<!--
  G7 Cerita Bersama, mode Satu HP: H-80 pembuka & urutan, H-81 giliran menulis, H-82 pembacaan, H-83 simpan & bagikan.
  Tanpa skor.
-->
<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { saveStory } from '../../app/stories';
  import PauseCurtain from '../../components/PauseCurtain.svelte';
  import TimerView from '../../components/TimerView.svelte';
  import TopBar from '../../components/TopBar.svelte';
  import { seasonInfo } from '../../content/seasons';
  import { newSeed } from '../../core/random';
  import type { HostProps } from '../types';
  import { currentWriter, MAX_KALIMAT, reduce, totalTurns, visibleLines, type CeritaAction, type CeritaState } from './logic';
  import ShareButtons from './ShareButtons.svelte';
  import StoryCard from './StoryCard.svelte';

  let { run, gameState, season, onstate, onused, onend }: HostProps<CeritaState> = $props();

  let paused = $state(false);
  let draft = $state('');
  /** Layar "Oper HP ke …" sebelum penulis mengetik sendiri. */
  let handoff = $state(false);
  let timeUp = $state(false);
  let box = $state<HTMLTextAreaElement>();

  const writer = $derived(currentWriter(gameState));
  const shown = $derived(visibleLines(gameState));
  const defaultTitle = $derived(`Cerita ${seasonInfo(season).name} Kita`);
  const story = $derived({ title: gameState.title || defaultTitle, season, at: run.startedAt, lines: gameState.lines });

  function act(a: CeritaAction) {
    const o = reduce(gameState, a);
    if (o.state === gameState) return;
    onstate(o.state);
    if (o.used?.length) onused(o.used);
    if (o.state.phase === 'selesai') onend();
  }

  async function submit() {
    if (!draft.trim()) return;
    act({ type: 'tulis', text: draft, now: Date.now() });
    draft = '';
    timeUp = false;
    await tick();
    box?.focus();
  }

  function skip() {
    act({ type: 'lewati', now: Date.now() });
    draft = '';
    timeUp = false;
  }

  function save() {
    act({ type: 'tersimpan', id: saveStory({ id: gameState.savedId, title: story.title, season, at: story.at, lines: story.lines }) });
  }

  onMount(() => {
    if (gameState.phase === 'menulis' && gameState.timerSec) {
      paused = true;
      act({ type: 'timerJeda', now: Date.now() });
    }
  });

  function togglePause() {
    paused = !paused;
    act(paused ? { type: 'timerJeda', now: Date.now() } : { type: 'timerMulai', now: Date.now() });
  }

  function onkey(e: KeyboardEvent) {
    if (gameState.phase !== 'baca' || paused) return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') act({ type: 'bacaLanjut' });
    if (e.key === 'ArrowLeft') act({ type: 'bacaMundur' });
  }
</script>

<svelte:window onkeydown={onkey} />

<main class="screen" class:hero-screen={gameState.phase === 'baca'} inert={paused || handoff}>
  {#if gameState.phase === 'atur'}
    <TopBar title="Mulai cerita" />
    <div class="body">
      <div class="tiny label">Kalimat pembuka</div>
      <div class="story-line chosen">“{gameState.openers[gameState.opener].text}”</div>
      {#if gameState.openers.length > 1}
        <button class="link" onclick={() => act({ type: 'gantiPembuka' })}>🔀 Pembuka lain</button>
      {/if}
      <div class="row">
        <div class="tiny label">Urutan penulis</div>
        <span class="spacer"></span>
        <button class="link" onclick={() => act({ type: 'acak', seed: newSeed() })}>🔀 Acak lagi</button>
      </div>
      <ol class="writers">
        {#each gameState.writers as w, i (w.id)}
          <li class="card row">
            <span class="n">{i + 1}.</span><span class="nm">{w.name}</span>
            <button class="icon-btn sm" disabled={i === 0} onclick={() => act({ type: 'pindah', from: i, to: i - 1 })} aria-label="Naikkan {w.name}">↑</button>
            <button class="icon-btn sm" disabled={i === gameState.writers.length - 1} onclick={() => act({ type: 'pindah', from: i, to: i + 1 })}
              aria-label="Turunkan {w.name}">↓</button>
          </li>
        {/each}
      </ol>
      {#if gameState.rounds > 1}<p class="tiny muted">Urutan ini diulang {gameState.rounds} putaran.</p>{/if}
    </div>
    <div class="bottom"><button class="btn" onclick={() => act({ type: 'mulai', now: Date.now() })}>Mulai</button></div>

  {:else if gameState.phase === 'menulis'}
    <TopBar title="Giliran {gameState.turn + 1}/{totalTurns(gameState)}">
      {#snippet right()}<button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>{/snippet}
    </TopBar>
    <div class="body">
      <h1 class="h-display">Giliran {writer.name}</h1>
      {#if gameState.timerSec}
        <TimerView timer={gameState.timer} onup={() => ((timeUp = true), navigator.vibrate?.(200))} />
        {#if timeUp}<p class="tiny warn">Waktu habis! Selesaikan kalimatnya, atau lewati giliran.</p>{/if}
      {/if}
      <div class="tiny muted">{gameState.visible === 'semua' ? 'Cerita sejauh ini:' : 'Kalimat sebelumnya:'}</div>
      <div class="shown">
        {#each shown as l, i (i)}<div class="story-line">{l.text}</div>{/each}
      </div>
      <textarea bind:this={box} bind:value={draft} maxlength={MAX_KALIMAT} rows="3" placeholder="Lanjutkan ceritanya dengan satu kalimat…"
        aria-label="Kalimat {writer.name}" onkeydown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), submit())}></textarea>
      <div class="row tiny">
        <button class="chip act" onclick={() => (handoff = true)}>📱 Oper HP</button>
        <span class="muted">atau host yang mengetik</span>
        <span class="spacer"></span>
        <span class="muted">{draft.length}/{MAX_KALIMAT}</span>
      </div>
      {#if gameState.turn > 0}
        <button class="link" onclick={() => act({ type: 'hapusTerakhir', now: Date.now() })}>↩ Kembali ke giliran sebelumnya</button>
      {/if}
    </div>
    <div class="bottom">
      <button class="btn ghost sm" onclick={skip}>Lewati</button>
      <button class="btn" disabled={!draft.trim()} onclick={submit}>Selesai →</button>
    </div>

  {:else if gameState.phase === 'baca'}
    {@const l = gameState.lines[gameState.readIndex]}
    <div class="topbar read-top">
      <span class="t">📖 Cerita kita</span><span class="spacer"></span>
      <span class="tiny">{gameState.readIndex + 1} / {gameState.lines.length}</span>
    </div>
    <button class="reader" onclick={() => act({ type: 'bacaLanjut' })} aria-label="Kalimat berikutnya">
      {#if gameState.readIndex > 0}<span class="before">…{gameState.lines[gameState.readIndex - 1].text}</span>{/if}
      <span class="now">“{l.text}”</span>
      <span class="who">{l.author ? `— ${l.author}` : 'Kalimat pembuka'}</span>
    </button>
    <div class="bottom read-foot">
      {#if gameState.readIndex > 0}<button class="link light" onclick={() => act({ type: 'bacaMundur' })}>← Sebelumnya</button>{/if}
      <span class="spacer"></span>
      <span class="tiny">ketuk untuk kalimat berikutnya</span>
    </div>

  {:else if gameState.phase === 'bagikan'}
    <TopBar title="Cerita selesai 🎉" />
    <div class="body">
      <StoryCard title={story.title} at={story.at} lines={story.lines} />
      <label class="card row title">
        <span aria-hidden="true">✏️</span>
        <input value={gameState.title} placeholder={defaultTitle} maxlength="60" aria-label="Judul cerita"
          oninput={(e) => act({ type: 'judul', title: e.currentTarget.value })} />
      </label>
      <ShareButtons {story} />
    </div>
    <div class="bottom">
      <button class="btn ghost" onclick={save} disabled={!!gameState.savedId}>{gameState.savedId ? '✓ Tersimpan' : '💾 Simpan'}</button>
      <button class="btn" onclick={() => act({ type: 'tutup' })}>Selesai</button>
    </div>
  {/if}
</main>

{#if handoff}
  <div class="pass" role="dialog" aria-modal="true" aria-label="Oper HP">
    <div class="big">✍️</div>
    <div class="tiny up">Oper HP ke</div>
    <h2 class="h-display name">{writer.name}</h2>
    <p>Tulis satu kalimat untuk melanjutkan cerita, lalu tekan Selesai.</p>
    <button class="btn lg" onclick={async () => ((handoff = false), await tick(), box?.focus())}>Saya {writer.name}, mulai menulis</button>
  </div>
{/if}
{#if paused}
  <PauseCurtain onresume={togglePause} onskip={gameState.phase === 'menulis' ? () => ((paused = false), skip()) : undefined}
    onend={() => ((paused = false), act({ type: 'akhiri' }))} />
{/if}

<style>
  .label {
    font-weight: 800;
    color: var(--ink-2);
  }
  .story-line {
    background: var(--surface-2);
    border-radius: 14px;
    padding: 14px;
    font: 600 1.05rem/1.5 var(--font-display);
  }
  .chosen {
    border: 2px solid var(--primary);
    background: var(--surface);
  }
  .link {
    border: 0;
    background: none;
    color: var(--primary);
    font-weight: 800;
    font-size: 0.85rem;
    padding: 4px 0;
    text-align: left;
    align-self: flex-start;
  }
  .writers {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .writers li {
    padding: 6px 8px 6px 12px;
  }
  .n {
    color: var(--ink-2);
    width: 1.6em;
  }
  .nm {
    flex: 1;
    font-weight: 700;
  }
  .icon-btn.sm {
    width: 36px;
    height: 36px;
  }
  .shown {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 30vh;
    overflow: auto;
  }
  textarea {
    width: 100%;
    border: 2px solid var(--line);
    border-radius: 14px;
    padding: 12px 14px;
    font: 600 1.1rem/1.45 var(--font-body);
    background: var(--surface);
    color: var(--ink);
    resize: vertical;
  }
  textarea:focus {
    outline: none;
    border-color: var(--primary);
  }
  .act {
    border: 0;
    background: var(--primary);
    color: #fff;
    font-weight: 800;
  }
  .warn {
    color: var(--bad);
    font-weight: 800;
    margin: 0;
  }
  .hero-screen {
    background: var(--hero);
    color: var(--hero-ink);
  }
  .read-top .t {
    font-weight: 800;
  }
  .reader {
    flex: 1;
    border: 0;
    background: none;
    color: inherit;
    text-align: left;
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 16px;
    font: inherit;
  }
  .before {
    opacity: 0.45;
    font: 600 1rem/1.45 var(--font-display);
  }
  .now {
    font: 700 1.6rem/1.4 var(--font-display);
  }
  .who {
    font-weight: 800;
    font-size: 0.85rem;
    opacity: 0.85;
  }
  .read-foot {
    background: transparent;
    border: 0;
    box-shadow: none;
    align-items: center;
    opacity: 0.85;
  }
  .light {
    color: inherit;
  }
  .title input {
    flex: 1;
    border: 0;
    background: none;
    font: 700 1rem var(--font-body);
    color: var(--ink);
    outline: none;
  }
  .pass {
    position: fixed;
    inset: 0;
    z-index: 45;
    background: var(--secret);
    color: #f4efe6;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 24px;
    text-align: center;
  }
  .pass .big {
    font-size: 3.5rem;
  }
  .pass .up {
    letter-spacing: 1px;
    text-transform: uppercase;
    opacity: 0.7;
  }
  .pass .name {
    color: #fff;
    font-size: 2.4rem;
  }
  .pass p {
    opacity: 0.75;
    max-width: 28ch;
  }
  .pass .btn {
    flex: 0 0 auto;
    margin-top: 12px;
    padding: 16px 28px;
  }
</style>
