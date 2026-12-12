export type Season = 'natal' | 'paskah';

/** Mengganti tema warna (ARSITEKTUR §9): cukup atribut di <html>. */
export function applySeason(season: Season) {
  document.documentElement.dataset.season = season;
  const theme = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme || '#1F5E3B');
}
