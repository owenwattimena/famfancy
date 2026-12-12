<!-- Tampilan timer. Detik dihitung dari jam tiap frame; logikanya ada di core/timer.ts. -->
<script lang="ts">
  import { displaySeconds, remainingMs, type Timer } from '../core/timer';

  let { timer, big = false, onup }: { timer: Timer; big?: boolean; onup?: () => void } = $props();

  let now = $state(Date.now());
  let fired = false;

  $effect(() => {
    let raf = requestAnimationFrame(function tick() {
      now = Date.now();
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  });

  const secs = $derived(displaySeconds(timer, now));
  const frac = $derived(timer.durationMs ? remainingMs(timer, now) / timer.durationMs : 0);
  const low = $derived(secs <= 5);

  $effect(() => {
    // Beri tahu sekali saat waktu habis.
    if (secs === 0 && timer.endsAt !== null && !fired) {
      fired = true;
      onup?.();
    }
    if (secs > 0) fired = false;
  });

  const label = $derived(big ? `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` : String(secs));
</script>

<div class="timer" class:big class:low role="timer" aria-label="Sisa waktu {secs} detik">
  {#if big}<div class="num">{label}</div>{/if}
  <div class="row">
    {#if !big}<span aria-hidden="true">⏱</span>{/if}
    <div class="track"><i style:width="{frac * 100}%"></i></div>
    {#if !big}<b>{label}</b>{/if}
  </div>
</div>

<style>
  .timer {
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
  .track {
    flex: 1;
    height: 8px;
    border-radius: 99px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .big .track {
    height: 12px;
  }
  i {
    display: block;
    height: 100%;
    background: var(--accent);
    border-radius: 99px;
  }
  .low i {
    background: var(--bad);
  }
  .num {
    font: 800 5.2rem/1 var(--font-body);
    text-align: center;
    letter-spacing: -2px;
    margin-bottom: 10px;
  }
  .low .num {
    color: var(--bad);
  }
</style>
