import { shuffle } from './random';

/**
 * Soal tidak berulang (ARSITEKTUR §7.3). `seen` = id item → kapan terakhir keluar (epoch ms).
 * Urutan pilih: belum pernah keluar → paling lama keluar. Diacak di dalam kelompok yang sama.
 */
export function pickFresh(ids: readonly string[], count: number, seen: Record<string, number>, rand: () => number): string[] {
  const unseen = shuffle(ids.filter((id) => !(id in seen)), rand);
  // Yang pernah keluar: dikelompokkan per waktu, kelompok lama dulu, acak di dalam kelompok.
  const byTime = new Map<number, string[]>();
  for (const id of ids) if (id in seen) byTime.set(seen[id], [...(byTime.get(seen[id]) ?? []), id]);
  const old = [...byTime.entries()].sort((a, b) => a[0] - b[0]).flatMap(([, group]) => shuffle(group, rand));
  return [...unseen, ...old].slice(0, count);
}
