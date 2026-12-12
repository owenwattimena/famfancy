import type { Season } from '../core/types';
import type { Kalimat } from '../games/cerita/logic';
import { KEYS, newId, storage } from './storage';

/** Cerita Bersama yang disimpan di perangkat (ARSITEKTUR §6, `ff:stories`). Yang lama dibuang setelah 50. */
export interface SavedStory {
  id: string;
  title: string;
  season: Season;
  at: number;
  lines: Kalimat[];
}

const MAX = 50;

export const readStories = () => storage.read<SavedStory[]>(KEYS.stories, []);

/** Simpan (atau perbarui kalau id sama). Mengembalikan id. */
export function saveStory(story: Omit<SavedStory, 'id'> & { id?: string | null }): string {
  const id = story.id ?? newId();
  const rest = readStories().filter((s) => s.id !== id);
  storage.write(KEYS.stories, [{ ...story, id }, ...rest].slice(0, MAX));
  return id;
}

export function deleteStory(id: string) {
  storage.write(KEYS.stories, readStories().filter((s) => s.id !== id));
}
