import type { GameDefinition } from '../types';
import { currentCode } from './current';
import HostScreen from './HostScreen.svelte';
import SettingsForm from './SettingsForm.svelte';
import { DEFAULT_SETTINGS, init, maxPoints, type BingoSettings, type BingoState } from './logic';

const PATTERN = { garis: 'satu garis', sudut: 'empat sudut', penuh: 'kartu penuh' } as const;

export const bingo: GameDefinition<BingoState, BingoSettings> = {
  id: 'bingo',
  defaultSettings: DEFAULT_SETTINGS,
  howTo: [
    'Setiap orang memegang satu kartu bingo cetak dan pulpen.',
    'Host mengundi kata satu per satu. Kalau katanya ada di kartumu, coret!',
    'Kotak ⭐ di tengah gratis. Pola lengkap? Teriak "Bingo!"',
    'Host memeriksa nomor kartumu. Sah: +20 untuk timmu.',
  ],
  summary: (s) => `${PATTERN[s.pattern]}${s.code ? ` · ${s.code.toUpperCase()}` : ''}`,
  init: (settings, ctx) => init(settings, ctx, currentCode(ctx.season)),
  maxPoints,
  HostScreen,
  SettingsForm,
};
