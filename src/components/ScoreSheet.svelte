<!-- Lembar skor (sheet bawah): koreksi manual +/− per tim dan batalkan poin terakhir. -->
<script lang="ts">
  import { app, dispatch } from '../app/store.svelte';
  import { newId } from '../app/storage';
  import { standings } from '../core/scoring';
  import TeamChip from './TeamChip.svelte';

  let { onclose }: { onclose: () => void } = $props();

  const s = $derived(app.session!);
  const rows = $derived([...standings(s)].sort((a, b) => a.team.colorIndex - b.team.colorIndex));
  const last = $derived(s.log.at(-1));
  const lastTeam = $derived(last ? s.teams.find((t) => t.id === last.teamId) : undefined);

  const adjust = (teamId: string, points: number) =>
    dispatch({ type: 'adjust', id: newId(), teamId, points, now: Date.now() });
</script>

<div class="bg" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-label="Lembar skor">
  <div class="grab"></div>
  <div class="row">
    <h2 class="h2">Skor</h2>
    <span class="spacer"></span>
    <span class="tiny muted">ketuk ± untuk koreksi</span>
  </div>

  {#each rows as r (r.team.id)}
    <div class="line">
      <span class="name"><TeamChip team={r.team} /></span>
      <button class="step" onclick={() => adjust(r.team.id, -5)} aria-label="Kurangi 5 poin {r.team.name}">−5</button>
      <b class="pt">{r.points}</b>
      <button class="step" onclick={() => adjust(r.team.id, 5)} aria-label="Tambah 5 poin {r.team.name}">+5</button>
    </div>
  {/each}

  {#if last && lastTeam}
    <div class="row tiny muted last">
      <span>Terakhir: {last.points > 0 ? '+' : ''}{last.points} {lastTeam.name}</span>
      <span class="spacer"></span>
      <button class="btn sm ghost" onclick={() => dispatch({ type: 'undoScore', id: last.id })}>↩ Batalkan</button>
    </div>
  {/if}

  <button class="btn" onclick={onclose}>Tutup</button>
</div>

<style>
  .bg {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);
    z-index: 40;
  }
  .sheet {
    position: fixed;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
    width: min(100%, 560px);
    z-index: 41;
    background: var(--bg);
    border-radius: 24px 24px 0 0;
    padding: 10px 18px calc(18px + env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-height: 85dvh;
    overflow: auto;
  }
  .grab {
    width: 44px;
    height: 5px;
    border-radius: 9px;
    background: var(--line);
    margin: 0 auto 4px;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 14px;
    background: var(--surface);
    border: 1px solid var(--line);
  }
  .name {
    flex: 1;
    min-width: 0;
  }
  .step {
    width: 44px;
    height: 40px;
    border: 0;
    border-radius: 10px;
    background: var(--surface-2);
    font-weight: 800;
  }
  .pt {
    min-width: 44px;
    text-align: center;
    font-size: 1.2rem;
    font-variant-numeric: tabular-nums;
  }
  .last {
    padding: 0 4px;
  }
</style>
