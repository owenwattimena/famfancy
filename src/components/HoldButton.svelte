<!--
  Tombol yang harus ditahan (USER-FLOW §4.4), supaya rahasia tidak terbuka karena terpencet.
  Isian bergerak dari kiri selama ditahan; dilepas sebelum penuh = batal.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { ondone, ms = 1000, children }: { ondone: () => void; ms?: number; children: Snippet } = $props();

  let progress = $state(0);
  let raf = 0;
  let start = 0;

  function begin(e: PointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    start = performance.now();
    const step = (t: number) => {
      progress = Math.min(1, (t - start) / ms);
      if (progress >= 1) {
        stop();
        ondone();
      } else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function stop() {
    cancelAnimationFrame(raf);
    progress = 0;
  }
  function key(e: KeyboardEvent) {
    // Pengguna keyboard/pembaca layar: Enter atau Spasi langsung membuka.
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ondone();
    }
  }
</script>

<button class="hold" onpointerdown={begin} onpointerup={stop} onpointercancel={stop} onpointerleave={stop} onkeydown={key}
  oncontextmenu={(e) => e.preventDefault()}>
  <i style:width="{progress * 100}%"></i>
  <span>{@render children()}</span>
</button>

<style>
  .hold {
    position: relative;
    overflow: hidden;
    width: 100%;
    border: 0;
    border-radius: 999px;
    padding: 20px;
    font: 800 1.15rem var(--font-body);
    background: #f4efe6;
    color: #1b1b1b;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  i {
    position: absolute;
    inset: 0 auto 0 0;
    background: rgba(0, 0, 0, 0.14);
  }
  span {
    position: relative;
  }
</style>
