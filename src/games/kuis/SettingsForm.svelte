<script lang="ts">
  import { kuisItems } from '../../content/load';
  import type { Label } from '../../content/schema';
  import type { SettingsProps } from '../types';
  import { filterItems, type KuisSettings } from './logic';

  let { settings, season, onchange }: SettingsProps<KuisSettings> = $props();

  const LEVELS = [['campur', 'Campur'], ['anak', 'Anak'], ['mudah', 'Mudah'], ['sedang', 'Sedang'], ['sulit', 'Sulit']] as const;
  const LABELS: [Label, string][] = [['alkitab', 'Alkitab'], ['tradisi', 'Tradisi'], ['umum', 'Umum']];
  const available = $derived(filterItems(kuisItems(season), settings).length);

  const set = (patch: Partial<KuisSettings>) => onchange({ ...settings, ...patch });
  function toggleLabel(l: Label) {
    const has = settings.labels.includes(l);
    if (has && settings.labels.length === 1) return; // minimal satu kategori
    set({ labels: has ? settings.labels.filter((x) => x !== l) : [...settings.labels, l] });
  }
</script>

<div class="settings-form">
  <fieldset>
    <legend>Jumlah soal</legend>
    {#each [10, 15, 20] as n}
      <button class="opt" aria-pressed={settings.count === n} onclick={() => set({ count: n })}>{n}</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Level</legend>
    {#each LEVELS as [v, t]}
      <button class="opt" aria-pressed={settings.level === v} onclick={() => set({ level: v })}>{t}</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Kategori</legend>
    {#each LABELS as [v, t]}
      <button class="opt" aria-pressed={settings.labels.includes(v)} onclick={() => toggleLabel(v)}>{t}</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Waktu berpikir</legend>
    {#each [[0, 'Tanpa'], [20, '20 dtk'], [30, '30 dtk'], [45, '45 dtk']] as [v, t]}
      <button class="opt" aria-pressed={settings.timerSec === v} onclick={() => set({ timerSec: v as number })}>{t}</button>
    {/each}
  </fieldset>
  <p class="tiny muted">
    {available} soal cocok{available < settings.count ? `, jadi kuis berisi ${available} soal` : ''}.
  </p>
</div>
