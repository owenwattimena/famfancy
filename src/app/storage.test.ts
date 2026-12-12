import { describe, expect, it } from 'vitest';
import { createStorage, type KV } from './storage';

function memoryKV(): KV & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe('storage', () => {
  it('menulis dan membaca JSON', () => {
    const s = createStorage(memoryKV());
    s.write('ff:x', { a: 1 });
    expect(s.read('ff:x', null)).toEqual({ a: 1 });
  });

  it('memakai nilai cadangan kalau data rusak atau tidak ada', () => {
    const kv = memoryKV();
    kv.setItem('ff:x', '{rusak');
    const s = createStorage(kv);
    expect(s.read('ff:x', 'cadangan')).toBe('cadangan');
    expect(s.read('ff:tidak-ada', 7)).toBe(7);
  });

  it('tetap jalan tanpa localStorage', () => {
    const s = createStorage(null);
    expect(s.write('ff:x', 1)).toBe(false);
    expect(s.read('ff:x', 0)).toBe(0);
  });

  it('tidak melempar error kalau penyimpanan penuh', () => {
    const kv = memoryKV();
    kv.setItem = () => {
      throw new Error('QuotaExceeded');
    };
    expect(createStorage(kv).write('ff:x', 1)).toBe(false);
  });

  it('menjalankan migrasi berurutan', () => {
    const s = createStorage(memoryKV());
    s.write('ff:active', { schema: 1, nama: 'a' });
    const hasil = s.readVersioned<{ schema: number; nama: string; baru: boolean; lagi: number }>('ff:active', 3, {
      1: (d) => ({ ...d, schema: 2, baru: true }),
      2: (d) => ({ ...d, schema: 3, lagi: 5 }),
    });
    expect(hasil).toEqual({ schema: 3, nama: 'a', baru: true, lagi: 5 });
  });

  it('mengembalikan null dan memberi tahu kalau migrasi tidak ada', () => {
    const s = createStorage(memoryKV());
    s.write('ff:active', { schema: 1 });
    let rusak: unknown = null;
    expect(s.readVersioned('ff:active', 3, {}, (raw) => (rusak = raw))).toBeNull();
    expect(rusak).toEqual({ schema: 1 });
  });

  it('menolak data dari versi aplikasi yang lebih baru', () => {
    const s = createStorage(memoryKV());
    s.write('ff:active', { schema: 9 });
    expect(s.readVersioned('ff:active', 1, {})).toBeNull();
  });
});
