import type { Season } from '../core/types';
import { EmojiItem, KataItem, KuisItem, TokohItem } from './schema';
import natalEmoji from './natal/emoji.json';
import natalKuis from './natal/kuis.json';
import natalPeragakan from './natal/peragakan.json';
import natalSiapakah from './natal/siapakah-aku.json';

/**
 * Memuat konten per musim. Divalidasi saat dimuat; item yang rusak dilewati (dan sudah ditangkap tes CI).
 * Catatan: masih impor statis karena kecil. Pindah ke import() per musim kalau konten membesar (ARSITEKTUR §9).
 */
function parseAll<T>(schema: { safeParse: (x: unknown) => { success: boolean; data?: T } }, raw: unknown[]): T[] {
  return raw.flatMap((r) => {
    const p = schema.safeParse(r);
    return p.success ? [p.data as T] : [];
  });
}

const KUIS: Record<Season, KuisItem[]> = {
  natal: parseAll<KuisItem>(KuisItem, natalKuis),
  paskah: [],
};

export const kuisItems = (season: Season) => KUIS[season];
export const kuisItem = (season: Season, id: string) => KUIS[season].find((i) => i.id === id);

const KATA: Record<Season, KataItem[]> = {
  natal: parseAll<KataItem>(KataItem, natalPeragakan),
  paskah: [],
};
const TOKOH: Record<Season, TokohItem[]> = {
  natal: parseAll<TokohItem>(TokohItem, natalSiapakah),
  paskah: [],
};

export const kataItems = (season: Season) => KATA[season];
export const kataItem = (season: Season, id: string) => KATA[season].find((i) => i.id === id);
export const tokohItems = (season: Season) => TOKOH[season];
export const tokohItem = (season: Season, id: string) => TOKOH[season].find((i) => i.id === id);

const EMOJI: Record<Season, EmojiItem[]> = {
  natal: parseAll<EmojiItem>(EmojiItem, natalEmoji),
  paskah: [],
};

export const emojiItems = (season: Season) => EMOJI[season];
export const emojiItem = (season: Season, id: string) => EMOJI[season].find((i) => i.id === id);
