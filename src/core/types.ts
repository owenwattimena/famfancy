/** Model data inti (ARSITEKTUR §4). Murni data: tanpa fungsi, aman disimpan ke localStorage. */

export type Season = 'natal' | 'paskah';
export type DeviceMode = 'host' | 'hp';
export type PlayMode = 'tim' | 'bersama';
export type GameId = 'kuis' | 'peragakan' | 'siapakah-aku' | 'emoji' | 'bingo' | 'gambar' | 'cerita';

/** Indeks warna & simbol tim (0–5), lihat core/teams.ts. */
export type ColorIndex = 0 | 1 | 2 | 3 | 4 | 5;

export interface Player {
  id: string;
  name: string;
  teamId: string;
  hasPhone: boolean;
}

export interface Team {
  id: string;
  name: string;
  colorIndex: ColorIndex;
  /** Anggota tanpa nama (pilihan "hanya jumlah orang"). */
  unnamed: number;
}

export interface ScoreEvent {
  id: string;
  gameRunId: string | null; // null = koreksi manual di luar game
  teamId: string;
  points: number;
  reason: string;
  at: number;
}

export interface GameRun {
  id: string;
  gameId: GameId;
  settings: unknown;
  state: unknown;
  status: 'jalan' | 'selesai';
  /** Perkiraan poin maksimal game ini, untuk target mode Bersama. */
  maxPoints: number;
  startedAt: number;
  endedAt?: number;
}

export type Phase = 'persiapan' | 'main' | 'selesai';

export interface Session {
  schema: 1;
  id: string;
  season: Season;
  device: DeviceMode;
  mode: PlayMode;
  phase: Phase;
  players: Player[];
  teams: Team[];
  scoring: Record<string, number>;
  runs: GameRun[];
  log: ScoreEvent[];
  /** Target bintang mode Bersama yang diatur host. Kosong = dihitung otomatis. */
  bersamaTarget?: number;
  roomCode?: string;
  startedAt: number;
  endedAt?: number;
  /** teamId → sebutan hangat di hasil akhir. */
  awards: Record<string, string>;
}

export const SESSION_SCHEMA = 1 as const;
