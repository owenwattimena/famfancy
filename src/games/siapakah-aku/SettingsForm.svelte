<script lang="ts">
  import { tokohItems } from '../../content/load';
  import type { SettingsProps } from '../types';
  import type { SiapakahSettings } from './logic';

  let { settings, season, onchange }: SettingsProps<SiapakahSettings> = $props();
  const available = $derived(tokohItems(season).length);
  const set = (patch: Partial<SiapakahSettings>) => onchange({ ...settings, ...patch });
</script>

<div class="settings-form">
  <fieldset>
    <legend>Batas pertanyaan</legend>
    {#each [10, 20] as const as n}
      <button class="opt" aria-pressed={settings.limit === n} onclick={() => set({ limit: n })}>{n}</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Giliran per tim</legend>
    {#each [1, 2, 3] as n}
      <button class="opt" aria-pressed={settings.roundsPerTeam === n} onclick={() => set({ roundsPerTeam: n })}>{n}×</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Timer per giliran</legend>
    {#each [[0, 'Tanpa'], [60, '1 mnt'], [120, '2 mnt'], [180, '3 mnt']] as [v, t]}
      <button class="opt" aria-pressed={settings.timerSec === v} onclick={() => set({ timerSec: v as number })}>{t}</button>
    {/each}
  </fieldset>
  <p class="tiny muted">{available} identitas tersedia.</p>
</div>
