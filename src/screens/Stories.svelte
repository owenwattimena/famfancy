<!-- Cerita tersimpan (dari Beranda → 📖 Cerita). Dibaca ulang, dibagikan, atau dihapus. -->
<script lang="ts">
  import { ask } from '../app/confirm.svelte';
  import { go } from '../app/router.svelte';
  import { deleteStory, readStories, type SavedStory } from '../app/stories';
  import TopBar from '../components/TopBar.svelte';
  import ShareButtons from '../games/cerita/ShareButtons.svelte';
  import StoryCard from '../games/cerita/StoryCard.svelte';

  let stories = $state(readStories());
  let open = $state<SavedStory | null>(null);

  async function remove(s: SavedStory) {
    const ok = await ask({ title: 'Hapus cerita ini?', message: `"${s.title}" akan dihapus dari perangkat ini.`, yes: 'Hapus' });
    if (!ok) return;
    deleteStory(s.id);
    stories = readStories();
    open = null;
  }
</script>

<main class="screen">
  {#if open}
    <TopBar title="Cerita" onback={() => (open = null)} />
    <div class="body">
      <StoryCard title={open.title} at={open.at} lines={open.lines} full />
      <ShareButtons story={open} />
      <button class="del" onclick={() => remove(open!)}>Hapus cerita</button>
    </div>
  {:else}
    <TopBar title="📖 Cerita kita" onback={() => go({ name: 'beranda' })} />
    <div class="body">
      {#each stories as s (s.id)}
        <button class="pick" onclick={() => (open = s)} aria-label="Buka {s.title}">
          <StoryCard title={s.title} at={s.at} lines={s.lines} />
        </button>
      {:else}
        <div class="empty">
          <div class="icon">📖</div>
          <p class="muted">Belum ada cerita tersimpan. Mainkan <b>Cerita Bersama</b>, lalu tekan Simpan di akhir.</p>
        </div>
      {/each}
    </div>
  {/if}
</main>

<style>
  .pick {
    border: 0;
    padding: 0;
    background: none;
    text-align: left;
    font: inherit;
    border-radius: var(--r-md);
  }
  .del {
    border: 0;
    background: none;
    color: var(--bad);
    font-weight: 800;
    padding: 10px;
  }
  .empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 8px;
  }
  .empty .icon {
    font-size: 3rem;
  }
  .empty p {
    max-width: 30ch;
  }
</style>
