<script lang="ts">
  import type { SettingsProps } from '../types';
  import type { CeritaSettings } from './logic';

  let { settings, onchange }: SettingsProps<CeritaSettings> = $props();
  const set = (patch: Partial<CeritaSettings>) => onchange({ ...settings, ...patch });
</script>

<div class="settings-form">
  <fieldset>
    <legend>Jumlah putaran</legend>
    {#each [[1, '1 putaran'], [2, '2 putaran']] as const as [v, t]}
      <button class="opt" aria-pressed={settings.rounds === v} onclick={() => set({ rounds: v })}>{t}</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Timer per giliran</legend>
    {#each [[0, 'Tanpa'], [60, '60 dtk']] as const as [v, t]}
      <button class="opt" aria-pressed={settings.timerSec === v} onclick={() => set({ timerSec: v })}>{t}</button>
    {/each}
  </fieldset>
  <fieldset>
    <legend>Saat menulis, yang terlihat</legend>
    {#each [['terakhir', 'Kalimat terakhir saja'], ['semua', 'Seluruh cerita']] as const as [v, t]}
      <button class="opt" aria-pressed={settings.visible === v} onclick={() => set({ visible: v })}>{t}</button>
    {/each}
  </fieldset>
</div>
