<!-- H-11 Skor game: poin game ini + total sementara. -->
<script lang="ts">
  import { app } from '../app/store.svelte';
  import { bersamaStars } from '../core/session';
  import { bersamaTarget, pointsInRun, standings } from '../core/scoring';
  import TeamChip from './TeamChip.svelte';

  let { runId, title, icon, onnext, onfinish }: {
    runId: string; title: string; icon: string; onnext: () => void; onfinish: () => void;
  } = $props();

  const s = $derived(app.session!);
  const inRun = $derived(pointsInRun(s.log, runId));
  const rows = $derived(standings(s));
  const gained = $derived(Object.values(inRun).reduce((a, b) => a + b, 0));
</script>

<div class="wrap">
  <div class="head">
    <div class="icon">{icon}</div>
    <h2 class="h-display">{title} selesai!</h2>
  </div>

  {#if s.mode === 'bersama'}
    {@const stars = bersamaStars(s)}
    {@const target = bersamaTarget(s)}
    <div class="center">
      <div class="h-display">+{gained} bintang!</div>
      <div class="prog"><i style:width="{Math.min(100, (stars / target) * 100)}%"></i></div>
      <div class="row tiny muted"><span>⭐ {stars} terkumpul</span><span class="spacer"></span><span>target {target}</span></div>
      <p class="muted">
        {stars >= target ? 'Target tercapai! Hebat, kita berhasil bersama 🎉' : `Tinggal ${target - stars} bintang lagi. Ayo bersama! 💪`}
      </p>
    </div>
  {:else}
    {#each rows as r (r.team.id)}
      <div class="lb" class:first={r.rank === 1}>
        <span class="rk">{r.rank}</span>
        <span class="nm"><TeamChip team={r.team} /></span>
        <span class="chip">{(inRun[r.team.id] ?? 0) >= 0 ? '+' : ''}{inRun[r.team.id] ?? 0}</span>
        <b class="pt">{r.points}</b>
      </div>
    {/each}
  {/if}

  <div class="spacer"></div>
  <div class="row">
    <button class="btn ghost sm" onclick={onfinish}>Hasil akhir</button>
    <button class="btn" onclick={onnext}>Game berikutnya</button>
  </div>
</div>

<style>
  .wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 18px;
  }
  .head,
  .center {
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .icon {
    font-size: 3rem;
  }
  .lb {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border-radius: 14px;
    background: var(--surface);
    border: 1px solid var(--line);
  }
  .lb.first {
    background: linear-gradient(90deg, #fff3cf, var(--surface));
    border-color: #ebcb73;
  }
  .rk {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-weight: 800;
    background: var(--surface-2);
  }
  .first .rk {
    background: var(--gold);
    color: #fff;
  }
  .nm {
    flex: 1;
    min-width: 0;
  }
  .pt {
    font-size: 1.2rem;
    min-width: 40px;
    text-align: right;
  }
  .prog {
    height: 16px;
    border-radius: 99px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .prog i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, var(--gold), #f0c75e);
  }
  p {
    margin: 0;
  }
</style>
