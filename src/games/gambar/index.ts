import { gambarItems } from '../../content/load';
import type { GameDefinition } from '../types';
import HostScreen from './HostScreen.svelte';
import SettingsForm from './SettingsForm.svelte';
import { DEFAULT_SETTINGS, init, maxPoints, type GambarSettings, type GambarState } from './logic';

const LEVEL = { campur: 'campur', anak: 'Anak', umum: 'Umum' } as const;

export const gambar: GameDefinition<GambarState, GambarSettings> = {
  id: 'gambar',
  defaultSettings: DEFAULT_SETTINGS,
  howTo: [
    'Satu pemain melihat kata rahasia, lalu menggambarnya di kertas atau papan.',
    'Tanpa huruf, angka, atau suara! Timnya menebak. Benar +10.',
    'Waktu habis? Tim lain boleh mencuri dalam 10 detik: +5.',
    'Lalu giliran tim berikutnya.',
  ],
  summary: (s) => `${s.durationSec} dtk · ${s.roundsPerTeam}× per tim · ${LEVEL[s.level]}`,
  init: (settings, ctx) => init(gambarItems(ctx.season), settings, ctx),
  maxPoints,
  HostScreen,
  SettingsForm,
};
