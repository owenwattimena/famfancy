import { describe, expect, it } from 'vitest';
import { parseHash, toHash, type Route } from './route';

describe('route', () => {
  it.each<[string, Route]>([
    ['', { name: 'beranda' }],
    ['#/', { name: 'beranda' }],
    ['#/tidak-dikenal', { name: 'beranda' }],
    ['#/baru/tim', { name: 'baru', step: 'tim' }],
    ['#/baru', { name: 'baru', step: 'musim' }],
    ['#/baru/aneh', { name: 'baru', step: 'musim' }],
    ['#/main', { name: 'main' }],
    ['#/main/kuis', { name: 'main', game: 'kuis' }],
    ['#/j/kdlr', { name: 'gabung', code: 'KDLR' }],
    ['#/pengaturan', { name: 'pengaturan' }],
  ])('membaca %s', (hash, route) => {
    expect(parseHash(hash)).toEqual(route);
  });

  it('bolak-balik toHash → parseHash', () => {
    const routes: Route[] = [
      { name: 'beranda' },
      { name: 'baru', step: 'perangkat' },
      { name: 'main', game: 'siapakah-aku' },
      { name: 'gabung', code: 'KDLR' },
      { name: 'cetak-bingo' },
    ];
    for (const r of routes) expect(parseHash(toHash(r))).toEqual(r);
  });
});
