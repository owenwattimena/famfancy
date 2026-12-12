<script lang="ts">
  import type { Route } from '../app/route';
  import { go } from '../app/router.svelte';

  let { route }: { route: Route } = $props();
</script>

<main class="screen">
  <div class="ornament"></div>
  <div class="topbar">
    <button class="icon-btn" onclick={() => history.back()} aria-label="Kembali">←</button>
    <span class="title">{route.name}</span>
  </div>
  <div class="body center">
    <div style="font-size:3rem">🚧</div>
    <h1 class="h2">Sedang dibangun</h1>
    <p class="muted">Layar ini dibuat di langkah implementasi berikutnya.</p>
  </div>
  <div class="bottom">
    <button class="btn ghost" onclick={() => go({ name: 'beranda' })}>Ke Beranda</button>
  </div>
</main>

<style>
  .center {
    align-items: center;
    justify-content: center;
    text-align: center;
  }
</style>
