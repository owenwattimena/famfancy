/** Acak ber-seed (ARSITEKTUR §7.2): hasil sama untuk seed yang sama, jadi bisa dites dan diulang. */

/** mulberry32: PRNG kecil dan cepat. Mengembalikan fungsi yang menghasilkan angka [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash teks → angka 32-bit (FNV-1a). Untuk membuat seed dari kode, mis. kode kartu bingo. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Fisher–Yates. Tidak mengubah array asli. */
export function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Seed baru untuk dimasukkan ke aksi (bukan dipanggil di dalam reducer). */
export const newSeed = () => Math.floor(Math.random() * 2 ** 32);
