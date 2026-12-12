<script lang="ts">
  import { kataItems } from '../../content/load';
  import type { SettingsProps } from '../types';
  import { filterItems, type PeragakanSettings } from './logic';

  let { settings, season, onchange }: SettingsProps<PeragakanSettings> = $props();
  const available = $derived(filterItems(kataItems(season), settings).length);
  const set = (patch: Partial<PeragakanSettings>) => onchange({ ...settings, ...patch });
</script>

<div class="settings-form">
  <fieldset>
    <legend>Lama satu ronde</legend>
    {#each [45, 60, 90] as const as n}
      <button class="opt" aria-pressed={settings.durationSec === n} onclick={() => set({ durationSec: n })}>{n} dtk</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Ronde per tim</legend>
    {#each [1, 2, 3] as n}
      <button class="opt" aria-pressed={settings.roundsPerTeam === n} onclick={() => set({ roundsPerTeam: n })}>{n}×</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Batas lewati per ronde</legend>
    {#each [[1, '1'], [3, '3'], [5, '5'], [99, 'Bebas']] as [v, t]}
      <button class="opt" aria-pressed={settings.skipLimit === v} onclick={() => set({ skipLimit: v as number })}>{t}</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Level kata</legend>
    {#each [['campur', 'Campur'], ['anak', 'Anak (dengan emoji)'], ['umum', 'Umum']] as [v, t]}
      <button class="opt" aria-pressed={settings.level === v} onclick={() => set({ level: v as PeragakanSettings['level'] })}>{t}</button>
    {/each}
  </fieldset>
  <p class="tiny muted">{available} kata tersedia.</p>
</div>
