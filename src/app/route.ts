/**
 * Hash routing (ARSITEKTUR §10). Aman di GitHub Pages tanpa pengaturan 404.
 * Fungsi murni di sini supaya bisa dites; state Svelte ada di router.svelte.ts.
 */
export type Route =
  | { name: 'beranda' }
  | { name: 'baru'; step: 'musim' | 'perangkat' | 'tim' | 'mode' }
  | { name: 'ruang' }
  | { name: 'main'; game?: string }
  | { name: 'hasil' }
  | { name: 'cetak-bingo' }
  | { name: 'cerita' }
  | { name: 'riwayat' }
  | { name: 'pengaturan' }
  | { name: 'review' }
  | { name: 'gabung'; code: string };

const STEPS = ['musim', 'perangkat', 'tim', 'mode'] as const;
const SIMPLE = ['ruang', 'hasil', 'cetak-bingo', 'cerita', 'riwayat', 'pengaturan', 'review'] as const;

export function parseHash(hash: string): Route {
  const [name = '', param] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  if (name === 'baru') {
    const step = (STEPS as readonly string[]).includes(param ?? '') ? (param as (typeof STEPS)[number]) : 'musim';
    return { name: 'baru', step };
  }
  if (name === 'main') return param ? { name: 'main', game: param } : { name: 'main' };
  if (name === 'j' && param) return { name: 'gabung', code: param.toUpperCase() };
  if ((SIMPLE as readonly string[]).includes(name)) return { name: name as (typeof SIMPLE)[number] };
  return { name: 'beranda' };
}

export function toHash(r: Route): string {
  switch (r.name) {
    case 'beranda':
      return '#/';
    case 'baru':
      return `#/baru/${r.step}`;
    case 'main':
      return r.game ? `#/main/${encodeURIComponent(r.game)}` : '#/main';
    case 'gabung':
      return `#/j/${encodeURIComponent(r.code)}`;
    default:
      return `#/${r.name}`;
  }
}
