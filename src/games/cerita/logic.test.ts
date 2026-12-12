import { describe, expect, it } from 'vitest';
import type { Player, Team } from '../../core/types';
import { bylineOf, DEFAULT_SETTINGS, init, reduce, storyText, visibleLines, type CeritaAction, type CeritaState } from './logic';

const teams: Team[] = [{ id: 'A', name: 'Betlehem', colorIndex: 0, unnamed: 2 }];
const players: Player[] = ['Rina', 'Dio', 'Opa'].map((name, i) => ({ id: `p${i}`, name, teamId: 'A', hasPhone: false }));
const items = ['a', 'b', 'c', 'd'].map((x) => ({ id: `c-${x}`, kalimat: `Pembuka ${x} yang cukup panjang.`, reviewed: false }));

function start(over: Partial<typeof DEFAULT_SETTINGS> = {}, p = players): CeritaState {
  const r = init(items, { ...DEFAULT_SETTINGS, ...over }, { season: 'natal', teams, players: p, seen: {}, seed: 7 });
  if (!r.ok) throw new Error(r.error);
  return r.state;
}
const play = (s: CeritaState, actions: CeritaAction[]) => actions.reduce((st, a) => reduce(st, a).state, s);
const tulis = (text: string): CeritaAction => ({ type: 'tulis', text, now: 0 });

describe('cerita bersama', () => {
  it('3 pilihan pembuka, semua pemain jadi penulis; tanpa nama → tim menulis bersama', () => {
    const s = start();
    expect(s.openers).toHaveLength(3);
    expect(s.writers.map((w) => w.name).sort()).toEqual(['Dio', 'Opa', 'Rina']);
    expect(start({}, []).writers).toEqual([{ id: 'A', name: 'Tim Betlehem' }]);
  });

  it('urutan penulis bisa diubah', () => {
    const s = start();
    const moved = play(s, [{ type: 'pindah', from: 0, to: 2 }]);
    expect(moved.writers[2]).toEqual(s.writers[0]);
  });

  it('pembuka terpilih jadi kalimat pertama dan dicatat sudah dipakai', () => {
    const s = play(start(), [{ type: 'gantiPembuka' }]);
    const o = reduce(s, { type: 'mulai', now: 0 });
    expect(o.state.lines).toEqual([{ author: null, text: s.openers[1].text }]);
    expect(o.used).toEqual([s.openers[1].id]);
  });

  it('satu kalimat per giliran dengan nama penulis; kosong ditolak; selesai → pembacaan', () => {
    let s = play(start(), [{ type: 'mulai', now: 0 }, tulis('   ')]);
    expect(s.turn).toBe(0);
    s = play(s, [tulis('Satu.'), { type: 'lewati', now: 0 }, tulis('Tiga.')]);
    expect(s.phase).toBe('baca');
    expect(s.lines.map((l) => l.author)).toEqual([null, s.writers[0].name, s.writers[2].name]);
  });

  it('hanya kalimat terakhir yang terlihat, kecuali diatur "semua"', () => {
    const s = play(start(), [{ type: 'mulai', now: 0 }, tulis('Satu.')]);
    expect(visibleLines(s).map((l) => l.text)).toEqual(['Satu.']);
    expect(visibleLines(play(start({ visible: 'semua' }), [{ type: 'mulai', now: 0 }, tulis('Satu.')]))).toHaveLength(2);
  });

  it('dua putaran: setiap penulis maju dua kali', () => {
    const s = play(start({ rounds: 2 }), [{ type: 'mulai', now: 0 }, ...Array(5).fill(tulis('x.'))]);
    expect(s.phase).toBe('menulis');
    expect(play(s, [tulis('akhir.')]).phase).toBe('baca');
  });

  it('hapus kalimat terakhir mundur satu giliran; pembuka tidak terhapus', () => {
    const s = play(start(), [{ type: 'mulai', now: 0 }, tulis('Satu.'), { type: 'hapusTerakhir', now: 0 }, { type: 'hapusTerakhir', now: 0 }]);
    expect(s.turn).toBe(0);
    expect(s.lines).toHaveLength(1);
  });

  it('pembacaan kalimat per kalimat lalu ke layar bagikan', () => {
    let s = play(start(), [{ type: 'mulai', now: 0 }, tulis('a.'), tulis('b.'), tulis('c.')]);
    s = play(s, [{ type: 'bacaLanjut' }, { type: 'bacaLanjut' }, { type: 'bacaMundur' }]);
    expect(s.readIndex).toBe(1);
    s = play(s, [{ type: 'bacaLanjut' }, { type: 'bacaLanjut' }, { type: 'bacaLanjut' }]);
    expect(s.phase).toBe('bagikan');
  });

  it('teks dan byline untuk dibagikan', () => {
    const lines = [{ author: null, text: 'Awal.' }, { author: 'Rina', text: 'Lalu.' }, { author: 'Dio', text: 'Akhir.' }];
    expect(storyText('Judul', lines)).toContain('Lalu. (Rina)');
    expect(bylineOf(lines)).toBe('oleh Rina dan Dio');
    const many = ['A', 'B', 'C', 'D', 'E', 'F'].map((author) => ({ author, text: '.' }));
    expect(bylineOf(many)).toBe('oleh A, B, C, dan 3 lainnya');
  });
});
