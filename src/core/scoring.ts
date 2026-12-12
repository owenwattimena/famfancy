import type { GameId, ScoreEvent, Session, Team } from './types';

/** Skor adalah catatan (ARSITEKTUR §4): semua angka di sini dihitung dari `log`. */

export function totals(session: Pick<Session, 'teams' | 'log'>): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(session.teams.map((t) => [t.id, 0]));
  for (const e of session.log) if (e.teamId in out) out[e.teamId] += e.points;
  return out;
}

export interface Standing {
  team: Team;
  points: number;
  /** Peringkat; tim dengan poin sama mendapat peringkat sama (1, 2, 2, 4). */
  rank: number;
  /** Jumlah catatan poin positif (tantangan berhasil). */
  wins: number;
}

export function standings(session: Pick<Session, 'teams' | 'log'>): Standing[] {
  const pts = totals(session);
  const wins: Record<string, number> = {};
  for (const e of session.log) if (e.points > 0) wins[e.teamId] = (wins[e.teamId] ?? 0) + 1;

  const sorted = [...session.teams].sort((a, b) => pts[b.id] - pts[a.id] || a.colorIndex - b.colorIndex);
  // Peringkat = 1 + posisi tim pertama yang poinnya sama (1, 2, 2, 4).
  return sorted.map((team) => ({
    team,
    points: pts[team.id],
    rank: 1 + sorted.findIndex((t) => pts[t.id] === pts[team.id]),
    wins: wins[team.id] ?? 0,
  }));
}

/** Poin per tim di satu game (untuk layar Skor game dan rekap). */
export function pointsInRun(log: readonly ScoreEvent[], runId: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of log) if (e.gameRunId === runId) out[e.teamId] = (out[e.teamId] ?? 0) + e.points;
  return out;
}

/** Rekap: poin tiap tim per jenis game. */
export function recap(session: Pick<Session, 'runs' | 'log'>): Record<string, Partial<Record<GameId, number>>> {
  const gameOf = Object.fromEntries(session.runs.map((r) => [r.id, r.gameId]));
  const out: Record<string, Partial<Record<GameId, number>>> = {};
  for (const e of session.log) {
    const g = e.gameRunId ? gameOf[e.gameRunId] : undefined;
    if (!g) continue;
    out[e.teamId] ??= {};
    out[e.teamId][g] = (out[e.teamId][g] ?? 0) + e.points;
  }
  return out;
}

/** Bagian dari poin maksimal yang dijadikan target mode Bersama (PRD §6.1). */
export const BERSAMA_RATIO = 0.7;

/** Target mode Bersama: diatur host, atau 70% dari perkiraan poin maksimal game yang dimainkan. */
export function bersamaTarget(session: Pick<Session, 'runs' | 'bersamaTarget'>): number {
  if (session.bersamaTarget && session.bersamaTarget > 0) return session.bersamaTarget;
  const max = session.runs.reduce((sum, r) => sum + r.maxPoints, 0);
  return Math.max(10, Math.round((max * BERSAMA_RATIO) / 10) * 10);
}
