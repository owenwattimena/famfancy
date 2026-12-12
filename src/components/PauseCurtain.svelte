<!-- Tirai jeda: menutup layar sepenuhnya supaya rahasia tidak terintip. -->
<script lang="ts">
  let { onresume, onskip, onend }: { onresume: () => void; onskip?: () => void; onend?: () => void } = $props();
</script>

<div class="curtain" role="dialog" aria-modal="true" aria-label="Dijeda">
  <div class="icon">⏸</div>
  <h2 class="h-display">Dijeda</h2>
  <p>Timer berhenti. Layar ditutup.</p>
  <button class="btn lg resume" onclick={onresume}>Lanjut</button>
  <div class="row links">
    {#if onskip}<button onclick={onskip}>Lewati</button>{/if}
    {#if onend}<button onclick={onend}>Akhiri game</button>{/if}
  </div>
</div>

<style>
  .curtain {
    position: fixed;
    inset: 0;
    z-index: 50;
    /* Pekat: kata rahasia di belakangnya tidak boleh terbaca. */
    background: #14100c;
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    text-align: center;
    padding: 24px;
  }
  .icon {
    font-size: 3.5rem;
  }
  p {
    margin: 0;
    opacity: 0.75;
  }
  .resume {
    flex: 0;
    padding: 16px 48px;
    margin-top: 8px;
  }
  .links button {
    border: 0;
    background: none;
    color: #fff;
    opacity: 0.75;
    padding: 10px;
    font-weight: 700;
  }
</style>
