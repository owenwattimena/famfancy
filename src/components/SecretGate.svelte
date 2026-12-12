<!-- Layar "Jangan diintip" (H-12): muncul sebelum rahasia tampil. -->
<script lang="ts">
  import HoldButton from './HoldButton.svelte';
  import TeamChip from './TeamChip.svelte';
  import type { Team } from '../core/types';

  let {
    who,
    team,
    message = 'Yang lain jangan ngintip ya!',
    ready = 'Tahan: Saya siap',
    onready,
  }: { who: string; team?: Team; message?: string; ready?: string; onready: () => void } = $props();
</script>

<div class="secret">
  <div class="center">
    <div class="icon">🙈</div>
    <div class="tiny label">Oper HP ke</div>
    <h2 class="h-display who">{who}</h2>
    {#if team}<TeamChip {team} solid />{/if}
    <p>{message}</p>
  </div>
  <div class="foot">
    <HoldButton ondone={onready}>{ready}</HoldButton>
    <span class="tiny">tahan 1 detik</span>
  </div>
</div>

<style>
  .secret {
    position: fixed;
    inset: 0;
    z-index: 45;
    background: var(--secret);
    color: #f4efe6;
    display: flex;
    flex-direction: column;
  }
  .center {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    text-align: center;
    padding: 24px;
  }
  .icon {
    font-size: 4rem;
  }
  .label {
    letter-spacing: 1px;
    text-transform: uppercase;
    opacity: 0.7;
  }
  .who {
    font-size: 2.6rem;
    color: #fff;
  }
  p {
    margin: 10px 0 0;
    opacity: 0.75;
  }
  .foot {
    padding: 16px 24px calc(24px + env(safe-area-inset-bottom));
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
  }
  .foot .tiny {
    opacity: 0.6;
  }
</style>
