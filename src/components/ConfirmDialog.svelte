<script lang="ts">
  import { answer, confirmState } from '../app/confirm.svelte';
</script>

{#if confirmState.req}
  {@const r = confirmState.req}
  <div class="bg" role="presentation" onclick={() => answer(false)}></div>
  <div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
    <h2 class="h2" id="dlg-title">{r.title}</h2>
    {#if r.message}<p class="muted">{r.message}</p>{/if}
    <div class="row">
      <button class="btn ghost" onclick={() => answer(false)}>{r.no ?? 'Batal'}</button>
      <button class="btn" class:accent={!r.danger} onclick={() => answer(true)}>{r.yes}</button>
    </div>
  </div>
{/if}

<style>
  .bg {
    position: fixed;
    inset: 0;
    z-index: 60;
    background: rgba(0, 0, 0, 0.45);
  }
  .dlg {
    position: fixed;
    z-index: 61;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: min(calc(100% - 32px), 420px);
    background: var(--bg);
    border-radius: 20px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.5);
  }
  p {
    margin: 0;
    line-height: 1.45;
  }
</style>
