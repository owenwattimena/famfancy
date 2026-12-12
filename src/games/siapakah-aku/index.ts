import { tokohItems } from '../../content/load';
import type { GameDefinition } from '../types';
import HostScreen from './HostScreen.svelte';
import SettingsForm from './SettingsForm.svelte';
import { DEFAULT_SETTINGS, init, maxPoints, type SiapakahSettings, type SiapakahState } from './logic';

export const siapakahAku: GameDefinition<SiapakahState, SiapakahSettings> = {
  id: 'siapakah-aku',
  defaultSettings: DEFAULT_SETTINGS,
  howTo: [
    'Satu pemain jadi penebak dan balik badan. Yang lain melihat identitas rahasianya.',
    'Penebak bertanya yang jawabannya Ya atau Tidak. Yang lain menjawab bersama.',
    'Makin sedikit pertanyaan, makin besar poinnya (+20, +15, +10).',
    'Macet? Buka petunjuk (−5).',
  ],
  summary: (s) => `${s.limit} pertanyaan · ${s.roundsPerTeam}× per tim · ${s.timerSec ? `${s.timerSec / 60} mnt` : 'tanpa timer'}`,
  init: (settings, ctx) => init(tokohItems(ctx.season), settings, ctx),
  maxPoints,
  HostScreen,
  SettingsForm,
};
