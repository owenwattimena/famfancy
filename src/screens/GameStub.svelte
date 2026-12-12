<!--
  SEMENTARA (langkah 2): layar game yang belum dibangun. Dipakai juga untuk mencoba komponen bersama
  (poin + Batalkan, lembar skor, timer, Jeda, Jangan diintip, Skor game). Diganti game asli di langkah 3–8.
-->
<script lang="ts">
  import { ask } from '../app/confirm.svelte';
  import { go } from '../app/router.svelte';
  import { newId } from '../app/storage';
  import { addPoints, app, dispatch } from '../app/store.svelte';
  import GameScore from '../components/GameScore.svelte';
  import PauseCurtain from '../components/PauseCurtain.svelte';
  import ScoreBar from '../components/ScoreBar.svelte';
  import ScoreSheet from '../components/ScoreSheet.svelte';
  import SecretGate from '../components/SecretGate.svelte';
  import TeamChip from '../components/TeamChip.svelte';
  import TimerView from '../components/TimerView.svelte';
  import TopBar from '../components/TopBar.svelte';
  import UndoSnackbar from '../components/UndoSnackbar.svelte';
  import { activeRun } from '../core/session';
  import { createTimer, pauseTimer, resetTimer, startTimer, type Timer } from '../core/timer';
  import { nextTeam, pickPlayer } from '../core/turns';
  import type { GameId } from '../core/types';
  import { gameMeta, GAMES } from '../games/registry';

  let { gameId }: { gameId: string } = $props();

  const meta = $derived(GAMES.find((g) => g.id === gameId));
  const s = $derived(app.session);
  const run = $derived(s ? activeRun(s) : undefined);
  const myRun = $derived(run?.gameId === gameId ? run : undefined);

  let sheet = $state(false);
  let paused = $state(false);
  let timer = $state<Timer>(createTimer(30_000));
  let turnTeamId = $state<string | null>(null);
  let counts = $state<Record<string, number>>({});
  let gate = $state<{ who: string; teamId: string } | null>(null);
  let secret = $state(false);
  let finishedRunId = $state<string | null>(null);

  $effect(() => {
    if (!app.session || app.session.phase !== 'main') go({ name: 'beranda' });
    else if (!meta) go({ name: 'main' });
  });

  function startTest() {
    if (!s || !meta) return;
    dispatch({
      type: 'startGame', runId: newId(), gameId: meta.id as GameId, settings: {}, state: {},
      maxPoints: gameMeta(meta.id).estimateMax(s.teams.length), now: Date.now(),
    });
    turnTeamId = s.teams[0]?.id ?? null;
  }

  function nextTurn() {
    if (!s) return;
    turnTeamId = nextTeam(s.teams, turnTeamId)?.id ?? null;
  }

  function openGate() {
    if (!s || !turnTeamId) return;
    const p = pickPlayer(s.players, turnTeamId, counts);
    const team = s.teams.find((t) => t.id === turnTeamId)!;
    if (p) counts = { ...counts, [p.id]: (counts[p.id] ?? 0) + 1 };
    gate = { who: p?.name ?? `seseorang dari ${team.name}`, teamId: team.id };
  }

  function togglePause() {
    paused = !paused;
    timer = paused ? pauseTimer(timer, Date.now()) : timer;
  }

  function endGame() {
    if (!myRun) return;
    // Simpan id dulu: setelah endGame, myRun (derived) langsung kosong karena game tidak lagi berjalan.
    const runId = myRun.id;
    dispatch({ type: 'endGame', runId, now: Date.now() });
    finishedRunId = runId;
    paused = false;
  }

  async function back() {
    if (!myRun) return go({ name: 'main' });
    const ok = await ask({ title: 'Keluar dari game?', message: 'Skor yang sudah didapat tetap tersimpan.', yes: 'Keluar', danger: true });
    if (ok && myRun) {
      dispatch({ type: 'endGame', runId: myRun.id, now: Date.now() });
      go({ name: 'main' });
    }
  }

  async function toResults() {
    const ok = await ask({ title: 'Selesai dan lihat hasil?', message: 'Skor dikunci dan juara diumumkan.', yes: 'Lihat hasil' });
    if (!ok) return;
    dispatch({ type: 'finish', now: Date.now() });
    go({ name: 'hasil' });
  }
</script>

{#if s && meta}
  <!-- inert: saat layar rahasia/jeda terbuka, isi di belakangnya tidak bisa diketuk atau dijangkau keyboard -->
  <main class="screen" inert={!!gate || paused}>
    {#if finishedRunId}
      <TopBar title="Skor game" />
      <GameScore runId={finishedRunId} title={meta.title} icon={meta.icon} onnext={() => go({ name: 'main' })} onfinish={toResults} />
    {:else}
      <TopBar title={meta.title} onback={back}>
        {#snippet right()}
          {#if myRun}<button class="icon-btn" onclick={togglePause} aria-label="Jeda">⏸</button>{/if}
        {/snippet}
      </TopBar>
      <ScoreBar onopen={() => (sheet = true)} {turnTeamId} />

      <div class="body">
        <div class="card soon">
          <div class="big">{meta.icon}</div>
          <h1 class="h2">{meta.title} sedang dibangun</h1>
          <p class="muted">Game ini hadir di langkah implementasi {meta.buildStep}.</p>
        </div>

        <h2 class="tiny muted section">🧪 Uji komponen (sementara)</h2>
        {#if !myRun}
          <button class="btn accent" onclick={startTest}>Mulai ronde uji</button>
        {:else}
          {@const turnTeam = s.teams.find((t) => t.id === turnTeamId)}
          <div class="card col">
            <div class="row">
              <span class="tiny muted">Giliran</span>
              {#if turnTeam}<TeamChip team={turnTeam} solid />{/if}
              <span class="spacer"></span>
              <button class="btn sm ghost" onclick={nextTurn}>Tim berikutnya →</button>
            </div>
            <div class="pts">
              {#each s.teams as t (t.id)}
                <button class="btn sm ghost" onclick={() => addPoints(t.id, 10, 'uji', myRun.id)}>
                  <TeamChip team={t} /> +10
                </button>
              {/each}
            </div>
          </div>

          <div class="card col">
            <TimerView {timer} onup={() => navigator.vibrate?.(300)} />
            <div class="row">
              <button class="btn sm accent" onclick={() => (timer = startTimer(timer, Date.now()))}>Mulai</button>
              <button class="btn sm ghost" onclick={() => (timer = pauseTimer(timer, Date.now()))}>Jeda timer</button>
              <button class="btn sm ghost" onclick={() => (timer = resetTimer(timer))}>Ulang</button>
            </div>
          </div>

          <button class="btn ghost" onclick={openGate}>🙈 Coba layar "Jangan diintip"</button>
          {#if secret}
            <div class="card secret-card">
              <div class="tiny muted">Kata rahasia</div>
              <div class="h-display">⭐ Bintang</div>
              <button class="btn sm ghost" onclick={() => (secret = false)}>Tutup</button>
            </div>
          {/if}
        {/if}
      </div>

      <div class="bottom">
        {#if myRun}<button class="btn" onclick={endGame}>Selesai game</button>{/if}
      </div>
    {/if}
  </main>

  <UndoSnackbar />
  {#if sheet}<ScoreSheet onclose={() => (sheet = false)} />{/if}
  {#if gate}
    <SecretGate who={gate.who} team={s.teams.find((t) => t.id === gate!.teamId)}
      onready={() => ((gate = null), (secret = true))} />
  {/if}
  {#if paused}
    <PauseCurtain onresume={togglePause} onend={() => ((paused = false), endGame())} />
  {/if}
{/if}

<style>
  .soon {
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: center;
  }
  .soon p {
    margin: 0;
  }
  .big {
    font-size: 3rem;
  }
  .section {
    margin: 8px 0 0;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .pts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .secret-card {
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: center;
  }
</style>
