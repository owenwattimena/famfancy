/**
 * Penyimpanan lokal (ARSITEKTUR §6). Semua kunci berawalan `ff:`.
 * Backend bisa diganti (untuk tes) lewat `createStorage`.
 * Gagal baca/tulis (mode privat, penyimpanan penuh) tidak pernah membuat aplikasi rusak.
 */

export interface KV {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const KEYS = {
  active: 'ff:active',
  archive: 'ff:archive',
  history: (season: string) => `ff:history:${season}`,
  stories: 'ff:stories',
  prefs: 'ff:prefs',
  reports: 'ff:reports',
  me: 'ff:me',
} as const;

export const ARCHIVE_MAX = 20;

/** Data yang punya versi format. Migrasi dijalankan berurutan dari versi lama ke terbaru. */
export type Versioned = { schema: number };
export type Migration = (old: any) => any;

export function createStorage(kv: KV | null) {
  function read<T>(key: string, fallback: T): T {
    try {
      const raw = kv?.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }
  function write(key: string, value: unknown): boolean {
    try {
      kv?.setItem(key, JSON.stringify(value));
      return !!kv;
    } catch {
      return false;
    }
  }
  function remove(key: string) {
    try {
      kv?.removeItem(key);
    } catch {
      /* abaikan */
    }
  }

  /**
   * Membaca data berversi. `migrations[n]` mengubah versi n menjadi n+1.
   * Kalau migrasi gagal, `onBroken` menerima data mentah (mis. untuk diarsipkan) dan hasilnya null.
   */
  function readVersioned<T extends Versioned>(
    key: string,
    current: number,
    migrations: Record<number, Migration>,
    onBroken?: (raw: unknown) => void,
  ): T | null {
    const raw = read<Versioned | null>(key, null);
    if (!raw || typeof raw.schema !== 'number') return null;
    let data: any = raw;
    try {
      while (data.schema < current) {
        const step = migrations[data.schema];
        if (!step) throw new Error(`Tidak ada migrasi dari versi ${data.schema}`);
        data = step(data);
      }
      if (data.schema !== current) throw new Error(`Versi ${data.schema} lebih baru dari aplikasi`);
      return data as T;
    } catch {
      onBroken?.(raw);
      return null;
    }
  }

  return { read, write, remove, readVersioned };
}

function browserKV(): KV | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export const storage = createStorage(browserKV());

export const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
