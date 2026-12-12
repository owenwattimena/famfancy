<!-- Snackbar "+10 Betlehem · Batalkan" selama 5 detik setelah setiap poin. -->
<script lang="ts">
  import { app, undoLastScore } from '../app/store.svelte';

  import type { ScoreEvent } from '../core/types';

  /**
   * onundo: game yang perlu ikut mundur (mis. Kuis kembali ke layar soal) menangani sendiri.
   * Menerima catatan poin yang tertulis di snackbar, supaya yang dibatalkan selalu poin itu.
   */
  let { onundo }: { onundo?: (event: ScoreEvent) => void } = $props();

  const team = $derived(app.lastScore ? app.session?.teams.find((t) => t.id === app.lastScore!.teamId) : undefined);
</script>

{#if app.lastScore && team}
  <div class="snack" role="status">
    <span>{app.lastScore.points > 0 ? '+' : ''}{app.lastScore.points} {team.name}</span>
    <button onclick={() => (onundo && app.lastScore ? onundo(app.lastScore) : undoLastScore())}>Batalkan</button>
  </div>
{/if}

<style>
  .snack {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: calc(92px + env(safe-area-inset-bottom));
    width: min(calc(100% - 24px), 536px);
    z-index: 30;
    background: #211d1a;
    color: #fff;
    border-radius: 14px;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 700;
    box-shadow: 0 10px 24px -10px rgba(0, 0, 0, 0.6);
    animation: up 0.2s ease-out;
  }
  button {
    margin-left: auto;
    border: 0;
    background: none;
    color: #ffd27a;
    font-weight: 800;
    padding: 4px 6px;
  }
  @keyframes up {
    from {
      transform: translate(-50%, 20px);
      opacity: 0;
    }
  }
</style>
