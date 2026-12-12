import type { GameId } from '../core/types';

/**
 * Daftar game (ARSITEKTUR §5). Saat ini hanya data tampilan untuk layar Pilih game.
 * Logika tiap game (GameDefinition) ditambahkan di langkah implementasinya masing-masing.
 */
export interface GameMeta {
  id: GameId;
  title: string;
  tagline: string;
  icon: string;
  minutes: string;
  players: string;
  vibe: 'tenang' | 'seru' | 'heboh' | 'hangat';
  supportsPhones: boolean;
  scored: boolean;
  /** Perkiraan poin maksimal untuk target mode Bersama. */
  estimateMax: (teamCount: number) => number;
  /** Langkah implementasi (ARSITEKTUR §14). Dipakai untuk label "Segera" selama dibangun. */
  buildStep: number;
}

export const GAMES: GameMeta[] = [
  { id: 'kuis', title: 'Kuis Hari Raya', tagline: 'Uji pengetahuanmu', icon: '💡', minutes: '10–15', players: 'semua', vibe: 'tenang', supportsPhones: true, scored: true, estimateMax: () => 100, buildStep: 3 },
  { id: 'peragakan', title: 'Peragakan', tagline: 'Gerak tanpa suara', icon: '🎭', minutes: '10', players: '6+', vibe: 'heboh', supportsPhones: false, scored: true, estimateMax: (n) => n * 2 * 40, buildStep: 4 },
  { id: 'siapakah-aku', title: 'Siapakah Aku?', tagline: 'Tebak identitasnya', icon: '🕵️', minutes: '10', players: '4+', vibe: 'seru', supportsPhones: false, scored: true, estimateMax: (n) => n * 20, buildStep: 4 },
  { id: 'emoji', title: 'Tebak Emoji', tagline: 'Baca rangkaian emoji', icon: '😀', minutes: '8', players: 'semua', vibe: 'seru', supportsPhones: true, scored: true, estimateMax: () => 100, buildStep: 5 },
  { id: 'bingo', title: 'Bingo Hari Raya', tagline: 'Tandai & menang', icon: '🎯', minutes: '15', players: 'semua', vibe: 'tenang', supportsPhones: true, scored: true, estimateMax: () => 60, buildStep: 7 },
  { id: 'gambar', title: 'Gambar & Tebak', tagline: 'Gambar di kertas', icon: '🖍️', minutes: '12', players: '6+', vibe: 'heboh', supportsPhones: false, scored: true, estimateMax: (n) => n * 2 * 10, buildStep: 8 },
  { id: 'cerita', title: 'Cerita Bersama', tagline: 'Satu kalimat, satu cerita keluarga', icon: '📖', minutes: '10', players: 'semua', vibe: 'hangat', supportsPhones: true, scored: false, estimateMax: () => 0, buildStep: 6 },
];

export const gameMeta = (id: GameId) => GAMES.find((g) => g.id === id)!;
