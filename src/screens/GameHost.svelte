<!--
  Menjalankan satu game dari registry (ARSITEKTUR §5): Cara main + pengaturan → layar game → Skor game.
  Layar ini tidak tahu isi game; semua lewat GameDefinition.
-->
<script lang="ts">
  import { ask } from '../app/confirm.svelte';
  import { markSeen, readSeen } from '../app/history';
  import { go } from '../app/router.svelte';
  import { newId } from '../app/storage';
  import { app, dispatch } from '../app/store.svelte';
  import GameScore from '../components/GameScore.svelte';
  import HowToPlay from '../components/HowToPlay.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { newSeed } from '../core/random';
  import { activeRun } from '../core/session';
  import type { GameId } from '../core/types';
  import { DEFINITIONS } from '../games/definitions';
  import { gameMeta } from '../games/registry';

  let { gameId }: { gameId: GameId } = $props();

  const def = $derived(DEFINITIONS[gameId]!);
  const meta = $derived(gameMeta(gameId));
  const s = $derived(app.session);
  const run = $derived(s ? activeRun(s) : undefined);
  const myRun = $derived(run?.gameId === gameId ? run : undefined);

  // svelte-ignore state_referenced_locally
  let settings = $state(structuredClone(DEFINITIONS[gameId]!.defaultSettings));
  let error = $state('');
  let finishedRunId = $state<string | null>(null);

  $effect(() => {
    if (!app.session || app.session.phase !== 'main') go({ name: finishedRunId ? 'hasil' : 'beranda' });
  });

  function start() {
    if (!s) return;
    const r = def.init($state.snapshot(settings), {
      season: s.season, teams: s.teams, players: s.players, seen: readSeen(s.season), seed: newSeed(),
    });
    if (!r.ok) {
      error = r.error;
      return;
    }
    error = '';
    dispatch({
      type: 'startGame', runId: newId(), gameId, settings: $state.snapshot(settings), state: r.state,
      maxPoints: def.maxPoints(settings, s.teams.length), now: Date.now(),
    });
  }

  function end() {
    if (!myRun) return;
    const runId = myRun.id;
    dispatch({ type: 'endGame', runId, now: Date.now() });
    // Game tanpa skor (Cerita Bersama) langsung kembali ke Pilih game.
    if (meta.scored) finishedRunId = runId;
    else go({ name: 'main' });
  }

  async function toResults() {
    const ok = await ask({ title: 'Selesai dan lihat hasil?', message: 'Skor dikunci dan juara diumumkan.', yes: 'Lihat hasil' });
    if (!ok) return;
    dispatch({ type: 'finish', now: Date.now() });
    go({ name: 'hasil' });
  }
</script>

{#if s}
  {#if finishedRunId}
    <main class="screen">
      <TopBar title="Skor game" />
      <GameScore runId={finishedRunId} title={meta.title} icon={meta.icon} onnext={() => go({ name: 'main' })} onfinish={toResults} />
    </main>
  {:else if myRun}
    {#key myRun.id}
      <def.HostScreen
        run={myRun}
        gameState={myRun.state}
        season={s.season}
        mode={s.mode}
        teams={s.teams}
        players={s.players}
        onstate={(st: unknown) => dispatch({ type: 'updateGame', runId: myRun.id, state: st })}
        onused={(ids: string[]) => markSeen(s.season, ids)}
        onend={end}
      />
    {/key}
  {:else}
    <main class="screen">
      <TopBar title={meta.title} onback={() => go({ name: 'main' })} />
      <HowToPlay icon={meta.icon} title={meta.title} points={def.howTo} summary={def.summary(settings)} {error} onstart={start}>
        {#snippet config()}
          {#if def.SettingsForm}
            <def.SettingsForm {settings} season={s.season} onchange={(v: unknown) => ((settings = v), (error = ''))} />
          {/if}
        {/snippet}
      </HowToPlay>
    </main>
  {/if}
{/if}
