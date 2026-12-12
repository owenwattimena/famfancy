import { kataItems } from '../../content/load';
import type { GameDefinition } from '../types';
import HostScreen from './HostScreen.svelte';
import SettingsForm from './SettingsForm.svelte';
import { DEFAULT_SETTINGS, init, maxPoints, type PeragakanSettings, type PeragakanState } from './logic';

const LEVEL = { campur: 'campur', anak: 'Anak', umum: 'Umum' } as const;

export const peragakan: GameDefinition<PeragakanState, PeragakanSettings> = {
  id: 'peragakan',
  defaultSettings: DEFAULT_SETTINGS,
  howTo: [
    'Satu pemain memegang HP dan melihat kata rahasia. Yang lain jangan ngintip!',
    'Ia memperagakan kata itu tanpa suara. Timnya menebak.',
    'Tebakan benar: ketuk ✓ (+10). Terlalu sulit: Lewati.',
    'Waktu habis, kata dicek bersama, lalu giliran tim berikutnya.',
  ],
  summary: (s) => `${s.durationSec} dtk · ${s.roundsPerTeam}× per tim · ${LEVEL[s.level]}`,
  init: (settings, ctx) => init(kataItems(ctx.season), settings, ctx),
  maxPoints,
  HostScreen,
  SettingsForm,
};
