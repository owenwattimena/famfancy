# PRD: FamFancy

> Versi 0.2 · 12 Desember 2026 · Status: **disetujui Owen**
> Perubahan dari v0.1: dua mode perangkat (§6.2), perbaikan hasil analisis (Bingo, mode Bersama, tim tak seimbang, `noPlay` Natal, level Anak, layar tetap menyala, soal tidak berulang).
> Sumber: brief "Christmas Family Game" dari Owen, diperluas untuk Natal **dan** Paskah.
> **Family • Fun • Fellowship** — *Make every gathering special* (di dalam aplikasi: "Jadikan setiap kumpul istimewa").

---

## 1. Ringkasan
Aplikasi web berisi kumpulan mini-game untuk acara kumpul keluarga atau komunitas saat hari raya Kristen. Satu orang, yaitu **host**, memimpin permainan dari satu HP atau laptop. Ada dua mode perangkat (§6.2):
- **Satu HP host**: pemain menjawab dengan suara, memperagakan, atau menggambar, lalu host mencatat poin. Jalan offline.
- **Pemain pakai HP**: pemain bergabung lewat QR dan menjawab dari HP masing-masing (Kuis, Tebak Emoji, Bingo, Cerita Bersama). Butuh internet.

- **Musim**: setiap sesi memilih musim **Natal** atau **Paskah**. Mesin permainannya sama, yang berbeda isi, warna, dan nama timnya.
- **Prioritas**: paket **Natal** dikerjakan lebih dulu, lalu paket **Paskah** menyusul tanpa perubahan kode.
- **Bukan sekadar skor**: kebersamaan lebih penting daripada menang. Ada mode tanpa persaingan.

## 2. Pengguna dan konteks
- Keluarga besar saat Natal atau Paskah, pemuda dan remaja gereja, persekutuan, acara kantor.
- **4–20 orang**, semua usia: dari anak yang belum lancar membaca sampai oma dan opa.
- Pemain **tidak wajib** punya HP. Di mode Satu HP host, hanya host yang memegang perangkat. Di mode Pemain pakai HP, yang tidak punya HP tetap ikut lewat timnya.
- Acara biasanya di rumah atau gedung, dan **sinyalnya sering jelek**. Karena itu mode Satu HP host harus jalan **offline** setelah pernah dibuka sekali, dan selalu bisa jadi cadangan kalau internet bermasalah.
- Host bisa siapa saja: MC acara, kakak tertua, atau pemimpin pemuda. Tidak perlu latihan.

## 3. Prinsip desain
1. **Host memegang kendali, HP pemain hanya tambahan.** Setiap game bisa dimainkan tanpa HP pemain. Tidak ada game yang mengharuskan 20 orang bergantian mengetik di satu HP. Yang dioper hanya di Cerita Bersama, dan itu memang bagian permainannya.
2. **Bisa dipahami dalam 30 detik.** Setiap game punya layar "Cara main" singkat yang bisa dibacakan host.
3. **Ramah semua usia.** Tulisan besar, bisa dibaca dari jauh, dan ada level **Anak** untuk kata-kata yang sederhana.
4. **Kebersamaan dulu.** Ada mode Bersama tanpa saingan. Di mode Tim, tim yang kalah tetap disebut dengan hangat, tidak dipermalukan.
5. **Konten benar.** Yang dari Alkitab diberi referensi ayat, dan yang berupa tradisi diberi label "Tradisi" (lihat §5).
6. **Host bisa salah, dan itu tidak apa-apa.** Setiap poin bisa dibatalkan, dan setiap layar bisa dijeda.

## 4. Musim dan paket konten
| | Natal (v1) | Paskah (v1.1) |
|---|---|---|
| Dasar Alkitab | Mat 1–2, Luk 1–2, nubuat (Yes 7:14; 9:5; Mi 5:1), Yoh 1:1–14 | Mat 21; 26–28, Mrk 14–16, Luk 19; 22–24, Yoh 12–21, Kis 1:1–11, 1 Kor 15 |
| Tema ceria | Kelahiran, malaikat, gembala, bintang, orang Majus | Minggu Palma, kubur kosong, jalan ke Emaus, Yesus menampakkan diri |
| Tradisi (diberi label) | Pohon Natal, Sinterklas, kado, lagu Natal, kue, lilin | Telur Paskah, kelinci, pakaian putih, ibadah subuh |
| Nama tim | Betlehem, Nazaret, Galilea, Yerusalem, Mesir, Efrata | Yerusalem, Betania, Emaus, Galilea, Yerikho, Kapernaum |
| Warna | Merah Natal, hijau cemara, emas, krem | Ungu muda, putih, emas, hijau daun |
| Pembuka cerita | "Pada malam Natal yang penuh sukacita…" | "Pagi-pagi benar pada hari pertama minggu itu…" |

Paket Paskah hanya berisi file konten dan tema. Jadi kalau paket Paskah butuh perubahan kode, itu tanda rancangan mesinnya salah.

## 5. Pedoman konten
1. **Alkitab vs Tradisi.** Setiap item diberi label `alkitab`, `tradisi`, atau `umum`. Contoh hal yang sering keliru dan harus dijaga:
   - Jumlah orang Majus **tidak disebut**. Yang disebut tiga persembahan (Mat 2:11).
   - Orang Majus datang ke **rumah**, bukan kandang (Mat 2:11).
   - 25 Desember tidak ada di Alkitab.
   - Di Lukas 2:13–14 malaikat **memuji Allah**. Teksnya tidak menyebut "bernyanyi".
   - "Kelinci Paskah" dan telur Paskah adalah tradisi.
2. **Referensi ayat** wajib untuk setiap item `alkitab`, memakai penomoran **TB**.
   - Kutipan ayat panjang **tidak** disalin, karena teks TB dilindungi hak cipta LAI.
   - Yang ditulis cukup ringkasan dengan bahasa sendiri dan referensinya, misalnya "(Luk 2:7)".
3. **Nada Paskah.** Jumat Agung adalah peristiwa yang khidmat.
   - Penyaliban, penderaan, dan kematian Yesus **tidak** dipakai di game peragaan, gambar, emoji, atau bingo.
   - Di Kuis, peristiwa sengsara boleh muncul dengan bahasa yang hormat.
   - Penandanya per item: `noPlay: true` (hanya boleh muncul di Kuis).
   - `noPlay` juga berlaku untuk Natal, misalnya pembunuhan anak-anak di Betlehem (Mat 2:16).
4. **Lintas denominasi.** Hindari soal yang jawabannya berbeda antar gereja, misalnya tata ibadah atau urutan liturgi tertentu.
5. **Review.** Claude menulis draf, Owen memeriksa sebagai reviewer (§18). Tes otomatis memeriksa bahwa setiap item `alkitab` punya referensi.

## 6. Mode
### 6.1 Mode main
| Mode | Untuk | Skor |
|---|---|---|
| **Tim** (default) | 6–20 orang, dibagi 2–6 tim | Poin per tim dan leaderboard |
| **Bersama** | Keluarga kecil, anak-anak, atau suasana khidmat | Semua satu tim, dengan target bersama (progress bar: "Kumpulkan ⭐ bersama") |

- Mode **Individu** di brief dilebur ke mode Tim: 4–5 orang cukup dibuat "tim berisi 1 orang". Mesinnya sama, jadi tidak perlu mode terpisah yang membingungkan.
- Cerita Bersama selalu tanpa skor, apa pun modenya.
- **Target mode Bersama** dihitung otomatis dari game yang dipilih: sekitar 70% dari poin maksimal yang mungkin. Host boleh mengubahnya.

### 6.2 Mode perangkat
Dipilih per sesi, dan bisa diganti di tengah sesi.

| | **Satu HP host** | **Pemain pakai HP** |
|---|---|---|
| Cara main | Host membacakan, pemain menjawab dengan suara | Soal tampil di perangkat host (bisa disambungkan ke TV/proyektor), pemain menjawab dari HP sendiri |
| Internet | Hanya saat pertama membuka aplikasi (PWA) | Wajib untuk host dan semua pemain selama bermain |
| Game | Ketujuh game | Kuis, Tebak Emoji, Bingo, Cerita Bersama. Peragakan, Siapakah Aku, dan Gambar & Tebak tetap dimainkan secara fisik |

**Bergabung (mode Pemain pakai HP):**
- Host membuat **ruang** dan menampilkan **QR + kode 4 huruf**.
- Pemain memindai QR, mengisi nama, lalu memilih tim (atau dimasukkan host). Tidak perlu install dan tidak perlu login.
- Pemain yang tidak punya HP tetap tercatat di timnya. Untuk Cerita Bersama, host bisa mengetik kalimat mereka.
- Kalau sambungan pemain putus, ia bisa masuk lagi dan tetap di tim yang sama (identitas disimpan di HP-nya).
- Kalau internet host bermasalah, sesi bisa **turun ke mode Satu HP host** tanpa kehilangan skor.

## 7. Pemain dan tim
- Tambah, hapus, dan ubah nama pemain. Nama bersifat opsional: tim boleh hanya berisi jumlah orang.
- **Bagi otomatis**: acak dan seimbang ke 2–6 tim. Bisa dikocok ulang, lalu disesuaikan dengan tarik/ketuk.
- Nama tim default diambil dari musim (§4) dan bisa diganti. Setiap tim punya warna.
- **Giliran pemain** dalam tim dipakai untuk menentukan siapa yang memperagakan atau menggambar. Aplikasi memilih bergiliran supaya semua kebagian.
- **Tim tidak sama besar**: giliran dihitung per tim, bukan per orang, jadi setiap tim mendapat jumlah ronde yang sama. Di tim kecil, anggotanya maju lebih sering. Di mode Pemain pakai HP, skor tim dihitung dari persentase anggota yang benar, bukan jumlahnya (lihat G1).

## 8. Alur sesi
```
Beranda → Pilih musim → Pilih mode perangkat → Atur pemain & tim (atau pemain bergabung lewat QR) → Pilih mode main
   → [ Pilih game → Cara main → Main → Skor ronde ] ×n
   → Hasil akhir (pemenang, confetti, rekap) → Main lagi / Selesai
```
- Satu **sesi** bisa berisi beberapa game. Skor dijumlahkan sepanjang sesi.
- **Tersimpan otomatis** di perangkat. Kalau HP mati atau tab tertutup, sesi bisa dilanjutkan.
- Di layar pilih game, setiap kartu menampilkan: perkiraan durasi, jumlah pemain ideal, tingkat keramaian (tenang–heboh), status "sudah dimainkan", dan tanda 📱 kalau game itu bisa dimainkan dengan HP pemain.
- **Soal tidak berulang**: aplikasi mencatat item yang sudah keluar di perangkat host dan mendahulukan item yang belum pernah keluar, juga lintas sesi. Catatan ini bisa direset.

## 9. Daftar game
Setiap game ditulis dengan pola: **cara main · peran host · skor · konten · pengaturan**.

### G1. Kuis Hari Raya
- **Cara main:** host membacakan soal pilihan ganda (4 opsi). Tim yang sedang mendapat giliran menjawab. Kalau salah, soal **dilempar** ke tim lain yang mengangkat tangan lebih dulu.
- **Host:** menampilkan soal, mengetuk opsi yang dipilih tim, lalu menekan **Buka jawaban**. Setelah itu tampil jawaban benar dan **pembahasan** singkat beserta ayat.
- **Skor:** benar +10, benar dari lemparan +5.
  - Bonus kecepatan dari brief **tidak dipakai** di mode Satu HP host, karena kecepatan tiap orang tidak bisa diukur dengan adil.
  - Pemain cukup diberi timer sebagai batas waktu berpikir (20/30/45 detik, bisa dimatikan).
- **📱 Pemain pakai HP:** semua tim menjawab **bersamaan**. Soal tampil di perangkat host, dan HP pemain hanya menampilkan 4 tombol jawaban berwarna besar. Setelah waktu habis atau semua sudah menjawab, jawaban benar dibuka beserta grafik pilihan.
  - Skor tim = 10 × persentase anggota tim yang benar (dibulatkan), supaya tim besar dan kecil seimbang.
  - HP pemain menampilkan teks soal dan teks opsi, bukan hanya tombol warna.
  - Penyebut skor = anggota tim **yang tersambung**. Tim tanpa HP sama sekali menjawab lewat host.
  - Bonus kecepatan **bisa diaktifkan** (opsional, default mati): maksimal +5 untuk jawaban benar yang tercepat.
  - Lemparan soal tidak dipakai di mode ini.
- **Konten:** level **Anak / Mudah / Sedang / Sulit**, dengan kategori Alkitab · Tradisi · Umum (bisa difilter).
- **Pengaturan:** jumlah soal (10/15/20), level, kategori, timer.

### G2. Peragakan *(Charades)*
- **Cara main:** satu pemain dari tim yang mendapat giliran melihat kata rahasia dan memperagakannya tanpa suara. Timnya menebak. Satu ronde 60 detik, berisi kata sebanyak-banyaknya.
- **Host / pemeraga:** HP dipegang pemeraga. Layar "Jangan diintip" muncul sebelum kata tampil. Tombol besarnya **Benar ✓** dan **Lewati →**.
- **Skor:** +10 per kata benar. Lewati tidak dikurangi. Batas lewati per ronde bisa diatur, dengan default 3.
- **Konten:** kata dan frasa (benda, tokoh, kegiatan), level Anak/Umum. Item `noPlay` tidak dipakai. Kata level Anak diberi **emoji pendamping**, supaya anak yang belum lancar membaca bisa ikut.
- **Pengaturan:** durasi ronde (45/60/90 detik), jumlah ronde per tim, batas lewati.

### G3. Siapakah Aku?
- **Cara main:** satu pemain (penebak) **tidak** melihat identitas rahasia, tapi semua yang lain melihatnya. Penebak bertanya hal yang hanya bisa dijawab Ya/Tidak, dan yang lain menjawab bersama.
- **Host:** layar "Penebak, tutup mata / balik badan" → identitas tampil ke yang lain → HP disembunyikan. Host mengetuk **+1 pertanyaan** setiap kali ada pertanyaan. Tersedia petunjuk bertahap kalau macet.
- **Skor:** tertebak dalam ≤5 pertanyaan +20, ≤10 +15, ≤20 +10, menyerah 0. Petunjuk −5.
- **Konten:** tokoh Alkitab dan benda bermakna, masing-masing dengan 3 petunjuk dan referensi.
- **Pengaturan:** batas pertanyaan (10/20), timer opsional.

### G4. Tebak Emoji
- **Cara main:** layar menampilkan rangkaian emoji (misalnya ⭐ + 👶 + 🐑). Semua tim berebut menjawab dengan mengangkat tangan, lalu host menunjuk tim yang menjawab.
- **Host:** menampilkan soal. Kalau belum ada yang tahu, host membuka **petunjuk bertahap** (kategori → huruf awal → jumlah kata). Setelah itu host mengetuk tim yang benar, lalu pembahasan tampil.
- **Skor:** tanpa petunjuk +10, setelah 1 petunjuk +7, setelah 2 petunjuk +4.
- **📱 Pemain pakai HP:** jawaban berupa **pilihan ganda (4 opsi)**, bukan ketikan bebas, supaya bisa dinilai otomatis. Skornya sama dengan Kuis versi HP.
- **Konten:** soal bertingkat Mudah/Sedang/Sulit, masing-masing dengan pembahasan, ayat (kalau dari Alkitab), dan 3 opsi pengecoh untuk versi HP.
- **Pengaturan:** jumlah soal, level.

### G5. Bingo Hari Raya
- **Satu HP host: kartu cetak.** Aplikasi membuat kartu bingo 5×5 dengan kata bertema musim, kotak tengah ⭐ gratis, dan **nomor kartu**. Sebanyak N kartu, dicetak sebelum acara lewat halaman cetak browser (bisa disimpan sebagai PDF), tanpa library PDF tambahan.
- **Host:** mengundi kata satu per satu (dengan animasi) dan melihat daftar kata yang sudah keluar. Kalau ada yang teriak "Bingo!", host memasukkan **nomor kartu** pemain itu, lalu **aplikasi memeriksa** apakah polanya benar.
  - Ini bisa dilakukan karena kartu dibuat dari nomor + kode cetak yang tetap. Isi setiap kartu bisa dihitung ulang tanpa disimpan.
  - **Versi daftar kata ikut dikunci di kode cetak.** Kalau konten diperbarui setelah kartu dicetak, pemeriksaan tetap memakai daftar kata yang lama. Cara pengacakannya dikunci dan diberi tes.
- **📱 Pemain pakai HP: kartu interaktif.** Setiap pemain mendapat kartu sendiri di HP-nya, mengetuk kotak untuk menandai, lalu menekan **Bingo!**. Aplikasi host langsung memeriksa polanya dengan kata yang sudah keluar.
- **Pola:** satu baris/kolom/diagonal, empat sudut, atau kartu penuh (dipilih sebelum mulai).
- **Skor:** pemenang +20 untuk timnya. Di mode Bersama, cukup dirayakan.

### G6. Gambar & Tebak
- **Versi 1: mode kertas.** Aplikasi memberi **kata rahasia** ke penggambar (layar "Jangan diintip"), menjalankan timer, dan mencatat skor. Gambarnya dibuat di kertas, papan, atau whiteboard.
  - Untuk 10–20 orang, cara ini justru lebih seru dan lebih terlihat daripada layar HP.
- **Versi 2: kanvas.** Kanvas digital dengan warna, ukuran kuas, dan penghapus, ditayangkan lewat **Layar Tayang** (§12) supaya semua bisa melihat.
- **Skor:** tim penggambar menebak benar dalam waktu +10. Tim lain boleh mencuri setelah waktu habis: +5.
- **Konten:** kata yang mudah digambar, level Anak/Umum. Item `noPlay` tidak dipakai. Kata level Anak diberi emoji pendamping.
- **Pengaturan:** durasi (60/90 detik), jumlah ronde.

### G7. Cerita Bersama
- **Cara main:** dimulai dari satu kalimat pembuka sesuai musim. Pemain bergiliran menambahkan **satu kalimat** untuk melanjutkan cerita. Tanpa skor dan tanpa eliminasi.
- **Host:** dua cara mengisi:
  - HP dioper ke tiap pemain yang mengetik sendiri, atau
  - **host mengetik** ucapan pemain. Cara ini cocok untuk anak-anak dan oma/opa.
- **📱 Pemain pakai HP:** pemain yang mendapat giliran mengetik di HP-nya sendiri. Pemain lain melihat "Menunggu giliran Rina…". Host tetap bisa mengetik untuk pemain yang tidak punya HP.
- Saat menulis, hanya **kalimat terakhir** yang terlihat. Ini sengaja, supaya cerita penuh kejutan saat dibacakan di akhir.
- **Akhir:** cerita utuh dibacakan bersama, lalu bisa **disimpan** dan **dibagikan** (gambar atau teks, dengan nama penulis tiap kalimat).
- **Pengaturan:** jumlah giliran (1 atau 2 putaran), timer per giliran (opsional, 60 detik), dan pilihan "kalimat terakhir saja / seluruh cerita terlihat".

## 10. Skor dan leaderboard
- **Nilai poin** default seperti di §9 dan bisa diubah host di Pengaturan, misalnya "benar = 10".
- **Koreksi**: tombol **Batalkan** untuk poin terakhir, dan pengubahan manual (+/−) per tim dari layar skor.
- **Leaderboard** setelah tiap game dan di hasil akhir memuat:
  - peringkat
  - nama tim
  - total poin
  - jumlah tantangan berhasil
  - poin per game
- Di **hasil akhir** ada confetti dan "Juara" untuk peringkat 1. Tim lain mendapat sebutan hangat, misalnya "Tim paling kompak" atau "Tim paling heboh", yang dipilih host. Tidak ada label "kalah".
- Di **mode Bersama** tidak ada peringkat. Yang ada progress bar bersama dan perayaan saat target tercapai.

## 11. Kendali host
- Tombol besar di bawah layar, mudah dijangkau satu tangan.
- **Jeda** di setiap game. Timer berhenti dan layar tertutup supaya tidak ada yang mengintip.
- **Lewati soal / akhiri game lebih awal**, dengan skor yang sudah terkumpul tetap tercatat.
- **Layar "Jangan diintip"** sebelum menampilkan rahasia (G2, G3, G6), dengan tombol "Saya siap".
- Suara pendek opsional, bisa dimatikan: bunyi waktu habis, bunyi benar, lonceng menang.
- **Layar tetap menyala** selama game berjalan (Screen Wake Lock), supaya HP host tidak mati saat timer berjalan.
- Di mode Pemain pakai HP, host melihat siapa yang sudah bergabung dan sudah menjawab, dan bisa mengeluarkan atau memindahkan pemain antar tim.

## 12. Versi 2 (setelah versi 1 dipakai sungguhan)
- **Layar Tayang**: HP host mengendalikan laptop atau TV terpisah (HDMI/cast) yang menampilkan soal, timer, dan skor dengan huruf besar. Memakai saluran realtime yang sama dengan mode Pemain pakai HP. (Di versi 1, host yang ingin layar besar cukup membuka aplikasi di laptop yang tersambung ke TV.)
- **Gambar & Tebak di kanvas** yang ditayangkan.
- **Paket musim tambahan** (misalnya Pentakosta) dan pembuat soal sendiri oleh host.

## 13. Tampilan
- **Tema per musim** (§4): warna, ornamen (Natal: bintang, lampu, salju halus; Paskah: daun palma, bunga bakung, matahari terbit), dan ilustrasi ringan.
- **Kartu besar**, kontras tinggi, dan teks soal minimal sekitar 22px di HP supaya bisa dibacakan dan dilihat dari jauh.
- Animasi halus untuk transisi, membuka jawaban, dan confetti. Semua menghormati `prefers-reduced-motion`.
- Mobile-first, nyaman di tablet dan laptop. Untuk layar lebar: soal di kiri, skor di kanan.
- Tidak ramai dan tidak kekanak-kanakan. Hiasannya di pinggir, isinya tetap bersih.

## 14. Teknis
- **Stack**: Vite + Svelte 5 + TypeScript, sama dengan Dua Cerita supaya pola dan komponennya bisa dipakai ulang.
- **PWA offline**: semua konten ikut tersimpan, jadi mode Satu HP host bisa dimainkan tanpa internet setelah dibuka sekali.
- **Tanpa login, tanpa database.** Semua data sesi ada di `localStorage` perangkat host: sesi aktif, pemain dan tim, pengaturan poin, cerita tersimpan, item yang sudah keluar.
- **Realtime (mode Pemain pakai HP)**: **Supabase Realtime** (broadcast + presence, tanpa tabel), sama dengan ruang Dua HP di Dua Cerita.
  - **Perangkat host adalah sumber kebenaran.** Host mengirim keadaan game. HP pemain hanya mengirim aksi (jawaban, tanda bingo, kalimat), lalu host yang menilai dan mencatat skor.
  - Jawaban benar tidak dikirim ke HP pemain sebelum dibuka, supaya tidak bisa diintip.
  - Kalau sambungan putus, skor tetap aman di perangkat host.
- **Struktur modular**: setiap game adalah satu modul `games/<id>/` berisi logika murni (reducer + tes), layar, dan daftar konten yang dibutuhkannya. Ada **registry** game, jadi menambah game baru tidak mengubah kode inti.
- **Konten** berupa JSON per musim per game, misalnya `content/natal/kuis.json`, divalidasi skema Zod dan dites otomatis (referensi wajib, label kategori, `noPlay`, tidak ada duplikat).
- **Deploy**: GitHub Actions → GitHub Pages, sama dengan Dua Cerita.
- **Model data (ringkas)**:
  ```ts
  type Season = 'natal' | 'paskah';
  interface Player { id: string; name: string; teamId: string; connected?: boolean } // connected hanya di mode HP
  interface Team { id: string; name: string; color: string; members: string[] }   // id Player
  interface Session {
    id: string; season: Season; mode: 'tim' | 'bersama';
    device: 'host' | 'hp';                    // mode perangkat
    roomCode?: string;                        // hanya di mode HP
    teams: Team[];
    scoring: Record<string, number>;         // nilai poin yang bisa diatur host
    games: GameRun[];                         // game yang sudah/sedang dimainkan
    log: ScoreEvent[];                        // setiap poin (bisa dibatalkan)
    startedAt: string;
  }
  interface ScoreEvent { id: string; gameRunId: string; teamId: string; points: number; reason: string; at: string }
  ```
  Total skor = jumlah `log`. Karena poin disimpan sebagai catatan, membatalkan poin cukup dengan menghapus satu catatan, dan rekap per game bisa dihitung ulang kapan saja.

## 15. Volume konten versi 1 (Natal)
| Game | Jumlah | Catatan |
|---|---|---|
| Kuis | 120 soal | Anak/Mudah/Sedang/Sulit × 30. Sekitar 50% Alkitab, 30% Tradisi, 20% Umum |
| Peragakan | 100 kata | 40 Anak (dengan emoji), 60 Umum |
| Siapakah Aku? | 30 identitas | masing-masing 3 petunjuk |
| Tebak Emoji | 45 soal | 15 per level, masing-masing dengan 3 opsi pengecoh |
| Bingo | 48 kata | cukup untuk kartu acak 5×5 |
| Gambar & Tebak | 80 kata | 30 Anak, 50 Umum |
| Cerita Bersama | 10 kalimat pembuka | |

Paket Paskah menyusul dengan jumlah yang sama.

**Minimum supaya bisa dimainkan**: konten adalah pekerjaan terbesar proyek ini (sekitar 430 item per musim, semuanya direview). Setiap game boleh dirilis dengan sekitar sepertiga jumlah di atas, misalnya 40 soal kuis, lalu ditambah bertahap.

## 16. Bukan cakupan versi 1
- Layar Tayang terpisah yang dikendalikan dari HP (versi 2). Mode Pemain pakai HP **termasuk** versi 1.
- Akun, login, atau penyimpanan di server.
- Kanvas menggambar digital (versi 2).
- Editor soal buatan host (versi 2).
- Bahasa selain Indonesia.

## 17. Tahapan
Sesuai brief, setiap fase dikerjakan setelah fase sebelumnya disetujui.

| Fase | Isi | Hasil |
|---|---|---|
| 1. Analisis | Kritik konsep | ✅ selesai (di percakapan) |
| 2. PRD | Dokumen ini | ✅ disetujui (v0.2) |
| 3. Alur pengguna ✅ | Alur host dan pemain per game di kedua mode perangkat, termasuk kasus salah ketuk, jeda, lanjut setelah HP mati, dan pemain putus sambungan | `docs/USER-FLOW.md` |
| 4. Desain UI/UX | Katalog layar dengan tema Natal (dan contoh Paskah untuk menguji sistem tema) | `design/index.html` |
| 5. Arsitektur | Struktur folder, skema konten, registry game, model data | `docs/ARSITEKTUR.md` |
| 6. Implementasi | Fondasi → G1 → G2+G3 → G4 → G7 → G5 → G6 (mode Satu HP host), lalu ruang realtime → G1, G4, G5, G7 versi HP. Masing-masing diuji sebelum lanjut | aplikasi tayang |
| 7. Pengujian | Tes otomatis + uji e2e + **uji coba nyata di satu acara keluarga** | catatan perbaikan |

Konten ditulis bersamaan dengan fase 4–6, per game, lalu direview.

## 18. Keputusan Owen (semua sudah diputuskan, 12 Desember 2026)
1. **Nama**: FamFancy — *Family • Fun • Fellowship*.
2. **Repo**: `famfancy`, tayang di `owenwattimena.github.io/famfancy/`. Repo GitHub dibuat Owen.
3. **Reviewer konten Alkitab**: Owen sendiri.
4. **Terjemahan**: penomoran dan istilah mengikuti TB (LAI). Ringkasan memakai bahasa sendiri, tanpa kutipan ayat panjang.
5. **Mode Individu** dilebur ke Tim (tim berisi 1 orang).
6. **Bonus kecepatan kuis**: tidak ada di mode Satu HP host, opsional (default mati) di mode Pemain pakai HP.
7. **Gambar & Tebak versi 1** = mode kertas. Kanvas di versi 2.
8. **Skor tim di mode HP** = 10 × persentase anggota tim yang benar.
9. **Supabase**: project baru khusus FamFancy.
10. **Mode perangkat**: Satu HP host + Pemain pakai HP, keduanya di versi 1. Mode HP butuh internet.
