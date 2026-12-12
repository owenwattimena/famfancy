import type { Player, Team } from './types';

/**
 * Giliran (PRD §7, USER-FLOW §7.3). Giliran dihitung per tim, jadi setiap tim mendapat jumlah ronde
 * yang sama walau ukurannya beda. Di dalam tim, pemain yang paling jarang maju dipilih lebih dulu.
 */

/** Tim berikutnya setelah `currentTeamId` (berputar). */
export function nextTeam(teams: readonly Team[], currentTeamId: string | null): Team | undefined {
  if (teams.length === 0) return undefined;
  const i = teams.findIndex((t) => t.id === currentTeamId);
  return teams[(i + 1) % teams.length];
}

/**
 * Pilih pemain dari tim: yang paling sedikit maju, urutan daftar sebagai pemecah seri.
 * `counts` = berapa kali tiap pemain sudah maju. Mengembalikan null kalau tim hanya berisi anggota tanpa nama.
 */
export function pickPlayer(players: readonly Player[], teamId: string, counts: Record<string, number>): Player | null {
  const members = players.filter((p) => p.teamId === teamId);
  if (members.length === 0) return null;
  return members.reduce((best, p) => ((counts[p.id] ?? 0) < (counts[best.id] ?? 0) ? p : best));
}
