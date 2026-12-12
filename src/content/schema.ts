import { z } from 'zod';

/**
 * Skema konten (ARSITEKTUR §8.1). Semua item punya bagian umum, lalu bagian khusus per game.
 * Aturan Alkitab vs Tradisi (PRD §5): item `alkitab` wajib punya referensi ayat TB.
 */

/** Singkatan kitab mengikuti TB (LAI). */
export const KITAB = [
  'Kej', 'Kel', 'Im', 'Bil', 'Ul', 'Yos', 'Hak', 'Rut', '1 Sam', '2 Sam', '1 Raj', '2 Raj', '1 Taw', '2 Taw',
  'Ezr', 'Neh', 'Est', 'Ayb', 'Mzm', 'Ams', 'Pkh', 'Kid', 'Yes', 'Yer', 'Rat', 'Yeh', 'Dan', 'Hos', 'Yl', 'Am',
  'Ob', 'Yun', 'Mi', 'Nah', 'Hab', 'Zef', 'Hag', 'Za', 'Mal',
  'Mat', 'Mrk', 'Luk', 'Yoh', 'Kis', 'Rm', '1 Kor', '2 Kor', 'Gal', 'Ef', 'Flp', 'Kol', '1 Tes', '2 Tes',
  '1 Tim', '2 Tim', 'Tit', 'Flm', 'Ibr', 'Yak', '1 Ptr', '2 Ptr', '1 Yoh', '2 Yoh', '3 Yoh', 'Yud', 'Why',
] as const;

const VERSES = /^\d+(:\d+([–-]\d+)?(,\d+([–-]\d+)?)*)?$/;

/** Memeriksa referensi seperti "Mat 2:1; Luk 2:4–7" atau "Luk 2:2,9". */
export function isValidRef(ref: string): boolean {
  return ref.split(';').every((part) => {
    const m = part.trim().match(/^((?:\d )?[A-Z][a-z]+) (.+)$/);
    return !!m && (KITAB as readonly string[]).includes(m[1]) && VERSES.test(m[2]);
  });
}

export const Label = z.enum(['alkitab', 'tradisi', 'umum']);
export const Level = z.enum(['anak', 'mudah', 'sedang', 'sulit']);
export type Label = z.infer<typeof Label>;
export type Level = z.infer<typeof Level>;

const Base = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id hanya huruf kecil, angka, dan tanda hubung'),
  label: Label,
  ref: z.string().refine(isValidRef, 'format referensi tidak dikenal').optional(),
  /** Hanya boleh muncul di Kuis (PRD §5.3). */
  noPlay: z.boolean().default(false),
  /** Sudah diperiksa Owen (ARSITEKTUR §8.3). */
  reviewed: z.boolean().default(false),
});

const requireRef = <T extends { label: Label; ref?: string }>(i: T) => i.label !== 'alkitab' || !!i.ref;

export const KuisItem = Base.extend({
  level: Level,
  soal: z.string().min(5),
  opsi: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1)]),
  benar: z.number().int().min(0).max(3),
  pembahasan: z.string().min(10),
})
  .refine(requireRef, { message: 'Item alkitab wajib punya ref', path: ['ref'] })
  .refine((i) => new Set(i.opsi.map((o) => o.toLowerCase())).size === 4, { message: 'Opsi tidak boleh kembar', path: ['opsi'] });

export type KuisItem = z.infer<typeof KuisItem>;

/**
 * Salah kaprah yang sering muncul (PRD §5.1). Teks konten yang memuat pola ini ditandai tes.
 * Ditulis sebagai pola, bukan kalimat utuh, supaya variasi penulisan ikut tertangkap.
 */
export const SALAH_KAPRAH: { pola: RegExp; alasan: string }[] = [
  { pola: /tiga (orang )?majus/i, alasan: 'Jumlah orang Majus tidak disebut; yang disebut tiga persembahan (Mat 2:11).' },
  { pola: /malaikat\S* (ber)?nyanyi|malaikat\S* menyanyi/i, alasan: 'Luk 2:13–14: malaikat memuji Allah, teks tidak menyebut bernyanyi.' },
  { pola: /majus\S*[^.]*\bkandang\b/i, alasan: 'Orang Majus datang ke rumah, bukan kandang (Mat 2:11).' },
  { pola: /alkitab[^.]*25 desember/i, alasan: '25 Desember tidak disebut di Alkitab.' },
];

/** Peragakan (dan nanti Gambar & Tebak): kata/frasa rahasia. Level Anak wajib punya emoji (ARSITEKTUR §8.2). */
export const KataLevel = z.enum(['anak', 'umum']);
export type KataLevel = z.infer<typeof KataLevel>;

export const KataItem = Base.extend({
  level: KataLevel,
  kata: z.string().min(2).max(40),
  emoji: z.string().optional(),
})
  .refine(requireRef, { message: 'Item alkitab wajib punya ref', path: ['ref'] })
  .refine((i) => i.level !== 'anak' || !!i.emoji, { message: 'Kata level Anak wajib punya emoji', path: ['emoji'] })
  .refine((i) => !i.noPlay, { message: 'Item noPlay hanya untuk Kuis', path: ['noPlay'] });

export type KataItem = z.infer<typeof KataItem>;

/** Siapakah Aku?: tokoh Alkitab atau benda bermakna, dengan 3 petunjuk dari samar ke jelas. */
export const TokohItem = Base.extend({
  jenis: z.enum(['tokoh', 'benda']),
  nama: z.string().min(2),
  emoji: z.string(),
  petunjuk: z.tuple([z.string().min(5), z.string().min(5), z.string().min(5)]),
  penjelasan: z.string().min(10),
})
  .refine(requireRef, { message: 'Item alkitab wajib punya ref', path: ['ref'] })
  .refine((i) => !i.noPlay, { message: 'Item noPlay hanya untuk Kuis', path: ['noPlay'] });

export type TokohItem = z.infer<typeof TokohItem>;

/** Tebak Emoji. Petunjuk 2 (huruf awal) dan 3 (jumlah kata) dihitung dari `jawaban`. Pengecoh untuk versi HP. */
export const EmojiLevel = z.enum(['mudah', 'sedang', 'sulit']);
export type EmojiLevel = z.infer<typeof EmojiLevel>;

export const EmojiItem = Base.extend({
  level: EmojiLevel,
  emoji: z.string().min(2),
  jawaban: z.string().min(2),
  kategori: z.enum(['Tokoh', 'Peristiwa', 'Benda', 'Tempat', 'Tradisi']),
  pengecoh: z.tuple([z.string().min(2), z.string().min(2), z.string().min(2)]),
  pembahasan: z.string().min(10),
})
  .refine(requireRef, { message: 'Item alkitab wajib punya ref', path: ['ref'] })
  .refine((i) => !i.noPlay, { message: 'Item noPlay hanya untuk Kuis', path: ['noPlay'] })
  .refine((i) => new Set([i.jawaban, ...i.pengecoh].map((x) => x.toLowerCase())).size === 4, {
    message: 'Jawaban tidak boleh sama dengan pengecoh',
    path: ['pengecoh'],
  });

export type EmojiItem = z.infer<typeof EmojiItem>;

/** Cerita Bersama: kalimat pembuka. Cerita karangan keluarga, jadi tanpa label Alkitab/Tradisi. */
export const PembukaItem = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kalimat: z.string().min(10).max(160),
  reviewed: z.boolean().default(false),
});
export type PembukaItem = z.infer<typeof PembukaItem>;

/** Bingo: kata pendek supaya muat di kotak kartu cetak (ARSITEKTUR §8.2). */
export const BingoWord = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kata: z.string().min(2).max(14),
  emoji: z.string().optional(),
  reviewed: z.boolean().default(false),
});
export type BingoWord = z.infer<typeof BingoWord>;
