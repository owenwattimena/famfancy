# FamFancy — catatan untuk sesi Claude

*Family • Fun • Fellowship* · "Make every gathering special" (versi Indonesia di aplikasi: "Jadikan setiap kumpul istimewa").

Kumpulan mini-game untuk acara kumpul keluarga/komunitas saat hari raya Kristen (**Natal** dan **Paskah**), dipimpin satu host. Dua mode perangkat: Satu HP host (offline) dan Pemain pakai HP (realtime, butuh internet).
Spesifikasi: [docs/PRD.md](docs/PRD.md). Riwayat diskusi: [docs/SESSION-NOTES.md](docs/SESSION-NOTES.md).

## Cara bekerja dengan Owen
- Komunikasi dalam **Bahasa Indonesia**.
- **Tanya dulu sebelum commit dan push.** Owen biasanya menjawab "ya, commit" / "push".
- **Commit tanpa baris `Co-Authored-By`** (preferensi tetap Owen).
- Kerja **bertahap** sesuai fase di brief (PRD §17): jangan coding sebelum fase sebelumnya disetujui.
- Owen adalah programmer IT rumah sakit (Laravel, PHP, CodeIgniter, Flutter, jQuery). Svelte/TypeScript adalah pilihan Claude; jelaskan seperlunya.
- Owen juga pemilik proyek **Dua Cerita** (`~/owen/Projects/dua-cerita`, tayang di https://owenwattimena.github.io/dua-cerita/). Stack, pola, dan komponen di sana boleh dipakai ulang (Vite + Svelte 5 + TS, PWA, Zod, GitHub Pages lewat Actions, layar oper HP, timer, bagikan gambar canvas, Supabase Realtime untuk versi 2).

## Keputusan yang sudah diambil
- Tidak dikejar untuk Natal 2026; **dirancang matang**.
- **Ketujuh game** dari brief dipakai, masing-masing dengan **opsi musim Natal atau Paskah** (mesin sama, paket konten berbeda). **Natal dikerjakan dulu**, Paskah menyusul tanpa kode baru.
- Versi 1 punya **dua mode perangkat** (PRD §6.2):
  - **Satu HP host**: offline (PWA), ketujuh game.
  - **Pemain pakai HP**: join lewat QR, Supabase Realtime, butuh internet. Hanya untuk Kuis, Tebak Emoji, Bingo (kartu interaktif), dan Cerita Bersama. Perangkat host adalah sumber kebenaran.
  - Tanpa login dan tanpa database.
- Versi 2: Layar Tayang (HP mengendalikan TV terpisah) dan kanvas Gambar & Tebak.
- **Gaya visual**: Beranda dan Pilih game **meriah** (logo emas, pita tagline, tombol emas, kartu game berwarna per game, hiasan musim SVG). Layar di dalam game tetap **bersih**. Tanpa foto. Nama game netral (bukan "Natal"), isi berbahasa Indonesia.
- Produk terpisah dari Dua Cerita (repo sendiri: `famfancy`, tayang di `owenwattimena.github.io/famfancy/`, dibuat Owen).
- Reviewer konten Alkitab: **Owen sendiri**.
- Supabase: **project baru** khusus FamFancy (bukan project Dua Cerita).
- **Nama: FamFancy** (ditulis persis begitu). Tagline memakai "Fellowship", bukan "Fantasy", supaya kisah Alkitab tidak terkesan fantasi. Folder lokal masih `rayakan-bersama`.

## Status
- **Fase 1 (analisis)**: selesai (kritik konsep di percakapan, ringkasannya di SESSION-NOTES).
- **Fase 2 (PRD)**: `docs/PRD.md` v0.2 **disetujui** (semua keputusan §18 sudah diambil).
- **Fase 3 (alur pengguna)**: `docs/USER-FLOW.md` **disetujui**.
- **Fase 4 (desain UI)**: `design/index.html` **disetujui**. Dibuat sebagai file lokal, bukan artifact (permintaan Owen).
- **Fase 5 (arsitektur)**: `docs/ARSITEKTUR.md` **disetujui**.
- **Fase 6 (implementasi)**: langkah 1 (fondasi) selesai: Vite + Svelte 5 + TS, tema musim, router hash, storage + migrasi, PWA (prompt), font self-host, ikon, CI deploy. `npm run check`, `npm test` (18 tes), dan `npm run build` lulus. Commit pertama `03e7207` sudah di-push ke `git@github.com:owenwattimena/famfancy.git` (branch `main`, remote memakai SSH seperti Dua Cerita).
- **Langkah 2 (core)** selesai, belum di-commit: `src/core/` (types, session reducer, scoring, teams, turns, timer, random) + store, layar H-02…H-06, H-90, komponen bersama (pita/lembar skor, Batalkan, Jeda, Jangan diintip, timer, konfirmasi). Game masih `GameStub` (layar sementara + uji komponen) sampai langkah 3–8. 58 tes lulus; alur Beranda→Hasil diuji lewat Chrome headless (CDP).
- Situs tayang: https://owenwattimena.github.io/famfancy/ (Pages source: GitHub Actions).
- Catatan: Chrome headless lebar minimal 500px; screenshot di bawah itu terpotong, bukan bug layout.

- Langkah 2 sudah di-commit dan di-push (`217f8ce`).
- **Langkah 3 (G1 Kuis, mode Satu HP)** sudah di-commit dan di-push (`76eabd5`). GameHost generik, skema konten + 40 soal Natal draf (`reviewed:false`, chip "Draf"), halaman review `#/review`, riwayat soal agar tidak berulang. 99 tes lulus; alur kuis (lempar, batalkan, reload) diuji lewat CDP.

- **Langkah 4 (G2 Peragakan + G3 Siapakah Aku?, mode Satu HP)** sudah di-push (`4432bc9`). Konten draf: 36 kata Peragakan (14 Anak dengan emoji, 22 Umum) dan 12 identitas Siapakah Aku, semua `reviewed:false`, bisa dilihat di `#/review` (tab per game). 120 tes lulus; alur kedua game diuji lewat CDP.

- **Langkah 5 (G4 Tebak Emoji, mode Satu HP)** sudah di-push (`e8e5059`). 18 soal draf (6 per level, dengan 3 pengecoh untuk versi HP). Nilai: +10/+7/+4, petunjuk ke-3 tetap +4 (PRD tidak menyebut nilainya). 128 tes lulus; alur diuji lewat CDP.

- **Langkah 6 (G7 Cerita Bersama, mode Satu HP)** selesai, belum di-commit. 10 kalimat pembuka draf, pembacaan kalimat per kalimat, simpan ke `ff:stories`, halaman `#/cerita` (dari Beranda), bagikan gambar (canvas 1080×1350) dan salin teks. Game tanpa skor langsung kembali ke Pilih game. 139 tes lulus; alur diuji lewat CDP.

- **Langkah 6–7 (Cerita Bersama, Bingo)** sudah di-push (`95337bc`).
- **Langkah 7 (G5 Bingo, mode Satu HP dengan kartu cetak)**: Halaman `#/cetak-bingo` (4 kartu per A4), undi dengan animasi, periksa kartu lewat nomor. Kode cetak = hash daftar kata (sekarang `NTL-ZJAT`); setiap versi daftar disimpan di `src/content/bingo-arsip.json`. **Setelah mengubah `bingo.json`, jalankan `npm run bingo:arsip`** (tes gagal kalau lupa). Tes "kartu emas" mengunci algoritma kartu. 151 tes lulus.

- **Langkah 8 (G6 Gambar & Tebak, mode kertas)** selesai, belum di-commit. 30 kata draf (12 Anak dengan emoji). **Ketujuh game mode Satu HP sudah lengkap**; layar sementara `GameStub` dihapus. 160 tes lulus.

## Langkah berikutnya
1. Owen mencoba langkah 8, lalu commit + push.
2. Fase 6 langkah 9: realtime (Supabase, project baru FamFancy). Perlu Owen membuat project Supabase dan mengisi `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (lokal `.env.local` dan secret GitHub).
