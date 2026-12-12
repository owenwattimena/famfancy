<script lang="ts">
  import { emojiItems } from '../../content/load';
  import type { SettingsProps } from '../types';
  import { filterItems, type EmojiSettings } from './logic';

  let { settings, season, onchange }: SettingsProps<EmojiSettings> = $props();
  const available = $derived(filterItems(emojiItems(season), settings).length);
  const set = (patch: Partial<EmojiSettings>) => onchange({ ...settings, ...patch });
  const LEVELS = [['campur', 'Campur'], ['mudah', 'Mudah'], ['sedang', 'Sedang'], ['sulit', 'Sulit']] as const;
</script>

<div class="settings-form">
  <fieldset>
    <legend>Jumlah soal</legend>
    {#each [5, 10, 15] as n}
      <button class="opt" aria-pressed={settings.count === n} onclick={() => set({ count: n })}>{n}</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Level</legend>
    {#each LEVELS as [v, t]}
      <button class="opt" aria-pressed={settings.level === v} onclick={() => set({ level: v })}>{t}</button>
    {/each}
  </fieldset>
  <p class="tiny muted">
    {available} soal cocok{available < settings.count ? `, jadi permainan berisi ${available} soal` : ''}.
  </p>
</div>
