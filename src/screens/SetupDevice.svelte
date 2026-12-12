<!-- H-03 Pilih mode perangkat. Mode HP dibangun di langkah 9. -->
<script lang="ts">
  import { go } from '../app/router.svelte';
  import { app, dispatch } from '../app/store.svelte';
  import TopBar from '../components/TopBar.svelte';

  const HP_READY = false; // diaktifkan di langkah 9 (realtime)
  let online = $state(navigator.onLine);
  $effect(() => {
    const on = () => (online = navigator.onLine);
    addEventListener('online', on);
    addEventListener('offline', on);
    return () => {
      removeEventListener('online', on);
      removeEventListener('offline', on);
    };
  });

  function next() {
    dispatch({ type: 'setDevice', device: 'host' });
    go({ name: 'baru', step: 'tim' });
  }
  $effect(() => {
    if (!app.session) go({ name: 'beranda' });
  });
</script>

<main class="screen">
  <TopBar title="Main dengan apa?" onback={() => go({ name: 'baru', step: 'musim' })} />
  <div class="body">
    <button class="card opt on" aria-pressed="true">
      <span class="emo">📱</span>
      <span class="h2">Satu HP</span>
      <span class="muted">Kamu yang memegang HP, yang lain menjawab dengan suara.</span>
      <span class="chip">✓ Tidak butuh internet</span>
    </button>
    <button class="card opt" disabled>
      <span class="emo">📱📱📱</span>
      <span class="h2">Semua pakai HP</span>
      <span class="muted">Pemain menjawab dari HP masing-masing lewat QR.</span>
      <span class="chip">{!HP_READY ? '🚧 Segera hadir' : online ? '📶 Butuh internet' : '📵 Butuh internet'}</span>
    </button>
  </div>
  <div class="bottom"><button class="btn" onclick={next}>Lanjut</button></div>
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
  .opt:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .emo {
    font-size: 2.1rem;
  }
</style>
