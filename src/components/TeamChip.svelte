<script lang="ts">
  import { teamColor, teamSymbol } from '../core/teams';
  import type { Team } from '../core/types';

  let { team, solid = false }: { team: Team; solid?: boolean } = $props();
</script>

<span class="chip-team" class:solid style:--c={teamColor(team.colorIndex)}>
  <span aria-hidden="true">{teamSymbol(team.colorIndex)}</span>{team.name}
</span>

<style>
  .chip-team {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 800;
    color: var(--c);
    min-width: 0;
  }
  .solid {
    background: var(--c);
    color: #fff;
    padding: 5px 12px;
    border-radius: 999px;
  }
</style>
