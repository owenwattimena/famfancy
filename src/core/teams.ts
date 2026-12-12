import type { ColorIndex, Player, Team } from './types';
import { mulberry32, shuffle } from './random';

/** Simbol tim, pasangan warna --team-0..5. Warna selalu disertai simbol (buta warna). */
export const TEAM_SYMBOLS = ['●', '▲', '■', '◆', '★', '♥'] as const;
export const MIN_TEAMS = 1;
export const MAX_TEAMS = 6;

export const teamColor = (i: ColorIndex) => `var(--team-${i})`;
export const teamSymbol = (i: ColorIndex) => TEAM_SYMBOLS[i];

export function makeTeams(count: number, names: readonly string[], newId: () => string): Team[] {
  const n = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, count));
  return Array.from({ length: n }, (_, i) => ({
    id: newId(),
    name: names[i] ?? `Tim ${i + 1}`,
    colorIndex: i as ColorIndex,
    unnamed: 0,
  }));
}

/**
 * Bagi pemain secara acak dan rata ke tim yang ada.
 * Selisih jumlah anggota antar tim paling banyak 1.
 */
export function autoSplit(players: readonly Player[], teams: readonly Team[], seed: number): Player[] {
  if (teams.length === 0) return [...players];
  const mixed = shuffle(players, mulberry32(seed));
  return mixed.map((p, i) => ({ ...p, teamId: teams[i % teams.length].id }));
}

export const membersOf = (players: readonly Player[], teamId: string) => players.filter((p) => p.teamId === teamId);

/** Jumlah orang di tim, termasuk yang tanpa nama. */
export const headcount = (team: Team, players: readonly Player[]) =>
  membersOf(players, team.id).length + team.unnamed;
