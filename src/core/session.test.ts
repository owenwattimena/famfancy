import { describe, expect, it } from 'vitest';
import { activeRun, bersamaStars, createSession, reduceSession, type SessionAction } from './session';
import type { Player, ScoreEvent, Session, Team } from './types';

const T = (id: string, i: 0 | 1 | 2): Team => ({ id, name: id, colorIndex: i, unnamed: 0 });
const P = (id: string, teamId: string): Player => ({ id, name: id, teamId, hasPhone: false });
const run = (s: Session, ...actions: SessionAction[]) => actions.reduce(reduceSession, s);
const score = (id: string, teamId: string, points: number, gameRunId: string | null = 'g1'): SessionAction => ({
  type: 'score',
  event: { id, teamId, points, gameRunId, reason: 'tes', at: 0 } satisfies ScoreEvent,
});

function playing(): Session {
  return run(
    createSession('s1', 'natal', 0),
    { type: 'setTeams', teams: [T('A', 0), T('B', 1)], players: [P('rina', 'A'), P('dio', 'B')] },
    { type: 'beginPlay' },
  );
}

describe('session', () => {
  it('sesi baru: persiapan, mode Satu HP, Tim', () => {
    const s = createSession('s1', 'paskah', 123);
    expect(s).toMatchObject({ phase: 'persiapan', device: 'host', mode: 'tim', season: 'paskah', startedAt: 123 });
  });

  it('tidak bisa mulai main tanpa tim', () => {
    expect(reduceSession(createSession('s', 'natal', 0), { type: 'beginPlay' }).phase).toBe('persiapan');
  });

  it('menolak pemain yang timnya tidak ada', () => {
    const s = createSession('s', 'natal', 0);
    expect(reduceSession(s, { type: 'setTeams', teams: [T('A', 0)], players: [P('x', 'Z')] })).toBe(s);
  });

  it('mencatat poin dan membatalkan poin terakhir', () => {
    const s = run(playing(), score('e1', 'A', 10), score('e2', 'B', 7), { type: 'undoScore' });
    expect(s.log.map((e) => e.id)).toEqual(['e1']);
  });

  it('membatalkan poin tertentu dengan id', () => {
    const s = run(playing(), score('e1', 'A', 10), score('e2', 'B', 7), { type: 'undoScore', id: 'e1' });
    expect(s.log.map((e) => e.id)).toEqual(['e2']);
  });

  it('poin dengan id sama tidak dicatat dua kali (ketuk ganda)', () => {
    expect(run(playing(), score('e1', 'A', 10), score('e1', 'A', 10)).log).toHaveLength(1);
  });

  it('koreksi manual +/− dicatat sebagai catatan, bukan mengubah angka', () => {
    const s = run(playing(), { type: 'adjust', id: 'm1', teamId: 'A', points: -5, now: 9 });
    expect(s.log).toEqual([{ id: 'm1', gameRunId: null, teamId: 'A', points: -5, reason: 'manual', at: 9 }]);
  });

  it('hanya satu game berjalan; memulai game baru mengakhiri yang lama', () => {
    const start = (runId: string): SessionAction => ({
      type: 'startGame', runId, gameId: 'kuis', settings: {}, state: {}, maxPoints: 100, now: 5,
    });
    const s = run(playing(), start('g1'), start('g2'));
    expect(s.runs.map((r) => r.status)).toEqual(['selesai', 'jalan']);
    expect(activeRun(s)?.id).toBe('g2');
  });

  it('game tidak bisa dimulai saat masih persiapan', () => {
    const s = createSession('s', 'natal', 0);
    expect(
      reduceSession(s, { type: 'startGame', runId: 'g', gameId: 'kuis', settings: {}, state: {}, maxPoints: 1, now: 0 }),
    ).toBe(s);
  });

  it('pemain pulang: poin tim tetap', () => {
    const s = run(playing(), score('e1', 'A', 10), { type: 'removePlayer', playerId: 'rina' });
    expect(s.players.map((p) => p.id)).toEqual(['dio']);
    expect(s.log).toHaveLength(1);
  });

  it('hapus tim: anggota pindah, tim terakhir tidak bisa dihapus', () => {
    let s = run(playing(), { type: 'removeTeam', teamId: 'B' });
    expect(s.teams.map((t) => t.id)).toEqual(['A']);
    expect(s.players.every((p) => p.teamId === 'A')).toBe(true);
    s = reduceSession(s, { type: 'removeTeam', teamId: 'A' });
    expect(s.teams).toHaveLength(1);
  });

  it('nama dirapikan dan nama kosong ditolak', () => {
    let s = run(playing(), { type: 'renameTeam', teamId: 'A', name: '  Tim   Hebat ' });
    expect(s.teams[0].name).toBe('Tim Hebat');
    s = reduceSession(s, { type: 'renameTeam', teamId: 'A', name: '   ' });
    expect(s.teams[0].name).toBe('Tim Hebat');
  });

  it('selesai: game berjalan diakhiri dan sesi terkunci, kecuali sebutan hangat', () => {
    let s = run(
      playing(),
      { type: 'startGame', runId: 'g1', gameId: 'kuis', settings: {}, state: {}, maxPoints: 1, now: 0 },
      { type: 'finish', now: 50 },
    );
    expect(s.phase).toBe('selesai');
    expect(s.runs[0].status).toBe('selesai');
    expect(reduceSession(s, score('e9', 'A', 10))).toBe(s);
    s = reduceSession(s, { type: 'setAward', teamId: 'B', award: 'Tim paling kompak' });
    expect(s.awards.B).toBe('Tim paling kompak');
  });

  it('bintang Bersama = semua poin semua tim', () => {
    expect(bersamaStars(run(playing(), score('e1', 'A', 10), score('e2', 'B', 5)))).toBe(15);
  });
});
