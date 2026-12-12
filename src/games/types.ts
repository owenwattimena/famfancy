import type { Component } from 'svelte';
import type { GameId, GameRun, Player, PlayMode, Season, Team } from '../core/types';

/**
 * Kontrak modul game (ARSITEKTUR §5), versi mode Satu HP.
 * playerView/fromPlayer untuk mode HP ditambahkan di langkah 10.
 */

export interface InitContext {
  season: Season;
  teams: Team[];
  players: Player[];
  /** Riwayat item yang sudah keluar (id → waktu). */
  seen: Record<string, number>;
  seed: number;
}

export type InitResult<S> = { ok: true; state: S } | { ok: false; error: string };

export interface HostProps<S> {
  run: GameRun;
  /** State game saat ini (bukan `state`, supaya tidak bentrok dengan rune $state). */
  gameState: S;
  season: Season;
  mode: PlayMode;
  teams: Team[];
  players: Player[];
  /** Simpan state baru game (ikut tersimpan otomatis). */
  onstate: (state: S) => void;
  /** Catat item yang sudah keluar (soal tidak berulang). */
  onused: (ids: string[]) => void;
  /** Game selesai: tampilkan Skor game. */
  onend: () => void;
}

export interface SettingsProps<Settings> {
  settings: Settings;
  season: Season;
  onchange: (s: Settings) => void;
}

export interface GameDefinition<S, Settings> {
  id: GameId;
  defaultSettings: Settings;
  /** Cara main, maksimal 4 poin pendek untuk dibacakan (USER-FLOW §4.1). */
  howTo: string[];
  /** Ringkasan pengaturan, mis. "10 soal · campur · 30 dtk". */
  summary: (s: Settings) => string;
  init: (settings: Settings, ctx: InitContext) => InitResult<S>;
  maxPoints: (settings: Settings, teamCount: number) => number;
  HostScreen: Component<HostProps<S>>;
  SettingsForm?: Component<SettingsProps<Settings>>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGame = GameDefinition<any, any>;
