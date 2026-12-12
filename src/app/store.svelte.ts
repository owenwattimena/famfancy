import { createSession, reduceSession, type SessionAction } from '../core/session';
import { SESSION_SCHEMA, type ScoreEvent, type Season, type Session } from '../core/types';
import { ARCHIVE_MAX, KEYS, newId, storage } from './storage';

/**
 * Lem antara core dan layar (ARSITEKTUR §3 app/). Menyimpan sesi aktif dalam $state,
 * menjalankan reducer lewat dispatch(), dan menyimpan otomatis ke localStorage.
 */

/** Migrasi format sesi. Kunci n = mengubah versi n menjadi n+1. Belum ada versi lama. */
const MIGRATIONS = {};

export const app = $state<{
  session: Session | null;
  /** Tab lain sedang membuka sesi ini: tab ini hanya bisa melihat. */
  readOnly: boolean;
  /** Poin terakhir untuk snackbar Batalkan. */
  lastScore: ScoreEvent | null;
}>({ session: null, readOnly: false, lastScore: null });

app.session = storage.readVersioned<Session>(KEYS.active, SESSION_SCHEMA, MIGRATIONS, (raw) => archiveRaw(raw));

// ---------- simpan otomatis ----------
let saveTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 300);
}
function flush() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = null;
  if (app.readOnly) return;
  if (app.session) storage.write(KEYS.active, $state.snapshot(app.session));
  else storage.remove(KEYS.active);
}
addEventListener('pagehide', flush);
addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());

// ---------- arsip ----------
export const loadArchive = () => storage.read<Session[]>(KEYS.archive, []);
function archiveRaw(raw: unknown) {
  const list = storage.read<unknown[]>(KEYS.archive, []);
  storage.write(KEYS.archive, [raw, ...list].slice(0, ARCHIVE_MAX));
}
function archive(s: Session) {
  archiveRaw($state.snapshot(s));
}

// ---------- aksi ----------
export function dispatch(action: SessionAction) {
  if (!app.session || app.readOnly) return;
  const next = reduceSession(app.session, action);
  if (next === app.session) return;
  app.session = next;
  scheduleSave();
}

/** Mulai sesi baru. Sesi lama yang belum selesai diarsipkan, tidak dihapus (USER-FLOW §2.1). */
export function newSession(season: Season) {
  if (app.readOnly) return;
  // Sesi yang masih di tahap persiapan (belum ada tim) tidak perlu diarsipkan.
  if (app.session && app.session.phase !== 'persiapan') archive(app.session);
  app.session = createSession(newId(), season, Date.now());
  app.lastScore = null;
  flush();
}

/** Selesai: kunci sesi, simpan ke arsip, kosongkan sesi aktif. */
export function closeSession() {
  if (!app.session || app.readOnly) return;
  if (app.session.phase !== 'selesai') dispatch({ type: 'finish', now: Date.now() });
  archive(app.session);
  app.session = null;
  app.lastScore = null;
  flush();
}

/** "Main lagi": tim dan pemain sama, skor nol. */
export function playAgain() {
  if (!app.session || app.readOnly) return;
  const old = app.session;
  if (old.phase !== 'selesai') dispatch({ type: 'finish', now: Date.now() });
  archive(app.session);
  const fresh = createSession(newId(), old.season, Date.now());
  app.session = reduceSession(
    reduceSession(
      { ...fresh, device: old.device, mode: old.mode, scoring: old.scoring },
      { type: 'setTeams', teams: old.teams, players: old.players },
    ),
    { type: 'beginPlay' },
  );
  app.lastScore = null;
  flush();
}

// ---------- skor ----------
let undoTimer: ReturnType<typeof setTimeout> | null = null;
export const UNDO_MS = 5000;

/** Catat poin dan tampilkan snackbar Batalkan selama 5 detik. Mengembalikan id catatan (atau null). */
export function addPoints(teamId: string, points: number, reason: string, gameRunId: string | null): string | null {
  const event: ScoreEvent = { id: newId(), gameRunId, teamId, points, reason, at: Date.now() };
  dispatch({ type: 'score', event });
  if (!app.session?.log.some((e) => e.id === event.id)) return null;
  app.lastScore = event;
  if (undoTimer) clearTimeout(undoTimer);
  undoTimer = setTimeout(() => (app.lastScore = null), UNDO_MS);
  return event.id;
}

/** Hapus satu catatan poin tertentu (mis. saat game membatalkan "Kunci jawaban"). */
export function removePoints(id: string) {
  dispatch({ type: 'undoScore', id });
  if (app.lastScore?.id === id) app.lastScore = null;
}

export function undoLastScore() {
  if (app.lastScore) dispatch({ type: 'undoScore', id: app.lastScore.id });
  app.lastScore = null;
}

// ---------- satu tab (USER-FLOW §7.1) ----------
// Tab yang dibuka belakangan menjadi hanya-baca, supaya dua tab tidak saling menimpa skor.
try {
  const channel = new BroadcastChannel('ff');
  channel.onmessage = (e) => {
    if (e.data === 'hello' && !app.readOnly) channel.postMessage('taken');
    if (e.data === 'taken') app.readOnly = true;
  };
  channel.postMessage('hello');
} catch {
  /* browser lama tanpa BroadcastChannel: tidak ada kunci */
}
