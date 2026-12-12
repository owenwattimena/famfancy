import type { Season } from '../core/types';
import { KEYS, storage } from './storage';

/** Riwayat item yang sudah keluar, per musim (ARSITEKTUR §6, §7.3). */
export const readSeen = (season: Season) => storage.read<Record<string, number>>(KEYS.history(season), {});

export function markSeen(season: Season, ids: string[], now = Date.now()) {
  if (ids.length === 0) return;
  const seen = readSeen(season);
  for (const id of ids) seen[id] = now;
  storage.write(KEYS.history(season), seen);
}

export const resetSeen = (season: Season) => storage.remove(KEYS.history(season));
