import { z } from 'zod';
import type { Season } from '../core/types';
import natal from './natal/season.json';
import paskah from './paskah/season.json';

/** Data musim (ARSITEKTUR §9). Menambah musim = satu file CSS + satu folder konten + satu baris di sini. */
export const SeasonPackSchema = z.object({
  teamNames: z.array(z.string().min(1)).length(6),
  bersamaName: z.string().min(1),
  greeting: z.string().min(1),
  awards: z.array(z.string().min(1)).min(3),
});
export type SeasonPack = z.infer<typeof SeasonPackSchema>;

export interface SeasonInfo {
  id: Season;
  name: string;
  emoji: string;
  blurb: string;
  /** 'segera' = paket konten belum siap, tidak bisa dipilih. */
  status: 'siap' | 'segera';
  pack: SeasonPack;
}

export const SEASONS: SeasonInfo[] = [
  { id: 'natal', name: 'Natal', emoji: '🎄⭐', blurb: 'Kelahiran Yesus · gembala · malaikat · bintang', status: 'siap', pack: natal },
  { id: 'paskah', name: 'Paskah', emoji: '🌿🌅', blurb: 'Minggu Palma · kubur kosong · Emaus', status: 'segera', pack: paskah },
];

export const seasonInfo = (id: Season) => SEASONS.find((s) => s.id === id)!;
