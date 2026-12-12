import { describe, expect, it } from 'vitest';
import { pickFresh } from './history';
import { mulberry32 } from './random';

const ids = ['a', 'b', 'c', 'd', 'e'];

describe('pickFresh', () => {
  it('mendahulukan item yang belum pernah keluar', () => {
    const hasil = pickFresh(ids, 3, { a: 1, b: 2 }, mulberry32(1));
    expect([...hasil].sort()).toEqual(['c', 'd', 'e']);
  });

  it('kalau kurang, ambil yang paling lama keluar', () => {
    const hasil = pickFresh(ids, 4, { a: 100, b: 5, c: 50 }, mulberry32(1));
    expect(hasil.slice(0, 2).sort()).toEqual(['d', 'e']);
    expect(hasil.slice(2)).toEqual(['b', 'c']);
  });

  it('tidak pernah mengembalikan lebih dari yang ada', () => {
    expect(pickFresh(ids, 99, {}, mulberry32(3))).toHaveLength(5);
  });
});
