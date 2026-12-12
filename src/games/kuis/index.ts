import { kuisItems } from '../../content/load';
import type { GameDefinition } from '../types';
import HostScreen from './HostScreen.svelte';
import SettingsForm from './SettingsForm.svelte';
import { DEFAULT_SETTINGS, init, maxPoints, type KuisSettings, type KuisState } from './logic';

const LEVEL = { campur: 'campur', anak: 'Anak', mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit' } as const;

export const kuis: GameDefinition<KuisState, KuisSettings> = {
  id: 'kuis',
  defaultSettings: DEFAULT_SETTINGS,
  howTo: [
    'Host membacakan soal dan keempat pilihannya.',
    'Tim yang mendapat giliran menjawab. Benar +10.',
    'Kalau salah, tim lain yang angkat tangan duluan boleh menjawab. Benar +5.',
    'Setelah dijawab, host membacakan pembahasan dan ayatnya.',
  ],
  summary: (s) => `${s.count} soal · ${LEVEL[s.level]} · ${s.timerSec ? `${s.timerSec} dtk` : 'tanpa timer'}`,
  init: (settings, ctx) => init(kuisItems(ctx.season), settings, ctx),
  maxPoints: (s) => maxPoints(s),
  HostScreen,
  SettingsForm,
};
