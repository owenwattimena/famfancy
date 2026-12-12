<!-- Tombol bagikan cerita: gambar (Web Share / unduh) dan salin teks. Dipakai di akhir game dan di daftar cerita. -->
<script lang="ts">
  import { copyStoryText, shareStoryImage, type StoryForImage } from './shareImage';

  let { story }: { story: StoryForImage } = $props();
  let busy = $state(false);
  let note = $state('');

  const NOTES = { shared: 'Terkirim 🎉', downloaded: 'Gambar diunduh.', cancelled: '', failed: 'Gagal membuat gambar. Coba salin teks.' };

  async function image() {
    busy = true;
    note = NOTES[await shareStoryImage(story)];
    busy = false;
  }
  async function text() {
    note = (await copyStoryText(story)) ? 'Teks cerita disalin.' : 'Tidak bisa menyalin di perangkat ini.';
  }
</script>

<div class="share">
  <button class="btn" disabled={busy} onclick={image}>{busy ? 'Membuat gambar…' : '📤 Bagikan gambar'}</button>
  <button class="btn ghost" onclick={text}>Salin teks</button>
</div>
<p class="tiny muted note" aria-live="polite">{note}</p>

<style>
  .share {
    display: flex;
    gap: 8px;
  }
  .share .btn:first-child {
    flex: 2;
  }
  .share .btn:last-child {
    flex: 1;
  }
  .note {
    margin: 0;
    min-height: 1.2em;
    text-align: center;
  }
</style>
