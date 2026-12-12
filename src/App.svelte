<script lang="ts">
  import { router } from './app/router.svelte';
  import { applySeason } from './app/season';
  import { app } from './app/store.svelte';
  import ConfirmDialog from './components/ConfirmDialog.svelte';
  import GameHost from './screens/GameHost.svelte';
  import GameStub from './screens/GameStub.svelte';
  import ContentReview from './screens/ContentReview.svelte';
  import { DEFINITIONS } from './games/definitions';
  import type { GameId } from './core/types';
  import Home from './screens/Home.svelte';
  import PickGame from './screens/PickGame.svelte';
  import Placeholder from './screens/Placeholder.svelte';
  import PrintBingo from './screens/PrintBingo.svelte';
  import Stories from './screens/Stories.svelte';
  import Results from './screens/Results.svelte';
  import SetupDevice from './screens/SetupDevice.svelte';
  import SetupMode from './screens/SetupMode.svelte';
  import SetupSeason from './screens/SetupSeason.svelte';
  import SetupTeams from './screens/SetupTeams.svelte';

  // Tema mengikuti musim sesi aktif (Natal kalau belum ada sesi).
  $effect(() => applySeason(app.session?.season ?? 'natal'));

  const r = $derived(router.route);
</script>

{#if app.readOnly}
  <div class="ro" role="alert">Sesi ini sedang terbuka di tab lain. Tab ini hanya untuk melihat.</div>
{/if}

{#if r.name === 'beranda'}
  <Home />
{:else if r.name === 'baru' && r.step === 'musim'}
  <SetupSeason />
{:else if r.name === 'baru' && r.step === 'perangkat'}
  <SetupDevice />
{:else if r.name === 'baru' && r.step === 'tim'}
  <SetupTeams />
{:else if r.name === 'baru' && r.step === 'mode'}
  <SetupMode />
{:else if r.name === 'main' && r.game}
  {#key r.game}
    {#if DEFINITIONS[r.game as GameId]}<GameHost gameId={r.game as GameId} />{:else}<GameStub gameId={r.game} />{/if}
  {/key}
{:else if r.name === 'cetak-bingo'}
  <PrintBingo />
{:else if r.name === 'cerita'}
  <Stories />
{:else if r.name === 'review'}
  <ContentReview />
{:else if r.name === 'main'}
  <PickGame />
{:else if r.name === 'hasil'}
  <Results />
{:else}
  <Placeholder route={r} />
{/if}

<ConfirmDialog />

<style>
  .ro {
    position: sticky;
    top: 0;
    z-index: 70;
    background: var(--warn);
    color: #2a1d00;
    font-weight: 800;
    font-size: 0.85rem;
    padding: 10px 14px;
    text-align: center;
  }
</style>
