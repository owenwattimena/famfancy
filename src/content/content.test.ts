import { describe, expect, it } from 'vitest';
import { isValidRef, KuisItem, SALAH_KAPRAH } from './schema';
import natalKuis from './natal/kuis.json';

/** Tes konten (ARSITEKTUR §8.2). Kalau gagal, deploy batal. */

const packs = { natal: natalKuis } as Record<string, unknown[]>;

describe('referensi ayat', () => {
  it.each(['Luk 2:7', 'Mat 2:1; Luk 2:4–7', 'Mat 2:2,9', 'Mi 5:1', '1 Kor 15:3-4', 'Yoh 1'])('menerima %s', (r) =>
    expect(isValidRef(r)).toBe(true),
  );
  it.each(['Lukas 2:7', 'Luk2:7', 'Mat 2:', 'Abc 1:1', 'Luk 2:7 ;'])('menolak %s', (r) => expect(isValidRef(r)).toBe(false));
});

describe('pemeriksa salah kaprah', () => {
  it.each([
    'Tiga orang Majus datang membawa hadiah.',
    'Para malaikat bernyanyi di padang.',
    'Orang Majus berlutut di depan kandang.',
    'Menurut Alkitab Yesus lahir 25 Desember.',
  ])('menangkap: %s', (kalimat) => {
    expect(SALAH_KAPRAH.some((s) => s.pola.test(kalimat))).toBe(true);
  });
});

describe.each(Object.entries(packs))('kuis %s', (_, raw) => {
  const items = raw.map((r) => KuisItem.parse(r));

  it('semua item lolos skema (termasuk ref wajib untuk alkitab, opsi tidak kembar)', () => {
    expect(items.length).toBe(raw.length);
  });

  it('id unik', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  });

  it('jawaban benar tidak selalu di posisi yang sama', () => {
    const posisi = new Set(items.map((i) => i.benar));
    expect(posisi.size).toBe(4);
  });

  it('tidak memuat salah kaprah (kalimat yang meluruskan dengan "bukan"/"tidak" dikecualikan)', () => {
    const temuan: string[] = [];
    for (const i of items) {
      const teks = [i.soal, i.opsi[i.benar], i.pembahasan].join('. ');
      for (const kalimat of teks.split(/(?<=[.!?])\s+/)) {
        if (/\b(bukan|tidak)\b/i.test(kalimat)) continue;
        for (const s of SALAH_KAPRAH) if (s.pola.test(kalimat)) temuan.push(`${i.id}: ${s.alasan}`);
      }
    }
    expect(temuan).toEqual([]);
  });

  it('setiap level punya soal', () => {
    for (const lv of ['anak', 'mudah', 'sedang', 'sulit']) expect(items.some((i) => i.level === lv)).toBe(true);
  });
});
