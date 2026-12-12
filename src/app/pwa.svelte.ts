import { registerSW } from 'virtual:pwa-register';

/**
 * Versi baru tidak dipasang otomatis. Banner hanya ditampilkan di Beranda dan Pilih game,
 * tidak pernah di tengah game (ARSITEKTUR §12).
 */
export const pwa = $state({ updateReady: false, offlineReady: false });

const update = registerSW({
  onNeedRefresh: () => (pwa.updateReady = true),
  onOfflineReady: () => (pwa.offlineReady = true),
});

export const applyUpdate = () => update(true);
