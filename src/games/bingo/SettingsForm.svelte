<script lang="ts">
  import { bingoListFor } from '../../content/load';
  import type { SettingsProps } from '../types';
  import { normalizeCode } from './card';
  import { currentCode } from './current';
  import type { BingoSettings } from './logic';

  let { settings, season, onchange }: SettingsProps<BingoSettings> = $props();
  const set = (patch: Partial<BingoSettings>) => onchange({ ...settings, ...patch });
  const now = $derived(currentCode(season));
  const typed = $derived(settings.code ? normalizeCode(settings.code) : '');
  const known = $derived(!typed || !!bingoListFor(typed));
  const PATTERNS = [['garis', 'Satu garis'], ['sudut', 'Empat sudut'], ['penuh', 'Kartu penuh']] as const;
</script>

<div class="settings-form">
  <fieldset>
    <legend>Pola menang</legend>
    {#each PATTERNS as [v, t]}
      <button class="opt" aria-pressed={settings.pattern === v} onclick={() => set({ pattern: v })}>{t}</button>
    {/each}
  </fieldset>
  <p class="tiny muted">Satu garis = satu baris, kolom, atau diagonal. Kotak ⭐ di tengah gratis.</p>
  <label class="code">
    <span class="tiny lbl">Kode cetak (tertulis di bawah kartu)</span>
    <input value={settings.code} placeholder={now} maxlength="9" autocapitalize="characters" spellcheck="false"
      oninput={(e) => set({ code: e.currentTarget.value })} />
  </label>
  <p class="tiny" class:muted={known} class:bad={!known}>
    {known ? `Kosongkan kalau kartu dicetak dengan kode ${now}.` : 'Kode ini tidak dikenal. Periksa lagi tulisan di kartu.'}
  </p>
  <p class="tiny muted">Belum punya kartu? Cetak dulu dari Beranda → 🖨️ Cetak Bingo.</p>
</div>

<style>
  .code {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .lbl {
    font-weight: 800;
    color: var(--ink-2);
  }
  input {
    border: 2px solid var(--line);
    border-radius: 12px;
    padding: 10px 12px;
    font: 800 1.1rem var(--font-body);
    letter-spacing: 2px;
    text-transform: uppercase;
    background: var(--surface);
    color: var(--ink);
  }
  .bad {
    color: var(--bad);
    font-weight: 800;
  }
</style>
