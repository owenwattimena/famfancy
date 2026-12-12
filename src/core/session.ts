import type { DeviceMode, GameId, GameRun, PlayMode, Player, ScoreEvent, Season, Session, Team } from './types';
import { SESSION_SCHEMA } from './types';

/**
 * Reducer sesi (ARSITEKTUR §4–5). Satu-satunya cara mengubah Session.
 * Murni: waktu dan id dimasukkan lewat aksi, tidak ada Date.now() atau acak di sini.
 * Aksi yang tidak masuk akal (mis. tim yang tidak ada) dikembalikan tanpa perubahan.
 */

export type SessionAction =
  | { type: 'setSeason'; season: Season }
  | { type: 'setDevice'; device: DeviceMode }
  | { type: 'setTeams'; teams: Team[]; players: Player[] }
  | { type: 'setMode'; mode: PlayMode }
  | { type: 'beginPlay' }
  | { type: 'startGame'; runId: string; gameId: GameId; settings: unknown; state: unknown; maxPoints: number; now: number }
  | { type: 'updateGame'; runId: string; state: unknown }
  | { type: 'endGame'; runId: string; now: number }
  | { type: 'score'; event: ScoreEvent }
  | { type: 'undoScore'; id?: string }
  | { type: 'adjust'; id: string; teamId: string; points: number; now: number }
  | { type: 'renameTeam'; teamId: string; name: string }
  | { type: 'addPlayer'; player: Player }
  | { type: 'renamePlayer'; playerId: string; name: string }
  | { type: 'movePlayer'; playerId: string; teamId: string }
  | { type: 'removePlayer'; playerId: string }
  | { type: 'removeTeam'; teamId: string }
  | { type: 'setAward'; teamId: string; award: string }
  | { type: 'setBersamaTarget'; target: number | undefined }
  | { type: 'finish'; now: number };

export function createSession(id: string, season: Season, now: number): Session {
  return {
    schema: SESSION_SCHEMA,
    id,
    season,
    device: 'host',
    mode: 'tim',
    phase: 'persiapan',
    players: [],
    teams: [],
    scoring: {},
    runs: [],
    log: [],
    startedAt: now,
    awards: {},
  };
}

const hasTeam = (s: Session, teamId: string) => s.teams.some((t) => t.id === teamId);
const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ').slice(0, 30);

export function reduceSession(s: Session, a: SessionAction): Session {
  if (s.phase === 'selesai' && a.type !== 'setAward') return s;

  switch (a.type) {
    case 'setSeason':
      return { ...s, season: a.season };
    case 'setDevice':
      return { ...s, device: a.device };
    case 'setTeams': {
      const ids = new Set(a.teams.map((t) => t.id));
      if (a.teams.length === 0 || a.players.some((p) => !ids.has(p.teamId))) return s;
      return { ...s, teams: a.teams, players: a.players };
    }
    case 'setMode':
      return { ...s, mode: a.mode };
    case 'beginPlay':
      return s.teams.length > 0 ? { ...s, phase: 'main' } : s;

    case 'startGame': {
      if (s.phase !== 'main') return s;
      // Hanya satu game berjalan: game lain yang masih berjalan otomatis diakhiri.
      const runs: GameRun[] = s.runs.map((r) => (r.status === 'jalan' ? { ...r, status: 'selesai', endedAt: a.now } : r));
      runs.push({
        id: a.runId,
        gameId: a.gameId,
        settings: a.settings,
        state: a.state,
        status: 'jalan',
        maxPoints: a.maxPoints,
        startedAt: a.now,
      });
      return { ...s, runs };
    }
    case 'updateGame':
      return {
        ...s,
        runs: s.runs.map((r) => (r.id === a.runId && r.status === 'jalan' ? { ...r, state: a.state } : r)),
      };
    case 'endGame':
      return {
        ...s,
        runs: s.runs.map((r) => (r.id === a.runId && r.status === 'jalan' ? { ...r, status: 'selesai', endedAt: a.now } : r)),
      };

    case 'score':
      if (!hasTeam(s, a.event.teamId) || s.log.some((e) => e.id === a.event.id)) return s;
      return { ...s, log: [...s.log, a.event] };
    case 'undoScore': {
      if (s.log.length === 0) return s;
      const id = a.id ?? s.log[s.log.length - 1].id;
      return { ...s, log: s.log.filter((e) => e.id !== id) };
    }
    case 'adjust':
      if (!hasTeam(s, a.teamId) || a.points === 0) return s;
      return {
        ...s,
        log: [...s.log, { id: a.id, gameRunId: null, teamId: a.teamId, points: a.points, reason: 'manual', at: a.now }],
      };

    case 'renameTeam': {
      const name = cleanName(a.name);
      if (!name) return s;
      return { ...s, teams: s.teams.map((t) => (t.id === a.teamId ? { ...t, name } : t)) };
    }
    case 'addPlayer': {
      const name = cleanName(a.player.name);
      if (!name || !hasTeam(s, a.player.teamId) || s.players.some((p) => p.id === a.player.id)) return s;
      return { ...s, players: [...s.players, { ...a.player, name }] };
    }
    case 'renamePlayer': {
      const name = cleanName(a.name);
      if (!name) return s;
      return { ...s, players: s.players.map((p) => (p.id === a.playerId ? { ...p, name } : p)) };
    }
    case 'movePlayer':
      if (!hasTeam(s, a.teamId)) return s;
      return { ...s, players: s.players.map((p) => (p.id === a.playerId ? { ...p, teamId: a.teamId } : p)) };
    case 'removePlayer':
      // Poin tim tidak berkurang: skor milik tim, bukan pemain.
      return { ...s, players: s.players.filter((p) => p.id !== a.playerId) };
    case 'removeTeam': {
      if (s.teams.length <= 1 || !hasTeam(s, a.teamId)) return s;
      const teams = s.teams.filter((t) => t.id !== a.teamId);
      // Anggotanya pindah ke tim pertama. Catatan skor tim dihapus tetap ada (untuk rekap).
      const players = s.players.map((p) => (p.teamId === a.teamId ? { ...p, teamId: teams[0].id } : p));
      return { ...s, teams, players };
    }

    case 'setAward':
      return { ...s, awards: { ...s.awards, [a.teamId]: a.award } };
    case 'setBersamaTarget':
      return { ...s, bersamaTarget: a.target && a.target > 0 ? Math.round(a.target) : undefined };
    case 'finish':
      return {
        ...s,
        phase: 'selesai',
        endedAt: a.now,
        runs: s.runs.map((r) => (r.status === 'jalan' ? { ...r, status: 'selesai', endedAt: a.now } : r)),
      };
  }
}

/** Game yang sedang berjalan, kalau ada. */
export const activeRun = (s: Session) => s.runs.find((r) => r.status === 'jalan');

/** Total bintang mode Bersama = semua poin semua tim. */
export const bersamaStars = (s: Session) => s.log.reduce((sum, e) => sum + e.points, 0);
