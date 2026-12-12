import { emojiItems } from '../../content/load';
import type { GameDefinition } from '../types';
import HostScreen from './HostScreen.svelte';
import SettingsForm from './SettingsForm.svelte';
import { DEFAULT_SETTINGS, init, maxPoints, type EmojiSettings, type EmojiState } from './logic';

const LEVEL = { campur: 'campur', mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit' } as const;

export const emoji: GameDefinition<EmojiState, EmojiSettings> = {
  id: 'emoji',
  defaultSettings: DEFAULT_SETTINGS,
  howTo: [
    'Layar menampilkan rangkaian emoji. Semua tim berebut menebak maksudnya.',
    'Angkat tangan duluan untuk menjawab. Host mengetuk timmu.',
    'Salah? Timmu tidak boleh menjawab lagi di soal itu.',
    'Petunjuk bisa dibuka, tapi nilainya turun: +10, +7, +4.',
  ],
  summary: (s) => `${s.count} soal · ${LEVEL[s.level]}`,
  init: (settings, ctx) => init(emojiItems(ctx.season), settings, ctx),
  maxPoints: (s) => maxPoints(s),
  HostScreen,
  SettingsForm,
};
