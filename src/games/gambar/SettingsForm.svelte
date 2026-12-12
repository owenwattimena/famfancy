<script lang="ts">
  import { gambarItems } from '../../content/load';
  import type { SettingsProps } from '../types';
  import { filterItems, type GambarSettings } from './logic';

  let { settings, season, onchange }: SettingsProps<GambarSettings> = $props();
  const available = $derived(filterItems(gambarItems(season), settings).length);
  const set = (patch: Partial<GambarSettings>) => onchange({ ...settings, ...patch });
</script>

<div class="settings-form">
  <fieldset>
    <legend>Waktu menggambar</legend>
    {#each [60, 90] as const as n}
      <button class="opt" aria-pressed={settings.durationSec === n} onclick={() => set({ durationSec: n })}>{n} dtk</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Giliran per tim</legend>
    {#each [1, 2, 3] as n}
      <button class="opt" aria-pressed={settings.roundsPerTeam === n} onclick={() => set({ roundsPerTeam: n })}>{n}×</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Level kata</legend>
    {#each [['campur', 'Campur'], ['anak', 'Anak (dengan emoji)'], ['umum', 'Umum']] as const as [v, t]}
      <button class="opt" aria-pressed={settings.level === v} onclick={() => set({ level: v })}>{t}</button>
    {/each}
  </fieldset>
  <p class="tiny muted">{available} kata tersedia.</p>
</div>
