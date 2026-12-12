/**
 * Timer berbasis jam (ARSITEKTUR §7.1). Disimpan sebagai `endsAt`, bukan sisa detik yang dikurangi,
 * jadi tetap akurat walau aplikasi sempat di latar belakang. Waktu `now` selalu dimasukkan dari luar.
 */
export interface Timer {
  durationMs: number;
  /** Saat berjalan: jam selesai. Saat dijeda/belum mulai: null. */
  endsAt: number | null;
  /** Sisa waktu saat dijeda atau belum mulai. */
  remainingMs: number;
}

export const createTimer = (durationMs: number): Timer => ({ durationMs, endsAt: null, remainingMs: durationMs });

export const startTimer = (t: Timer, now: number): Timer =>
  t.endsAt !== null ? t : { ...t, endsAt: now + t.remainingMs };

export const pauseTimer = (t: Timer, now: number): Timer =>
  t.endsAt === null ? t : { ...t, endsAt: null, remainingMs: Math.max(0, t.endsAt - now) };

export const resetTimer = (t: Timer): Timer => createTimer(t.durationMs);

export const remainingMs = (t: Timer, now: number) => (t.endsAt === null ? t.remainingMs : Math.max(0, t.endsAt - now));

export const isRunning = (t: Timer) => t.endsAt !== null;
export const isUp = (t: Timer, now: number) => remainingMs(t, now) === 0;

/** Detik yang ditampilkan: dibulatkan ke atas, jadi "1" tampil sampai benar-benar habis. */
export const displaySeconds = (t: Timer, now: number) => Math.ceil(remainingMs(t, now) / 1000);
