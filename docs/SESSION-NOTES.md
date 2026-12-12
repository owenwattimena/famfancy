# Catatan sesi

## 12 Desember 2026 — awal proyek (dimulai dari sesi Dua Cerita)

**Brief awal** dari Owen: "Christmas Family Game — Celebrate Together, Laugh Together". Isinya 7 mini-game (Kuis, Charades, Tebak Gambar/Emoji, Bingo, Siapakah Aku, Draw & Guess, Cerita Natal Kita) dan tiga mode (Individual, Team Battle, Family Together). Brief juga memuat skor + leaderboard, host mode, tema Natal, dan versi 1 untuk satu perangkat tanpa realtime. Pengerjaannya bertahap per fase dan harus menunggu persetujuan sebelum implementasi.

**Analisis Claude (Fase 1), poin utama:**
- Produk ini beda sifatnya dari Dua Cerita (host, bersaing, Kristen, 4–20 orang), jadi dibuat sebagai aplikasi/repo terpisah dengan stack yang sama. PWA offline penting karena sinyal di tempat acara sering jelek.
- Kunci desain untuk satu perangkat: **host membacakan atau menunjukkan, pemain menjawab dengan suara, host yang mencatat poin.** Jangan ada game yang mengharuskan 20 orang bergantian mengetik.
- Penilaian per game:
  - Kuis, Charades, Tebak Emoji, dan Cerita: kuat.
  - Siapakah Aku: mirip Charades, mesin "kartu rahasia" bisa dipakai bersama.
  - Bingo: tidak bisa di satu HP, jadi pakai kartu cetak.
  - Draw & Guess: lemah di layar HP, jadi pakai mode kertas atau Layar Tayang.
- Mode Individu dilebur ke Tim (tim berisi 1 orang). Bonus kecepatan kuis dihapus karena tidak bisa diukur adil di satu HP.
- Akurasi Alkitab: pisahkan Alkitab dari Tradisi. Contoh yang sering keliru:
  - jumlah orang Majus tidak disebut, yang disebut tiga persembahan (Mat 2:11);
  - orang Majus datang ke rumah, bukan kandang;
  - 25 Desember tidak ada di Alkitab;
  - Luk 2:13–14 berkata "memuji", tidak menyebut "bernyanyi".
- Natal 2026 tinggal 13 hari, jadi Claude awalnya mengusulkan cakupan kecil.

**Jawaban Owen:**
- "Aman, tidak harus Natal ini, kita rancang dengan matang. Saya rencananya bisa untuk Paskah juga."
- "Kita buat list game tadi tapi dengan opsi Natal atau Paskah, untuk saat ini kita buat untuk Natal dulu."

**Tanggapan Claude atas rencana Paskah:**
- Game dan konten dipisah: mesin umum ditambah paket musim.
- Pedoman nada Paskah: penyaliban dan sengsara tidak dipakai di game peragaan, gambar, emoji, atau bingo (penanda `noPlay`). Topik itu hanya di Kuis, dengan bahasa yang hormat.
- Nama tidak bisa lagi "Christmas". Usulan: **Rayakan Bersama** ("Kumpul, main, rayakan."), alternatif *Kumpul Raya* dan *Main Bareng Keluarga*.
- Dengan waktu cukup, ketujuh game masuk. Versi 1 memakai Bingo kartu cetak (dengan pemeriksaan nomor kartu) dan Gambar mode kertas. Versi 2 menambah Layar Tayang (laptop/TV dikendalikan dari HP, pakai cara Supabase dari Dua Cerita), kanvas, dan Bingo di HP masing-masing.

**Hasil:** `docs/PRD.md` v0.1 ditulis (Fase 2), menunggu review. Keputusan terbuka ada di PRD §18.

Owen lalu meminta sesi disimpan di folder proyek ini, karena ia akan melanjutkan percakapan dari proyek ini.

## 12 Desember 2026 — sesi kedua: dua mode perangkat

- Claude menganalisis PRD v0.1. Risiko terbesar ada di volume konten (sekitar 430 item per musim, semua direview). Ditemukan juga 10 lubang kecil: QR Bingo butuh internet, versi daftar kata kartu Bingo, target mode Bersama, tim tidak sama besar, `noPlay` untuk Natal, level Anak tanpa teks, layar tetap menyala, soal berulang, PDF lewat halaman cetak, dan rujukan §17→§18.
- Owen ternyata membayangkan **semua pemain memakai HP dan memilih jawaban dari HP** (seperti Kahoot). Claude menjelaskan untung-ruginya (internet wajib, oma/opa dan anak bisa tertinggal, suasana jadi menunduk ke layar, tapi bonus kecepatan bisa adil) dan mengusulkan gabungan.
- **Keputusan Owen: dua mode, keduanya di versi 1.**
  - **Satu HP host** (offline, ketujuh game).
  - **Pemain pakai HP** (realtime, butuh internet): Kuis, Tebak Emoji, Bingo, Cerita Bersama.
- **Hasil:** PRD v0.2. Ada §6.2 baru dan perubahan di G1, G4, G5, G7, §11, §12, §14, §16, §17, §18. Sepuluh poin analisis juga sudah dimasukkan.

- **Nama:** Owen mengusulkan "FAMFANCY — Family • Fun • Fantasy — Make every gathering special". Claude menyarankan agar "Fantasy" diganti, karena bisa membuat kisah Alkitab terkesan fantasi. **Keputusan: FamFancy, Family • Fun • Fellowship.** Di dalam aplikasi tagline-nya ditulis "Jadikan setiap kumpul istimewa".
- **Keputusan §18:** repo `famfancy`; reviewer konten Alkitab Owen sendiri; Supabase project baru.
- Owen menyetujui sisa keputusan §18 (TB, Individu dilebur ke Tim, bonus kecepatan, Gambar mode kertas, skor tim mode HP). **PRD v0.2 final.**
- **Fase 3:** `docs/USER-FLOW.md` v0.1 ditulis, menunggu review. Ada 6 usulan tambahan di §10.
- Owen menyetujui USER-FLOW beserta semua usulan §10.
- **Fase 4:** `design/index.html` v0.1 dibuat sebagai file lokal (Owen tidak mau artifact). Isinya token desain (Fraunces + Nunito, palet Natal/Paskah, 6 warna tim dengan simbol, opsi ▲◆●■) dan sekitar 45 layar, dengan tombol ganti musim. Menunggu review.
- Owen menyetujui desain UI.
- **Fase 5:** `docs/ARSITEKTUR.md` v0.1 ditulis, memakai ulang pola `room.svelte.ts` Dua Cerita. Bedanya, host di FamFancy tetap (tidak pindah), host hanya menyiarkan `playerView` (jawaban tidak bocor), dan pemain bisa sampai 30. Risiko yang dicatat: project Supabase gratis bisa dijeda setelah tidak dipakai sekitar seminggu (mitigasi: workflow keep-alive + pindah ke mode Satu HP). Menunggu review.
- Owen menyetujui arsitektur. **Fase 6 langkah 1 (fondasi) selesai.** Belum ada commit.
- Owen menunjukkan contoh UI yang sangat meriah, bergaya desktop dengan foto keluarga dan label Natal berbahasa Inggris. **Keputusan: gaya meriah hanya di Beranda dan Pilih game.** Struktur tetap: 2 mode, nama game netral, bahasa Indonesia, mobile-first, tanpa foto. Katalog desain naik ke v0.2 (H-01 dan H-06), dan Beranda di aplikasi sudah disamakan.
- Pages sempat menayangkan halaman putih karena Source masih "Deploy from a branch". Setelah diganti ke GitHub Actions, situs tayang.
- **Fase 6 langkah 2 (core) selesai.** Dua bug ditemukan dan diperbaiki saat uji di browser: id game hilang setelah endGame, dan tombol melar di tata letak kolom. Ditambahkan juga `inert` di balik layar rahasia/jeda.
- **Fase 6 langkah 3 (Kuis) selesai** dan di-push. Bug yang ditemukan saat uji: tombol Batalkan di snackbar soal sebelumnya ikut membatalkan kunci jawaban soal yang sedang berjalan. Sekarang snackbar hanya membatalkan poin yang tertulis di situ.
- **Fase 6 langkah 4 (Peragakan + Siapakah Aku) selesai.** Poin Peragakan baru masuk saat rekap disimpan, jadi ketukan ✓ yang salah cukup dikoreksi di rekap. Pemeraga/penebak bergiliran di dalam tim; tim tanpa nama ditulis "Satu orang dari tim …". Dimuat ulang di tengah ronde → tirai jeda menutup kata. Tirai jeda dibuat pekat karena kata rahasia sempat samar terbaca. Konten draf: 36 kata + 12 identitas.
- **Fase 6 langkah 5 (Tebak Emoji) selesai.** Saat menulis konten, ditemukan tiga kata Peragakan berlabel Alkitab padahal detailnya hanya tradisi (naik unta, naik keledai, mengetuk pintu penginapan); diubah jadi Tradisi. Petunjuk ke-3 diberi nilai +4 (sama dengan ke-2) karena PRD tidak menyebutnya.
- **Fase 6 langkah 6 (Cerita Bersama) selesai.** Penulis = pemain bernama; kalau tim hanya berisi jumlah orang, tim itu menulis bersama ("Tim Betlehem"). "Kembali ke giliran sebelumnya" menghapus kalimat terakhir. Gambar bagikan memuat judul, isi, dan daftar penulis; nama per kalimat ada di versi teks.
- **Fase 6 langkah 7 (Bingo) selesai.** Kode cetak dari hash daftar kata + arsip versi (`bingo-arsip.json`, diisi lewat `npm run bingo:arsip`). Kartu yang sama tidak bisa menang dua kali. Mode Bersama: bingo dirayakan tanpa poin. Uji cetak lewat PDF headless: kotak dibuat memanjang supaya kartu mengisi petak A4, kata panjang dikecilkan supaya tidak terpotong.
- **Fase 6 langkah 8 (Gambar & Tebak) selesai.** Ketujuh game mode Satu HP lengkap. Kata rahasia hanya tampil saat ditahan; setelah dimuat ulang di tengah giliran, tirai jeda menutup layar. "Mahkota" diberi label Umum karena tidak disebut di Mat 2:11.
