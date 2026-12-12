import { describe, expect, it } from 'vitest';
import type { KuisItem } from '../../content/schema';
import type { Team } from '../../core/types';
import { DEFAULT_SETTINGS, filterItems, init, reduce, type KuisAction, type KuisState } from './logic';

const teams: Team[] = ['A', 'B', 'C'].map((id, i) => ({ id, name: id, colorIndex: i as 0 | 1 | 2, unnamed: 0 }));
const item = (id: string, level: KuisItem['level'], label: KuisItem['label'] = 'umum'): KuisItem => ({
  id, level, label, soal: 'Soal?', opsi: ['a', 'b', 'c', 'd'], benar: 1, pembahasan: 'Pembahasan.', noPlay: false, reviewed: false,
});
const items = [item('q1', 'anak'), item('q2', 'mudah'), item('q3', 'sulit', 'alkitab')];
const ctx = { teams, correctOf: () => 1 };

function start(over: Partial<typeof DEFAULT_SETTINGS> = {}, t = teams): KuisState {
  const r = init(items, { ...DEFAULT_SETTINGS, count: 3, ...over }, { season: 'natal', teams: t, players: [], seen: {}, seed: 1 });
  if (!r.ok) throw new Error(r.error);
  return r.state;
}

/** Jalankan aksi berurutan, kumpulkan poin dan item yang dipakai. */
function play(s: KuisState, actions: KuisAction[], c = ctx) {
  const score: { teamId: string; points: number }[] = [];
  const used: string[] = [];
  for (const a of actions) {
    const o = reduce(s, a, c);
    s = o.state;
    score.push(...(o.score ?? []));
    used.push(...(o.used ?? []));
  }
  return { s, score, used };
}

describe('kuis: persiapan', () => {
  it('memfilter level dan kategori', () => {
    expect(filterItems(items, { ...DEFAULT_SETTINGS, level: 'sulit' }).map((i) => i.id)).toEqual(['q3']);
    expect(filterItems(items, { ...DEFAULT_SETTINGS, labels: ['alkitab'] }).map((i) => i.id)).toEqual(['q3']);
  });

  it('memberi pesan jelas kalau tidak ada soal yang cocok', () => {
    const r = init(items, { ...DEFAULT_SETTINGS, level: 'sedang' }, { season: 'natal', teams, players: [], seen: {}, seed: 1 });
    expect(r).toEqual({ ok: false, error: expect.stringContaining('Tidak ada soal') });
  });

  it('mulai dari tim pertama, fase soal', () => {
    const s = start();
    expect(s).toMatchObject({ phase: 'soal', turnTeamId: 'A', answeringTeamId: 'A', index: 0 });
    expect(s.questionIds).toHaveLength(3);
  });
});

describe('kuis: menjawab', () => {
  it('benar: +10 untuk tim giliran, soal dicatat sudah keluar', () => {
    const { s, score, used } = play(start(), [{ type: 'pilih', opsi: 1 }, { type: 'kunci', now: 0 }]);
    expect(s.phase).toBe('dibuka');
    expect(score).toEqual([{ teamId: 'A', points: 10, reason: 'kuis.benar' }]);
    expect(used).toHaveLength(1);
  });

  it('host bisa mengganti pilihan sebelum dikunci', () => {
    const { s } = play(start(), [{ type: 'pilih', opsi: 0 }, { type: 'pilih', opsi: 1 }]);
    expect(s.chosen).toBe(1);
  });

  it('kunci tanpa pilihan tidak melakukan apa-apa', () => {
    const s = start();
    expect(reduce(s, { type: 'kunci', now: 0 }, ctx).state).toBe(s);
  });

  it('salah → lempar ke tim lain → benar dapat +5', () => {
    const { s, score } = play(start(), [
      { type: 'pilih', opsi: 0 },
      { type: 'kunci', now: 0 },
      { type: 'lemparKe', teamId: 'C', now: 0 },
      { type: 'pilih', opsi: 1 },
      { type: 'kunci', now: 0 },
    ]);
    expect(s.phase).toBe('dibuka');
    expect(score).toEqual([{ teamId: 'C', points: 5, reason: 'kuis.lempar' }]);
  });

  it('tim yang sudah salah tidak bisa menerima lemparan, opsi salah tidak bisa dipilih lagi', () => {
    let { s } = play(start(), [{ type: 'pilih', opsi: 0 }, { type: 'kunci', now: 0 }]);
    expect(s.phase).toBe('lempar');
    expect(reduce(s, { type: 'lemparKe', teamId: 'A', now: 0 }, ctx).state).toBe(s);
    s = reduce(s, { type: 'lemparKe', teamId: 'B', now: 0 }, ctx).state;
    expect(reduce(s, { type: 'pilih', opsi: 0 }, ctx).state.chosen).toBeNull();
  });

  it('lemparan salah → langsung dibuka, 0 poin (hanya satu kali lempar)', () => {
    const { s, score } = play(start(), [
      { type: 'pilih', opsi: 0 }, { type: 'kunci', now: 0 },
      { type: 'lemparKe', teamId: 'B', now: 0 },
      { type: 'pilih', opsi: 2 }, { type: 'kunci', now: 0 },
    ]);
    expect(s.phase).toBe('dibuka');
    expect(s.result).toEqual({ teamId: null, points: 0 });
    expect(score).toEqual([]);
  });

  it('tidak ada yang mau menjawab lemparan → dibuka, 0 poin', () => {
    const { s } = play(start(), [{ type: 'pilih', opsi: 0 }, { type: 'kunci', now: 0 }, { type: 'tidakAda' }]);
    expect(s).toMatchObject({ phase: 'dibuka', result: { teamId: null, points: 0 } });
  });

  it('satu tim saja (mode Bersama): salah langsung dibuka, tanpa lempar', () => {
    const solo = [teams[0]];
    const { s } = play(start({}, solo), [{ type: 'pilih', opsi: 0 }, { type: 'kunci', now: 0 }], { ...ctx, teams: solo });
    expect(s.phase).toBe('dibuka');
  });
});

describe('kuis: alur dan koreksi', () => {
  it('soal berikutnya: giliran pindah ke tim berikutnya', () => {
    const { s } = play(start(), [{ type: 'pilih', opsi: 1 }, { type: 'kunci', now: 0 }, { type: 'lanjut', now: 0 }]);
    expect(s).toMatchObject({ index: 1, turnTeamId: 'B', answeringTeamId: 'B', phase: 'soal', chosen: null, wrong: [] });
  });

  it('batal setelah kunci mengembalikan ke layar soal dengan pilihan tadi', () => {
    const { s } = play(start(), [{ type: 'pilih', opsi: 0 }, { type: 'kunci', now: 0 }, { type: 'batal' }]);
    expect(s).toMatchObject({ phase: 'soal', chosen: 0, wrong: [], tried: [], prev: null });
  });

  it('batal tidak bisa dilakukan dua kali', () => {
    const { s } = play(start(), [{ type: 'pilih', opsi: 1 }, { type: 'kunci', now: 0 }, { type: 'batal' }]);
    expect(reduce(s, { type: 'batal' }, ctx).state).toBe(s);
  });

  it('lewati: soal berikutnya tanpa poin', () => {
    const { s, score, used } = play(start(), [{ type: 'lewati', now: 0 }]);
    expect(s.index).toBe(1);
    expect(score).toEqual([]);
    expect(used).toHaveLength(1);
  });

  it('setelah soal terakhir → selesai', () => {
    let s = start();
    for (let i = 0; i < 3; i++) s = play(s, [{ type: 'pilih', opsi: 1 }, { type: 'kunci', now: 0 }, { type: 'lanjut', now: 0 }]).s;
    expect(s.phase).toBe('selesai');
  });

  it('timer berjalan di soal berikutnya dan berhenti saat dikunci', () => {
    let { s } = play(start({ timerSec: 30 }), [{ type: 'timerMulai', now: 0 }]);
    expect(s.timer.endsAt).toBe(30_000);
    s = play(s, [{ type: 'pilih', opsi: 1 }, { type: 'kunci', now: 10_000 }]).s;
    expect(s.timer).toMatchObject({ endsAt: null, remainingMs: 20_000 });
    s = play(s, [{ type: 'lanjut', now: 50_000 }]).s;
    expect(s.timer.endsAt).toBe(80_000);
  });

  it('tanpa timer: timer tidak pernah berjalan', () => {
    const { s } = play(start({ timerSec: 0 }), [{ type: 'timerMulai', now: 0 }]);
    expect(s.timer.endsAt).toBeNull();
  });
});
