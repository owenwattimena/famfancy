import { describe, expect, it } from 'vitest';
import type { EmojiItem } from '../../content/schema';
import type { Team } from '../../core/types';
import { DEFAULT_SETTINGS, hintText, init, reduce, type EmojiAction, type EmojiState } from './logic';

const teams: Team[] = ['A', 'B', 'C'].map((id, i) => ({ id, name: id, colorIndex: i as 0 | 1 | 2, unnamed: 0 }));
const item = (id: string, level: EmojiItem['level'] = 'mudah'): EmojiItem => ({
  id, level, emoji: '⭐🐪', jawaban: 'Orang Majus', kategori: 'Tokoh', pengecoh: ['a1', 'b1', 'c1'],
  pembahasan: 'Pembahasan.', label: 'umum', noPlay: false, reviewed: false,
});
const items = [item('e1'), item('e2', 'sedang'), item('e3', 'sulit')];

function start(): EmojiState {
  const r = init(items, { ...DEFAULT_SETTINGS, count: 3 }, { season: 'natal', teams, players: [], seen: {}, seed: 1 });
  if (!r.ok) throw new Error(r.error);
  return r.state;
}
function play(s: EmojiState, actions: EmojiAction[]) {
  const score: { teamId: string; points: number }[] = [];
  for (const a of actions) {
    const o = reduce(s, a, teams);
    s = o.state;
    score.push(...(o.score ?? []));
  }
  return { s, score };
}

describe('tebak emoji', () => {
  it('petunjuk dihitung dari jawaban', () => {
    expect([1, 2, 3].map((n) => hintText(item('x'), n as 1 | 2 | 3))).toEqual(['Tokoh', 'O… M…', '2 kata']);
  });

  it('nilai turun sesuai petunjuk: +10, +7, +4, tetap +4', () => {
    const pts = [0, 1, 2, 3].map((h) => play(start(), [...Array(h).fill({ type: 'petunjuk' }), { type: 'benar', teamId: 'B' }]).score[0].points);
    expect(pts).toEqual([10, 7, 4, 4]);
  });

  it('tim yang salah tidak boleh menjawab lagi di soal itu', () => {
    const { s, score } = play(start(), [{ type: 'salah', teamId: 'A' }, { type: 'benar', teamId: 'A' }]);
    expect(s.phase).toBe('soal');
    expect(score).toEqual([]);
    expect(play(s, [{ type: 'benar', teamId: 'C' }]).score).toEqual([{ teamId: 'C', points: 10, reason: 'emoji.benar' }]);
  });

  it('semua tim salah → jawaban dibuka tanpa poin', () => {
    const { s } = play(start(), ['A', 'B', 'C'].map((teamId) => ({ type: 'salah', teamId }) as EmojiAction));
    expect(s).toMatchObject({ phase: 'dibuka', result: { teamId: null, points: 0 } });
  });

  it('salah ketuk Benar bisa dibatalkan; soal berikutnya mulai bersih', () => {
    const a = play(start(), [{ type: 'petunjuk' }, { type: 'salah', teamId: 'A' }, { type: 'benar', teamId: 'B' }, { type: 'batal' }]).s;
    expect(a).toMatchObject({ phase: 'soal', hints: 1, tried: ['A'], result: null });
    const b = play(a, [{ type: 'tidakAda' }, { type: 'lanjut' }]).s;
    expect(b).toMatchObject({ index: 1, hints: 0, tried: [], phase: 'soal' });
  });

  it('selesai setelah soal terakhir', () => {
    const { s } = play(start(), [{ type: 'lewati' }, { type: 'lewati' }, { type: 'tidakAda' }, { type: 'lanjut' }]);
    expect(s.phase).toBe('selesai');
  });
});
