import { describe, expect, it } from 'vitest';
import { EmojiItem, isValidRef, KataItem, KuisItem, PembukaItem, SALAH_KAPRAH, TokohItem } from './schema';
import natalCerita from './natal/cerita.json';
import natalEmoji from './natal/emoji.json';
import natalGambar from './natal/gambar.json';
import natalKuis from './natal/kuis.json';
import natalPeragakan from './natal/peragakan.json';
import natalSiapakah from './natal/siapakah-aku.json';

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

/** Kalimat yang meluruskan (memuat "bukan"/"tidak") dikecualikan. */
function salahKaprah(texts: [string, string][]): string[] {
  const temuan: string[] = [];
  for (const [id, teks] of texts) {
    for (const kalimat of teks.split(/(?<=[.!?])\s+/)) {
      if (/\b(bukan|tidak)\b/i.test(kalimat)) continue;
      for (const s of SALAH_KAPRAH) if (s.pola.test(kalimat)) temuan.push(`${id}: ${s.alasan}`);
    }
  }
  return temuan;
}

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
    expect(salahKaprah(items.map((i) => [i.id, [i.soal, i.opsi[i.benar], i.pembahasan].join('. ')]))).toEqual([]);
  });

  it('setiap level punya soal', () => {
    for (const lv of ['anak', 'mudah', 'sedang', 'sulit']) expect(items.some((i) => i.level === lv)).toBe(true);
  });
});

describe.each([['peragakan natal', natalPeragakan], ['gambar natal', natalGambar]] as [string, unknown[]][])('%s', (_, raw) => {
  const items = raw.map((r) => KataItem.parse(r)); // gagal kalau Anak tanpa emoji, alkitab tanpa ref, atau noPlay

  it('id unik dan kedua level ada', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    for (const lv of ['anak', 'umum']) expect(items.some((i) => i.level === lv)).toBe(true);
  });

  it('kata tidak kembar dan tidak memuat salah kaprah', () => {
    expect(new Set(items.map((i) => i.kata.toLowerCase())).size).toBe(items.length);
    expect(salahKaprah(items.map((i) => [i.id, i.kata]))).toEqual([]);
  });
});

describe.each(Object.entries({ natal: natalSiapakah } as Record<string, unknown[]>))('siapakah aku %s', (_, raw) => {
  const items = raw.map((r) => TokohItem.parse(r));

  it('id dan nama unik', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    expect(new Set(items.map((i) => i.nama.toLowerCase())).size).toBe(items.length);
  });

  it('petunjuk tidak menyebut namanya sendiri', () => {
    const bocor = items.filter((i) => i.petunjuk.some((p) => p.toLowerCase().includes(i.nama.toLowerCase())));
    expect(bocor.map((i) => i.id)).toEqual([]);
  });

  it('tidak memuat salah kaprah', () => {
    expect(salahKaprah(items.map((i) => [i.id, [...i.petunjuk, i.penjelasan].join(' ')]))).toEqual([]);
  });
});

describe.each(Object.entries({ natal: natalEmoji } as Record<string, unknown[]>))('tebak emoji %s', (_, raw) => {
  const items = raw.map((r) => EmojiItem.parse(r)); // gagal kalau jawaban sama dengan pengecoh

  it('id dan jawaban unik, setiap level ada', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    expect(new Set(items.map((i) => i.jawaban.toLowerCase())).size).toBe(items.length);
    for (const lv of ['mudah', 'sedang', 'sulit']) expect(items.some((i) => i.level === lv)).toBe(true);
  });

  it('tidak memuat salah kaprah', () => {
    expect(salahKaprah(items.map((i) => [i.id, [i.jawaban, i.pembahasan].join('. ')]))).toEqual([]);
  });
});

describe.each(Object.entries({ natal: natalCerita } as Record<string, unknown[]>))('cerita bersama %s', (_, raw) => {
  const items = raw.map((r) => PembukaItem.parse(r));

  it('minimal 3 pembuka (pilihan di layar), id dan kalimat unik', () => {
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    expect(new Set(items.map((i) => i.kalimat)).size).toBe(items.length);
  });

  it('tidak memuat salah kaprah', () => {
    expect(salahKaprah(items.map((i) => [i.id, i.kalimat]))).toEqual([]);
  });
});
