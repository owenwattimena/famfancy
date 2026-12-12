<!-- Pita skor di atas layar. Ketuk untuk membuka lembar skor. -->
<script lang="ts">
  import { app } from '../app/store.svelte';
  import { bersamaStars } from '../core/session';
  import { bersamaTarget, standings } from '../core/scoring';
  import { teamColor, teamSymbol } from '../core/teams';

  let { onopen, turnTeamId = null }: { onopen: () => void; turnTeamId?: string | null } = $props();

  const s = $derived(app.session!);
  const rows = $derived(standings(s));
  const byOrder = $derived([...rows].sort((a, b) => a.team.colorIndex - b.team.colorIndex));
</script>

<button class="bar" onclick={onopen} aria-label="Buka lembar skor">
  {#if s.mode === 'bersama'}
    {@const stars = bersamaStars(s)}
    {@const target = bersamaTarget(s)}
    <span class="star">⭐ {stars}</span>
    <span class="prog"><i style:width="{Math.min(100, (stars / target) * 100)}%"></i></span>
    <span class="tiny muted">{target}</span>
  {:else}
    {#each byOrder as r (r.team.id)}
      <span class="sc" class:turn={r.team.id === turnTeamId} style:--c={teamColor(r.team.colorIndex)}>
        <span aria-hidden="true">{teamSymbol(r.team.colorIndex)}</span>
        <span class="n">{r.team.name}</span>
        <b>{r.points}</b>
      </span>
    {/each}
  {/if}
</button>

<style>
  .bar {
    display: flex;
    gap: 6px;
    align-items: center;
    width: 100%;
    border: 0;
    background: none;
    padding: 0 14px 8px;
    text-align: left;
  }
  .sc {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 4px;
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 6px 8px;
    color: var(--c);
    font-size: 0.8rem;
    font-weight: 800;
  }
  .sc.turn {
    outline: 2px solid var(--c);
  }
  .n {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--ink-2);
    font-weight: 700;
  }
  .star {
    font-weight: 900;
  }
  .prog {
    flex: 1;
    height: 12px;
    border-radius: 99px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .prog i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, var(--gold), #f0c75e);
    transition: width 0.4s;
  }
</style>
