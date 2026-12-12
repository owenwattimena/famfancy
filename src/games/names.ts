import type { Player, Team } from '../core/types';

/** Nama yang dipanggil untuk giliran: nama pemain, atau nama tim kalau anggotanya tanpa nama. */
export function callName(players: readonly Player[], teams: readonly Team[], playerId: string | null, teamId: string): string {
  return players.find((p) => p.id === playerId)?.name ?? teams.find((t) => t.id === teamId)?.name ?? '';
}

export const memberCount = (players: readonly Player[], teamId: string) => players.filter((p) => p.teamId === teamId).length;
