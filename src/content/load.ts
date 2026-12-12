import type { Season } from '../core/types';
import { KuisItem } from './schema';
import natalKuis from './natal/kuis.json';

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
