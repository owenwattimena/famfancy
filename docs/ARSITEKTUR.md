# Arsitektur: FamFancy

> Versi 0.1 · 12 Desember 2026 · Status: **draf, menunggu review Owen**
> Dasar: [PRD.md](PRD.md) v0.2, [USER-FLOW.md](USER-FLOW.md), [design/index.html](../design/index.html). Fase 5 dari 7.

Dokumen ini menjelaskan bagaimana aplikasi disusun: folder, data, cara game dipasang, cara HP saling bicara, dan cara diuji. Tujuannya supaya Fase 6 (implementasi) tinggal mengisi, bukan memutuskan ulang.

---

## 1. Prinsip
1. **Logika murni terpisah dari layar.** Semua aturan game (skor, giliran, siapa menang) ada di fungsi TypeScript biasa tanpa Svelte, sehingga bisa dites tanpa browser. Mirip memisahkan *service* dari *controller/view* di Laravel.
2. **Satu sumber kebenaran: perangkat host.** Skor, sesi, dan keadaan game hanya diubah oleh host. HP pemain hanya mengirim aksi.
3. **Skor adalah catatan, bukan angka.** Setiap poin disimpan sebagai `ScoreEvent`. Total dihitung dari catatan, jadi Batalkan = hapus satu catatan.
4. **Game dipasang lewat registry.** Menambah game = menambah satu folder dan satu baris di registry. Inti aplikasi tidak berubah.
5. **Musim = data.** Natal dan Paskah hanya berbeda di file konten dan token warna. Kalau Paskah butuh `if (season === 'paskah')` di kode, rancangannya salah.
6. **Offline dulu.** Mode Satu HP tidak pernah menyentuh jaringan. Kode Supabase baru dimuat saat mode HP dipilih.

---

## 2. Stack
Sama dengan Dua Cerita supaya pola dan komponennya bisa dipakai ulang.

| Bagian | Pilihan | Catatan |
|---|---|---|
| Build | Vite 8 | |
| UI | Svelte 5 (runes: `$state`, `$derived`) | |
| Bahasa | TypeScript strict | |
| Validasi konten | Zod 4 | |
| Tes | Vitest (unit) + Playwright (e2e) | Playwright baru di FamFancy |
| PWA | vite-plugin-pwa | precache semua konten dan font |
| Realtime | @supabase/supabase-js (Realtime broadcast + presence) | **dimuat lazy**, hanya di mode HP |
| QR | qrcode | sama dengan Dua Cerita |
| Font | @fontsource/fraunces, @fontsource/nunito | di-host sendiri, supaya offline |
| Deploy | GitHub Actions → GitHub Pages | `owenwattimena.github.io/famfancy/` |

Tidak memakai router library, state library, atau UI kit. Hash routing sederhana seperti Dua Cerita sudah cukup.

---

## 3. Struktur folder
```
famfancy/
├─ docs/                         PRD, USER-FLOW, ARSITEKTUR, SESSION-NOTES
├─ design/index.html             katalog desain (Fase 4)
├─ public/
│  ├─ sounds/                    bunyi pendek (benar, waktu habis, lonceng) .mp3 kecil
│  └─ icons/                     ikon PWA
├─ src/
│  ├─ main.ts
│  ├─ App.svelte                 memilih layar dari router
│  ├─ styles/
│  │  ├─ tokens.css              token umum (ukuran, radius, warna tim, warna opsi)
│  │  ├─ season-natal.css        token warna musim Natal  ([data-season="natal"])
│  │  ├─ season-paskah.css       token warna musim Paskah
│  │  └─ print.css               kartu bingo cetak
│  │
│  ├─ core/                      ← logika murni, TANPA Svelte
│  │  ├─ types.ts                Session, Team, Player, ScoreEvent, GameRun
│  │  ├─ session.ts              reducer sesi (tambah tim, mulai game, catat poin, batalkan…)
│  │  ├─ scoring.ts              total, peringkat, rekap per game, target mode Bersama
│  │  ├─ turns.ts                giliran tim & giliran pemain dalam tim
│  │  ├─ timer.ts                timer berbasis jam (endsAt), jeda/lanjut
│  │  ├─ random.ts               PRNG ber-seed (mulberry32) + shuffle
│  │  ├─ history.ts              item yang sudah keluar (soal tidak berulang)
│  │  └─ *.test.ts
│  │
│  ├─ games/                     ← satu folder per game
│  │  ├─ registry.ts             daftar semua GameDefinition
│  │  ├─ types.ts                kontrak GameDefinition (§5)
│  │  ├─ kuis/
│  │  │  ├─ logic.ts             state, aksi, reducer, skor (murni)
│  │  │  ├─ logic.test.ts
│  │  │  ├─ HostScreen.svelte    layar host (H-20…H-23)
│  │  │  └─ PlayerScreen.svelte  layar HP pemain (P-20…P-22)
│  │  ├─ peragakan/   (logic, HostScreen)
│  │  ├─ siapakah-aku/
│  │  ├─ emoji/       (+ PlayerScreen)
│  │  ├─ bingo/       (+ PlayerScreen, card.ts = pembuat kartu dari seed, PrintSheet.svelte)
│  │  ├─ gambar/
│  │  └─ cerita/      (+ PlayerScreen, shareImage.ts)
│  │
│  ├─ content/
│  │  ├─ schema.ts               skema Zod semua jenis item
│  │  ├─ seasons.ts              daftar musim: id, nama, nama tim default, status (siap/segera)
│  │  ├─ load.ts                 memuat paket musim (import dinamis per musim)
│  │  ├─ content.test.ts         validasi semua file konten
│  │  ├─ natal/
│  │  │  ├─ kuis.json  peragakan.json  siapakah-aku.json  emoji.json
│  │  │  ├─ bingo.json  gambar.json  cerita.json
│  │  │  └─ season.json          nama tim, kalimat ucapan, sebutan hangat
│  │  └─ paskah/                 (struktur sama)
│  │
│  ├─ realtime/                  ← hanya dimuat di mode HP
│  │  ├─ protocol.ts             tipe pesan & nomor versi protokol
│  │  ├─ hostRoom.svelte.ts      sisi host: buat ruang, terima aksi, siarkan tampilan
│  │  ├─ playerRoom.svelte.ts    sisi pemain: gabung, kirim aksi, terima tampilan
│  │  ├─ roomCode.ts             kode 4 huruf, cek konfigurasi (dari Dua Cerita)
│  │  └─ *.test.ts               dengan channel palsu (tanpa jaringan)
│  │
│  ├─ app/                       ← lem antara core dan UI
│  │  ├─ store.svelte.ts         sesi aktif dalam $state, dispatch(), simpan otomatis
│  │  ├─ storage.ts              localStorage + migrasi versi + kunci satu tab
│  │  ├─ router.svelte.ts        hash routing (dari Dua Cerita)
│  │  ├─ wakeLock.ts  sound.ts  share.ts
│  │
│  ├─ components/                komponen UI bersama
│  │  ├─ ScoreBar  ScoreSheet  PauseCurtain  UndoSnackbar  Timer
│  │  ├─ SecretGate (layar "Jangan diintip" + tombol tahan)  HoldButton
│  │  ├─ HowToPlay  GameScore  Confetti  TeamChip  OptionButton  Qr
│  │
│  └─ screens/                   layar di luar game (H-01…H-07, H-90, H-95, P-01…P-04)
│
├─ e2e/                          tes Playwright (host + pemain dalam dua browser)
├─ .github/workflows/
│  ├─ deploy.yml                 build + tes + deploy ke Pages
│  └─ keep-alive.yml             ping Supabase mingguan (lihat §11.4)
└─ vite.config.ts  tsconfig*.json  playwright.config.ts  package.json
```

---

## 4. Model data inti
```ts
// core/types.ts
type Season = 'natal' | 'paskah';
type DeviceMode = 'host' | 'hp';
type PlayMode = 'tim' | 'bersama';
type GameId = 'kuis' | 'peragakan' | 'siapakah-aku' | 'emoji' | 'bingo' | 'gambar' | 'cerita';

interface Player {
  id: string;            // acak; di mode HP = id dari HP pemain
  name: string;
  teamId: string;
  hasPhone: boolean;     // false = pemain tanpa HP (ditambah host)
}
interface Team { id: string; name: string; colorIndex: 0|1|2|3|4|5 } // warna & simbol dari indeks

interface ScoreEvent {
  id: string;
  gameRunId: string;
  teamId: string;
  points: number;        // boleh negatif (petunjuk −5, koreksi manual)
  reason: string;        // 'kuis.benar' | 'kuis.lempar' | 'manual' | …
  at: number;            // epoch ms
}

interface GameRun {
  id: string;
  gameId: GameId;
  settings: unknown;     // pengaturan game (divalidasi oleh game itu)
  state: unknown;        // state game yang sedang berjalan (milik modul game)
  status: 'jalan' | 'selesai';
  startedAt: number;
}

interface Session {
  schema: 1;             // versi format, untuk migrasi localStorage
  id: string;
  season: Season;
  device: DeviceMode;
  mode: PlayMode;
  players: Player[];
  teams: Team[];
  scoring: Record<string, number>;   // nilai poin yang bisa diubah host
  runs: GameRun[];
  log: ScoreEvent[];
  bersamaTarget?: number;
  roomCode?: string;
  startedAt: number;
  endedAt?: number;
  awards?: Record<string, string>;   // teamId → sebutan hangat
}
```
- **Total skor tim** = jumlah `points` di `log` untuk tim itu (`scoring.ts`).
- **Batalkan** = hapus `ScoreEvent` terakhir. **Koreksi manual** = tambah `ScoreEvent` dengan `reason: 'manual'`.
- **Mode Satu HP → mode HP di tengah sesi** (atau sebaliknya) hanya mengubah `device`. Skor tidak tersentuh.

---

## 5. Kontrak modul game
Setiap game mengekspor satu `GameDefinition`. Inti aplikasi tidak tahu isi game, hanya memanggil fungsi-fungsi ini.

```ts
// games/types.ts
interface GameDefinition<S, A, Settings, PlayerView = never, PlayerAction = never> {
  id: GameId;
  meta: { icon: string; minutes: [number, number]; idealPlayers: string; vibe: 'tenang'|'seru'|'heboh'|'hangat';
          supportsPhones: boolean; scored: boolean };

  defaultSettings: Settings;
  settingsSchema: ZodType<Settings>;

  /** Membuat state awal. ctx berisi tim, pemain, konten musim, riwayat item, seed. */
  init(settings: Settings, ctx: GameContext): S;

  /** Satu-satunya cara mengubah state. Murni: tanpa Date.now(), tanpa Math.random(). */
  reduce(state: S, action: A, ctx: GameContext): { state: S; score?: NewScore[]; usedItems?: string[] };

  isFinished(state: S): boolean;

  // ---- hanya untuk game dengan supportsPhones ----
  /** Apa yang boleh dilihat HP pemain. TIDAK boleh berisi jawaban sebelum dibuka. */
  playerView?(state: S, ctx: GameContext): PlayerView;
  /** Mengubah aksi dari HP pemain menjadi aksi game (atau menolaknya). */
  fromPlayer?(state: S, playerId: string, action: PlayerAction, receivedAt: number): A | null;

  HostScreen: Component;          // Svelte
  PlayerScreen?: Component;
}
```

Hal-hal penting:
- **Waktu dan acak masuk lewat aksi**, bukan dipanggil di dalam reducer. Contoh: aksi `{ type: 'mulai', now: 1734567890000, seed: 42 }`. Dengan begitu reducer selalu menghasilkan hasil yang sama untuk masukan yang sama, mudah dites, dan aman diputar ulang.
- **Reducer mengembalikan poin, bukan menulis skor sendiri.** `app/store` yang menambahkan `ScoreEvent` ke `log`. Jadi semua poin lewat satu pintu dan pasti bisa dibatalkan.
- **`usedItems`** dicatat ke riwayat soal (soal tidak berulang).
- Game fisik (Peragakan, Siapakah Aku, Gambar) tidak punya `playerView`. Di mode HP, HP pemain otomatis menampilkan P-04 "Lihat ke depan!".

### Contoh: alur Kuis mode HP
```
host: dispatch({type:'tampilkanSoal', now})         → state.fase = 'menjawab', endsAt
HP:   kirim {type:'jawab', pilihan:1}
host: fromPlayer(...) → {type:'jawabPemain', playerId, pilihan:1, at:receivedAt}
host: reduce → state.jawaban[playerId] = 1            (jawaban setelah endsAt+500ms ditolak)
host: dispatch({type:'buka'}) → hitung skor per tim  → score: [{teamId, points: 8}, …]
host: playerView → {fase:'dibuka', benar:1, jumlahPerOpsi, poinTim}
```

---

## 6. Penyimpanan lokal
| Kunci localStorage | Isi |
|---|---|
| `ff:active` | sesi yang sedang berjalan (`Session`) |
| `ff:archive` | sesi lama (riwayat, maks. 20, yang lama dibuang) |
| `ff:history:<season>` | id item yang sudah keluar + waktu terakhir keluar |
| `ff:stories` | cerita tersimpan |
| `ff:prefs` | suara, ukuran teks, animasi, nilai poin |
| `ff:reports` | soal yang dilaporkan 🚩 |
| `ff:me` | (HP pemain) id dan nama pemain, untuk masuk lagi |

- **Simpan otomatis** setiap kali sesi berubah (dengan jeda 300 ms supaya tidak terlalu sering).
- **Migrasi**: `Session.schema` dibaca saat memuat. Kalau versinya lama, dijalankan fungsi migrasi berurutan. Kalau gagal, sesi diarsipkan apa adanya dan tidak membuat aplikasi rusak.
- **Satu tab**: `BroadcastChannel('ff')` dipakai untuk mendeteksi tab lain yang membuka sesi yang sama. Tab kedua jadi hanya-baca (USER-FLOW §7.1).
- **Lanjut setelah HP mati**: state game disimpan, tapi saat dimuat ulang, game kembali ke awal ronde yang sedang berjalan (`resumeRound`), bukan ke tengah timer.

---

## 7. Hal teknis bersama

### 7.1 Timer
- Disimpan sebagai `endsAt` (jam), bukan "sisa detik" yang dikurangi tiap detik. Jadi tetap akurat walau aplikasi sempat di latar belakang.
- Jeda menyimpan `remainingMs`. Lanjut membuat `endsAt` baru.
- Tampilan detik dihitung di UI dengan `requestAnimationFrame`. Reducer tidak pernah berjalan per detik.

### 7.2 Acak ber-seed
- `core/random.ts`: mulberry32 + Fisher–Yates shuffle. Semua pengacakan (urutan soal, pembagian tim, kartu bingo) memakai seed yang disimpan di state, sehingga bisa diulang dan dites.
- **Kartu bingo**: `card(seed = hash(kodeCetak + nomorKartu), daftarKata)`.
  - Kode cetak (`NTL-3F9K`) = awalan musim + 4 karakter **hash isi `bingo.json`** saat dicetak. Aplikasi menyimpan daftar kata lama per hash, jadi pemeriksaan tetap benar walau konten diperbarui.
  - Mode HP: `seed = hash(sessionId + playerId)`. Host dan HP pemain menghitung kartu yang sama tanpa mengirim kartunya.
  - Tes "kartu emas": beberapa kode + nomor kartu dengan hasil yang dikunci. Kalau algoritma tidak sengaja berubah, tes gagal.

### 7.3 Riwayat soal
- Saat game mulai, item dipilih dengan urutan: belum pernah keluar → paling lama keluar. Diacak di dalam kelompok yang sama.
- Disimpan per musim, bukan per sesi, supaya acara berikutnya dapat soal berbeda.

### 7.4 Layar, suara, berbagi
- **Wake Lock**: diminta saat game mulai, dilepas saat kembali ke Pilih game. Diminta ulang saat tab kembali terlihat (browser melepasnya otomatis).
- **Suara**: Web Audio, file kecil dimuat sekali. Browser HP mewajibkan sentuhan dulu, jadi suara "dibuka" saat host menekan Mulai main.
- **Bagikan gambar**: canvas → PNG → Web Share API, dengan fallback unduh. Pola dari `dua-cerita/src/lib/shareImage.ts`.
- **Cetak bingo**: halaman khusus + `print.css` (`@page A4`, 4 kartu per halaman). Tanpa library PDF.

---

## 8. Konten

### 8.1 Bentuk item
Semua item punya bagian umum, lalu bagian khusus per game.
```ts
// content/schema.ts (ringkas)
const Base = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),        // stabil, tidak pernah diganti
  label: z.enum(['alkitab', 'tradisi', 'umum']),
  ref: z.string().optional(),                   // "Luk 2:7" — wajib kalau label alkitab
  noPlay: z.boolean().default(false),           // hanya boleh di kuis
  level: z.enum(['anak', 'mudah', 'sedang', 'sulit', 'umum']).optional(),
}).refine(i => i.label !== 'alkitab' || !!i.ref, 'Item alkitab wajib punya ref');

const KuisItem = Base.extend({
  soal: z.string(), opsi: z.array(z.string()).length(4), benar: z.number().int().min(0).max(3),
  pembahasan: z.string(),
});
const EmojiItem = Base.extend({ emoji: z.string(), jawaban: z.string(), pengecoh: z.array(z.string()).length(3),
  petunjuk: z.object({ kategori: z.string() }), pembahasan: z.string() });
const KataItem = Base.extend({ kata: z.string(), emoji: z.string().optional() }); // peragakan & gambar
const TokohItem = Base.extend({ nama: z.string(), emoji: z.string(), petunjuk: z.array(z.string()).length(3), penjelasan: z.string() });
const BingoWord = z.object({ id: z.string(), kata: z.string().max(14), emoji: z.string().optional() });
const Pembuka = z.object({ id: z.string(), kalimat: z.string() });
```

### 8.2 Tes konten (`content.test.ts`)
Dijalankan di CI. Kalau gagal, deploy batal.
- Semua file lolos skema Zod.
- Item `alkitab` punya `ref`, dan format `ref` valid (nama kitab dari daftar singkatan TB, misalnya `Mat`, `Luk`, `Yes`, `Mi`).
- `id` unik di seluruh musim.
- Tidak ada item `noPlay` di peragakan, gambar, emoji, dan bingo.
- Kuis: 4 opsi berbeda, `benar` menunjuk opsi yang ada. Emoji: jawaban tidak sama dengan pengecoh.
- Level Anak di peragakan dan gambar wajib punya `emoji`.
- Bingo: minimal 24 kata unik, panjang kata ≤ 14 huruf (muat di kotak).
- Daftar "salah kaprah" (§5 PRD) sebagai tes teks sederhana: misalnya pembahasan yang memuat "tiga orang Majus" atau "malaikat bernyanyi" akan ditandai.
- Laporan jumlah item per game/level dibandingkan target PRD §15 (peringatan, bukan gagal).

### 8.3 Alur kerja review konten
1. Claude menulis draf satu game ke file JSON.
2. `npm run content:review` menghasilkan **halaman HTML sederhana** (atau Markdown) berisi semua item dengan ayatnya, supaya Owen bisa membaca dan mencentang tanpa membuka JSON.
3. Owen menandai yang perlu diubah. Setelah diperbaiki, item diberi `reviewed: true`.
4. Build produksi hanya menyertakan item `reviewed: true` (item draf tetap tampil di mode dev).

---

## 9. Musim dan tema
- `content/seasons.ts` berisi daftar musim:
  ```ts
  { id: 'natal', nama: 'Natal', status: 'siap', emoji: '🎄⭐' }
  { id: 'paskah', nama: 'Paskah', status: 'segera', emoji: '🌿🌅' }
  ```
- `season.json` per musim: nama tim default (6), kalimat ucapan, daftar sebutan hangat.
- Warna: `<html data-season="natal">` + `season-natal.css`, persis seperti katalog desain. Komponen hanya memakai variabel (`var(--primary)`), tidak pernah warna musim langsung.
- Konten dimuat dengan `import()` per musim, jadi bundle awal tidak memuat dua musim sekaligus. Semuanya tetap di-precache PWA.
- **Menambah musim** (misalnya Pentakosta) = 1 file CSS + 1 folder konten + 1 baris di `seasons.ts`.

---

## 10. Routing
Hash routing (aman di GitHub Pages tanpa pengaturan 404), dari Dua Cerita.

| Route | Layar |
|---|---|
| `#/` | Beranda (H-01) |
| `#/baru/musim` · `#/baru/perangkat` · `#/baru/tim` · `#/baru/mode` | persiapan (H-02…H-05) |
| `#/ruang` | ruang & QR (H-07) |
| `#/main` | Pilih game (H-06) |
| `#/main/<gameId>` | game berjalan (layar diatur modul game) |
| `#/hasil` | hasil akhir (H-90) |
| `#/cetak-bingo` · `#/cerita` · `#/riwayat` · `#/pengaturan` | menu |
| `#/j/KDLR` | **HP pemain**: tautan dari QR (P-01…) |

Di dalam game, langkah (soal 3, buka jawaban, dan seterusnya) **bukan** route. Itu bagian dari state game, supaya tombol Kembali browser tidak membuat game kacau. Tombol Kembali di dalam game memunculkan konfirmasi "Keluar dari game?".

---

## 11. Realtime (mode HP)

### 11.1 Gambaran
```
                  Supabase Realtime, channel "ff:KDLR"
   ┌──────────────┐  broadcast 'view' (rev, tampilan publik)  ┌──────────┐
   │ Perangkat    │ ────────────────────────────────────────▶ │ HP Rina  │
   │ host         │ ◀──────────────────────────────────────── │          │
   │ (Session +   │  broadcast 'intent' (playerId, seq, aksi)  └──────────┘
   │  reducer)    │                                             ┌──────────┐
   └──────────────┘ ◀──── presence (siapa tersambung) ────────▶ │ HP Dio   │
                                                                └──────────┘
```
- **Broadcast + presence saja, tanpa tabel database.** Sama dengan Dua Cerita.
- Supabase hanya meneruskan pesan. Tidak ada yang disimpan di server.

### 11.2 Perbedaan dengan Dua Cerita
| | Dua Cerita | FamFancy |
|---|---|---|
| Host | pemain paling awal, bisa pindah | **tetap**: perangkat yang membuat ruang. Kalau host hilang, HP pemain menunggu, tidak mengambil alih |
| Yang disiarkan | seluruh sesi | **hanya `playerView`** (tampilan publik). Jawaban benar, kata rahasia, dan skor detail tidak pernah dikirim sebelum waktunya |
| Pemain | maks. 8 | sampai 30 |
| Aksi pemain | event reducer langsung | aksi kecil (`jawab`, `bingo`, `kalimat`) yang diterjemahkan host lewat `fromPlayer` |

### 11.3 Protokol
```ts
// realtime/protocol.ts
const PROTOCOL = 1;

// host → semua
type ViewMsg = {
  v: typeof PROTOCOL; rev: number;
  session: { season; mode; teams: {id,name,colorIndex,score}[]; players: {id,name,teamId}[] };
  screen: 'lobi' | 'antar-game' | 'game-fisik' | 'game' | 'jeda' | 'hasil';
  game?: { id: GameId; view: unknown };          // hasil playerView()
  acks: Record<string, number>;                  // seq terakhir yang diproses per pemain
  notices?: { to: string; text: string }[];      // pesan untuk satu pemain ("Belum, cek lagi ya")
  endsAt?: number; hostNow: number;              // untuk menyamakan jam timer
};

// pemain → host
type IntentMsg = { v; playerId: string; name: string; events: { seq: number; a: PlayerAction | JoinAction }[] };
type JoinAction = { type: 'gabung'; name: string; teamId?: string } | { type: 'gantiNama'; name: string };
```
- **Aksi pasti sampai, tepat sekali**: setiap aksi pemain bernomor urut (`seq`). Pemain mengirim ulang aksi yang belum di-ack setiap 2 detik. Host mengabaikan `seq` yang sudah diproses. Pola ini dari Dua Cerita.
- **Batas waktu jawaban**: host mencatat `receivedAt` dengan jamnya sendiri. Jawaban diterima kalau `receivedAt ≤ endsAt + 500 ms`.
- **Timer di HP pemain**: `hostNow` dipakai untuk menghitung selisih jam HP pemain dengan host, supaya hitungan mundur di semua HP sama.
- **Masuk lagi**: HP pemain menyimpan `ff:me` (id + nama). Saat tersambung lagi, host mengenali id yang sama dan mengirim `view` terbaru.
- **Versi protokol**: kalau `v` berbeda (misalnya pemain masih memakai versi lama dari cache), HP pemain menampilkan "Muat ulang halaman" dan otomatis memperbarui.
- **Ukuran pesan**: `view` dijaga kecil (di bawah ±10 KB). Tidak ada konten soal yang tidak dibutuhkan layar saat itu.

### 11.4 Supabase
- **Project baru** khusus FamFancy. Hanya fitur Realtime yang dipakai. Tidak ada tabel, tidak ada auth.
- Kunci `anon` disimpan di GitHub Secrets (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) dan ikut di-build. Kunci ini memang publik, karena tidak membuka data apa pun.
- **Batas paket gratis**: sekitar 200 koneksi realtime serentak. Satu acara paling banyak sekitar 30. Cukup.
- **Risiko project dijeda**: project gratis yang tidak dipakai sekitar 1 minggu bisa dijeda otomatis, dan mode HP gagal tepat saat acara. Mitigasinya:
  - `keep-alive.yml`: GitHub Actions membuka koneksi kecil seminggu dua kali.
  - Di aplikasi: kalau koneksi gagal, pesan jelas "Mode HP sedang tidak tersedia. Main dengan Satu HP?" dengan satu ketukan untuk pindah.
- **Keamanan**: ruang tidak berisi data pribadi selain nama panggilan. Kode ruang acak 4 huruf (32⁴ ≈ 1 juta kombinasi) dan hanya hidup selama acara. Host bisa mengeluarkan pemain yang tidak dikenal.

---

## 12. PWA dan pembaruan
- vite-plugin-pwa dengan `registerType: 'prompt'`.
- **Precache**: semua JS/CSS, semua konten musim yang siap, font, bunyi, ikon.
- **Pembaruan tidak pernah dipasang di tengah game.** Kalau ada versi baru, banner "Versi baru tersedia" hanya muncul di Beranda dan layar Pilih game.
- Supabase-js tidak ikut precache wajib. Bundle-nya terpisah (lazy chunk) dan baru diunduh saat pertama kali memakai mode HP, lalu ikut di-cache.

---

## 13. Pengujian
| Lapisan | Alat | Yang dites |
|---|---|---|
| Core | Vitest | skor dari log, batalkan, peringkat, target Bersama, giliran tim tidak sama besar, timer jeda/lanjut |
| Game | Vitest | setiap reducer: alur normal, salah ketuk, lempar soal, petunjuk, akhiri lebih awal, `playerView` tidak membocorkan jawaban |
| Bingo | Vitest | kartu emas (seed tetap), pemeriksaan pola, kartu dari konten versi lama |
| Konten | Vitest | §8.2 |
| Realtime | Vitest + channel palsu | aksi ganda diabaikan, aksi hilang dikirim ulang, jawaban terlambat ditolak, masuk lagi, versi protokol beda |
| Alur | Playwright | sesi Satu HP dari Beranda sampai Hasil; mode HP dengan 1 host + 3 pemain (beberapa browser context); muat ulang di tengah game |
| Nyata | manusia | uji coba di satu acara keluarga (PRD §17 fase 7) |

`npm run check` (svelte-check + tsc) dan `npm test` wajib lulus di CI sebelum deploy.

---

## 14. Urutan implementasi (Fase 6)
Setiap langkah diakhiri tes lulus dan bisa dicoba di HP sungguhan.

| # | Isi | Hasil yang bisa dicoba |
|---|---|---|
| 1 | Fondasi: Vite + Svelte + TS, token & tema musim, router, storage, PWA, CI deploy | aplikasi kosong tayang di Pages, bisa offline |
| 2 | Core: sesi, tim, skor log, Batalkan, lembar skor, Jeda, timer, layar Jangan diintip | Beranda → tim → Pilih game → Hasil (tanpa game) |
| 3 | G1 Kuis (mode Satu HP) + 40 soal draf | kuis bisa dimainkan |
| 4 | G2 Peragakan + G3 Siapakah Aku | |
| 5 | G4 Tebak Emoji | |
| 6 | G7 Cerita Bersama + bagikan gambar | |
| 7 | G5 Bingo cetak + undi + periksa kartu | |
| 8 | G6 Gambar & Tebak | **mode Satu HP lengkap** |
| 9 | Realtime: ruang, QR, gabung, lobi, presence, masuk lagi | pemain bisa bergabung |
| 10 | Versi HP: Kuis → Emoji → Bingo → Cerita | **mode HP lengkap** |
| 11 | Konten Natal sampai target minimum, review Owen | siap uji coba keluarga |

Konten ditulis paralel mulai langkah 3, per game, dalam porsi kecil supaya review Owen tidak menumpuk.

---

## 15. Catatan
1. **Alamat QR** di katalog desain (`famfancy.app/KDLR`) hanya contoh. Alamat sebenarnya `owenwattimena.github.io/famfancy/#/j/KDLR`. QR tidak masalah dengan alamat panjang, dan kode 4 huruf tetap bisa diketik manual dari halaman utama.
2. **Nama domain sendiri** (misalnya `famfancy.app`) bisa ditambahkan kapan saja tanpa mengubah kode, cukup pengaturan GitHub Pages.
3. **Svelte 5 untuk Owen**: `$state` ≈ variabel yang otomatis memperbarui tampilan (mirip `data` di Vue), `$derived` ≈ nilai hitungan otomatis. Logika game sendiri ditulis di TypeScript biasa, jadi tidak perlu Svelte untuk membacanya.
