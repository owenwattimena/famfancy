import { pembukaItems } from '../../content/load';
import type { GameDefinition } from '../types';
import HostScreen from './HostScreen.svelte';
import SettingsForm from './SettingsForm.svelte';
import { DEFAULT_SETTINGS, init, type CeritaSettings, type CeritaState } from './logic';

export const cerita: GameDefinition<CeritaState, CeritaSettings> = {
  id: 'cerita',
  defaultSettings: DEFAULT_SETTINGS,
  howTo: [
    'Cerita dimulai dari satu kalimat pembuka.',
    'Bergiliran, setiap orang menambahkan satu kalimat. Boleh lucu, boleh haru!',
    'Yang menulis hanya melihat kalimat terakhir, jadi ceritanya penuh kejutan.',
    'Di akhir, cerita utuh dibacakan bersama. Tanpa skor.',
  ],
  summary: (s) => `${s.rounds} putaran · ${s.timerSec ? '60 dtk' : 'tanpa timer'} · ${s.visible === 'terakhir' ? 'kalimat terakhir' : 'seluruh cerita'}`,
  init: (settings, ctx) => init(pembukaItems(ctx.season), settings, ctx),
  maxPoints: () => 0,
  HostScreen,
  SettingsForm,
};
