import { describe, expect, it } from 'vitest';
import { createTimer, displaySeconds, isUp, pauseTimer, remainingMs, startTimer } from './timer';

describe('timer', () => {
  it('berjalan dari jam, bukan dari hitungan', () => {
    const t = startTimer(createTimer(60_000), 1_000);
    expect(remainingMs(t, 31_000)).toBe(30_000);
    expect(displaySeconds(t, 31_000)).toBe(30);
  });

  it('tetap akurat walau lama tidak dilihat (aplikasi di latar belakang)', () => {
    const t = startTimer(createTimer(60_000), 0);
    expect(isUp(t, 500_000)).toBe(true);
    expect(remainingMs(t, 500_000)).toBe(0);
  });

  it('jeda menyimpan sisa, lanjut membuat jam selesai baru', () => {
    let t = startTimer(createTimer(60_000), 0);
    t = pauseTimer(t, 20_000);
    expect(remainingMs(t, 999_999)).toBe(40_000);
    t = startTimer(t, 100_000);
    expect(remainingMs(t, 110_000)).toBe(30_000);
  });

  it('mulai dua kali atau jeda dua kali tidak mengubah apa-apa', () => {
    const t = startTimer(createTimer(10_000), 0);
    expect(startTimer(t, 5_000)).toBe(t);
    const p = pauseTimer(t, 1_000);
    expect(pauseTimer(p, 9_000)).toBe(p);
  });

  it('angka tampil dibulatkan ke atas', () => {
    const t = startTimer(createTimer(10_000), 0);
    expect(displaySeconds(t, 9_001)).toBe(1);
    expect(displaySeconds(t, 10_000)).toBe(0);
  });
});
