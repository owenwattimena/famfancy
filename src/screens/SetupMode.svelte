<!-- H-05 Pilih mode main -->
<script lang="ts">
  import { go } from '../app/router.svelte';
  import { app, dispatch } from '../app/store.svelte';
  import TopBar from '../components/TopBar.svelte';
  import type { PlayMode } from '../core/types';

  let mode = $state<PlayMode>(app.session?.mode ?? 'tim');

  $effect(() => {
    if (!app.session) go({ name: 'beranda' });
  });

  function next() {
    dispatch({ type: 'setMode', mode });
    dispatch({ type: 'beginPlay' });
    go({ name: 'main' });
  }
</script>

<main class="screen">
  <TopBar title="Cara bermain" onback={() => go({ name: 'baru', step: 'tim' })} />
  <div class="body">
    <button class="card opt" class:on={mode === 'tim'} aria-pressed={mode === 'tim'} onclick={() => (mode = 'tim')}>
      <span class="emo">🏆</span>
      <span class="h2">Tim</span>
      <span class="muted">Tim bersaing mengumpulkan poin. Ada juara, dan semua tim mendapat sebutan hangat.</span>
    </button>
    <button class="card opt" class:on={mode === 'bersama'} aria-pressed={mode === 'bersama'} onclick={() => (mode = 'bersama')}>
      <span class="emo">⭐</span>
      <span class="h2">Bersama</span>
      <span class="muted">Semua mengumpulkan bintang untuk satu target bersama. Cocok untuk anak-anak.</span>
    </button>
  </div>
  <div class="bottom"><button class="btn" onclick={next}>Mulai</button></div>
</main>

<style>
  .opt {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 20px;
    text-align: left;
  }
  .opt.on {
    border: 2px solid var(--primary);
  }
  .emo {
    font-size: 2.1rem;
  }
</style>
