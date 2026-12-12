# Alur Pengguna: FamFancy

> Versi 0.1 · 12 Desember 2026 · Status: **disetujui Owen** (termasuk semua usulan §10)
> Dasar: [PRD.md](PRD.md) v0.2. Fase 3 dari 7.

Dokumen ini menjelaskan **apa yang dilihat dan dilakukan** host dan pemain, langkah demi langkah, termasuk kalau ada yang salah. Tampilan visual dibahas di Fase 4. Kode dan struktur data dibahas di Fase 5.

---

## 0. Istilah
| Istilah | Arti |
|---|---|
| **Host** | Orang yang memimpin permainan dan memegang perangkat utama (HP, tablet, atau laptop). |
| **Perangkat host** | Perangkat yang menyimpan sesi dan skor. Hanya ada satu. |
| **HP pemain** | HP milik pemain, hanya dipakai di mode **Pemain pakai HP**. |
| **Mode HOST** | Singkatan untuk mode perangkat *Satu HP host*. |
| **Mode HP** | Singkatan untuk mode perangkat *Pemain pakai HP*. |
| **Ruang** | "Kamar" realtime di mode HP, punya kode 4 huruf (misalnya `KDLR`). |
| **Sesi** | Satu acara, dari mulai sampai hasil akhir. Bisa berisi beberapa game. |
| **Ronde** | Satu giliran di dalam game, misalnya satu soal kuis atau satu giliran peragaan. |

Penanda di dokumen ini:
- **[H]** layar di perangkat host.
- **[P]** layar di HP pemain.
- `H-xx` / `P-xx` adalah kode layar yang dipakai di Fase 4 (lihat §9).

---

## 1. Alur besar
```
[H] Beranda
 ├─ Ada sesi yang belum selesai? → "Lanjutkan sesi" / "Mulai baru"
 └─ Mulai baru
     → Pilih musim (Natal / Paskah)
     → Pilih mode perangkat (HOST / HP)
     → Pemain & tim            ← mode HOST: host mengetik
                               ← mode HP: pemain bergabung lewat QR (§3)
     → Pilih mode main (Tim / Bersama)
     → [ Pilih game → Cara main → Main → Skor ronde ] × n
     → Hasil akhir → Main lagi / Selesai
```
- Urutan langkah sengaja dibuat pendek: dari membuka aplikasi sampai game pertama cukup **±1 menit** di mode HOST.
- Setiap layar punya tombol **Kembali**. Kembali tidak pernah menghapus skor.

---

## 2. Persiapan sesi [H]

### 2.1 Beranda `H-01`
- Logo FamFancy, tagline "Jadikan setiap kumpul istimewa".
- Tombol utama **Mulai main**.
- Kalau ada sesi tersimpan yang belum selesai: kartu **"Lanjutkan sesi: Natal · 3 tim · 2 game dimainkan"** di atas tombol Mulai main.
  - Mulai baru saat masih ada sesi lama → konfirmasi "Sesi lama akan diarsipkan". Sesi lama tidak dihapus, masuk ke **Riwayat**.
- Menu kecil: **Cetak kartu Bingo**, **Cerita tersimpan**, **Riwayat**, **Pengaturan**.

### 2.2 Pilih musim `H-02`
- Dua kartu besar: **Natal** dan **Paskah**. Paskah ditandai "Segera" sampai paket kontennya siap.
- Memilih musim langsung mengganti tema warna.

### 2.3 Pilih mode perangkat `H-03`
Dua kartu, masing-masing dengan penjelasan satu kalimat:
- **Satu HP** — "Kamu yang memegang HP, yang lain menjawab dengan suara. Tidak butuh internet."
- **Semua pakai HP** — "Pemain menjawab dari HP masing-masing. Butuh internet."
  - Kalau tidak ada internet saat itu: kartu ini nonaktif dengan tulisan "Butuh internet".

### 2.4 Pemain & tim — mode HOST `H-04`
1. Host memilih **jumlah tim** (2–6) atau **"Main sendiri-sendiri"** (setiap pemain jadi tim 1 orang).
2. Host mengisi pemain. Dua cara:
   - **Ketik nama** satu per satu (Enter untuk menambah berikutnya), atau
   - **Hanya jumlah**: "Tim Betlehem: 4 orang". Cocok kalau host malas mengetik nama.
3. **Bagi otomatis** → pemain diacak rata ke tim. Bisa **Kocok ulang**, lalu pindahkan satu pemain dengan mengetuk namanya → pilih tim.
4. Nama tim default dari musim (Betlehem, Nazaret, …). Ketuk nama tim untuk mengganti.
5. **Lanjut** aktif kalau setiap tim punya minimal 1 orang.

### 2.5 Pilih mode main `H-05`
- **Tim** (bersaing) atau **Bersama** (satu target bersama).
- Kalau hanya 1 tim, mode Bersama otomatis dipilih dan layar ini dilewati.

### 2.6 Pilih game `H-06`
- Kartu tujuh game, masing-masing berisi: durasi, jumlah pemain ideal, tingkat keramaian, tanda ✓ "sudah dimainkan".
- Di mode HP, kartu game yang mendukung HP diberi tanda 📱. Game lain tetap bisa dipilih dan dimainkan secara fisik (lihat §4.3).
- Pita skor sementara di atas layar (mode Tim) atau progress bar ⭐ (mode Bersama).
- Tombol **Selesai & lihat hasil** di bawah.

---

## 3. Ruang di mode HP

### 3.1 Host membuat ruang `H-07`
1. Setelah memilih mode HP, ruang langsung dibuat. Layar menampilkan:
   - **QR besar** dan **kode 4 huruf** (`KDLR`) dengan alamat pendek di bawahnya.
   - Daftar pemain yang sudah bergabung, dikelompokkan per tim, muncul satu per satu dengan animasi.
2. Pengaturan tim di layar ini:
   - **Pemain memilih tim sendiri** (default), atau
   - **Host membagi** (tombol Bagi otomatis seperti §2.4).
3. Host bisa menambah **pemain tanpa HP**: "+ Tambah pemain tanpa HP" → ketik nama → pilih tim.
4. Host bisa mengetuk nama pemain untuk **memindahkan tim**, **mengganti nama**, atau **mengeluarkan**.
5. **Mulai** aktif kalau ada minimal 1 pemain dan setiap tim punya minimal 1 orang.

### 3.2 Pemain bergabung [P]
```
Pindai QR / buka alamat + ketik kode
 → P-01 Isi nama ("Nama kamu?")             ← diingat di HP untuk acara berikutnya
 → P-02 Pilih tim (kartu tim berwarna)      ← dilewati kalau host yang membagi
 → P-03 Lobi: "Kamu di Tim Betlehem 🎉 Tunggu host memulai…"
```
- Tidak perlu install, login, atau izin apa pun.
- Nama kembar dalam satu ruang → otomatis diberi akhiran ("Rina 2"), dan pemain bisa menggantinya.
- **Kode salah / ruang sudah selesai** → pesan "Ruang tidak ditemukan. Cek lagi kodenya ke host."
- **Bergabung saat game sudah berjalan** → boleh. Pemain masuk lobi dengan tulisan "Game sedang berjalan, kamu ikut mulai soal berikutnya".

### 3.3 Layar pemain di sela game [P] `P-04`
- Nama tim, warna tim, dan skor tim (mode Tim) atau progress bar bersama (mode Bersama).
- Tulisan "Host sedang memilih game…".
- Kalau game berikutnya dimainkan secara fisik: "Game ini dimainkan langsung. Lihat ke depan! 👀"

---

## 4. Pola umum di setiap game

### 4.1 Urutan tetap
```
Cara main (H-10) → Pengaturan game (opsional, terlipat) → Mulai
  → ronde … ronde
  → Skor game (H-11)
  → kembali ke Pilih game
```
- **Cara main**: maksimal 4 poin pendek dengan ikon, ditulis untuk **dibacakan keras** oleh host. Ada tombol **Lewati**, dan layar ini tidak muncul lagi untuk game yang sudah pernah dimainkan di sesi yang sama.
- **Pengaturan game** tertutup secara default dengan nilai bawaan yang masuk akal. Host cukup menekan Mulai.

### 4.2 Kendali yang selalu ada [H]
| Kendali | Perilaku |
|---|---|
| **Jeda** ⏸ | Timer berhenti, layar ditutup tirai ("Dijeda"). Di mode HP, layar pemain juga tertutup. Tekan lagi untuk lanjut. |
| **Batalkan poin terakhir** ↩ | Muncul sebagai snackbar 5 detik setelah setiap poin ("+10 Betlehem · Batalkan"). Setelah itu masih bisa lewat layar skor. |
| **Lewati** | Lewati soal/kata ini tanpa poin. |
| **Akhiri game** | Konfirmasi "Akhiri sekarang? Skor yang sudah didapat tetap tersimpan." → Skor game. |
| **Skor** | Lembar skor bisa dibuka kapan saja dari pita skor. Di sana ada **+/−** manual per tim. |

### 4.3 Game fisik di mode HP
Untuk Peragakan, Siapakah Aku, dan Gambar & Tebak, perangkat host berjalan persis seperti mode HOST. HP pemain hanya menampilkan `P-04` ("Lihat ke depan!") dan skor tim yang ikut berubah.

### 4.4 Layar "Jangan diintip" `H-12`
Dipakai sebelum menampilkan rahasia (G2, G3, G6):
1. Layar penuh berwarna gelap: "**Oper HP ke Rina** (Tim Nazaret). Yang lain jangan ngintip!"
2. Tombol **Saya siap** harus **ditekan tahan 1 detik**, supaya tidak terpencet tidak sengaja.
3. Rahasia baru tampil setelah itu.

### 4.5 Skor game `H-11`
- Mode Tim: urutan tim dengan poin dari game ini dan total sementara, animasi naik-turun peringkat.
- Mode Bersama: ⭐ yang terkumpul dan sisa ke target.
- Tombol **Pilih game berikutnya** dan **Selesai & lihat hasil**.

---

## 5. Alur per game
Setiap game ditulis untuk mode HOST dulu, lalu perbedaannya di mode HP.

### G1. Kuis Hari Raya

**Mode HOST**
```
H-20 Soal: nomor soal, teks soal besar, 4 opsi (A–D), timer berpikir, "Giliran: Tim Betlehem"
  → Host membacakan soal dan opsi
  → Tim menjawab dengan suara → host mengetuk opsi yang disebut
  → "Kunci jawaban?" (tombol Kunci, atau ketuk opsi lain untuk mengganti)
  → H-21 Buka jawaban:
       benar → +10, confetti kecil
       salah → "Lempar ke tim lain?"  → host mengetuk tim yang angkat tangan duluan
                                         → tim itu menjawab → benar +5 / salah 0
                                      → atau "Tidak ada" → lanjut
  → Pembahasan singkat + ayat (misalnya "Luk 2:7")
  → Soal berikutnya (giliran pindah ke tim berikutnya)
```
- Waktu habis tidak otomatis menyalahkan. Timer hanya berbunyi, lalu host tetap yang mengetuk.
- Salah ketuk opsi sebelum dikunci → cukup ketuk opsi lain. Sesudah dikunci → **Batalkan** (snackbar) mengembalikan ke layar soal.

**Mode HP**
```
H-22 Soal: teks soal + 4 opsi berwarna (▲ ◆ ● ■), timer, penghitung "12/15 sudah menjawab"
P-20 Soal di HP: teks soal kecil + 4 tombol besar berwarna, masing-masing dengan teks opsinya
  → Pemain mengetuk jawaban → P-21 "Jawaban terkirim ✓" (bisa diganti selama waktu belum habis)
  → Waktu habis ATAU semua sudah menjawab → H-23 Buka jawaban otomatis:
       grafik jumlah pemilih tiap opsi, jawaban benar disorot
       poin per tim (rumus di bawah), pembahasan + ayat
  → P-22 di HP: "Benar! 🎉" / "Belum tepat" + jawaban benar + poin timnya
  → Host menekan Soal berikutnya
```
- **Rumus skor**: 10 × (jumlah anggota tim yang menjawab benar ÷ jumlah anggota tim **yang tersambung**), dibulatkan. Pemain tanpa HP tidak ikut dihitung, supaya tim tidak dirugikan.
- **Tim tanpa HP sama sekali**: host bisa mengetuk "Tim Emaus menjawab: B" di layar host. Jawaban itu dihitung sebagai jawaban seluruh tim.
- **Bonus kecepatan** (kalau dinyalakan): +5 untuk yang paling cepat, turun bertahap sampai +0. Bonus tim = rata-rata bonus anggotanya yang benar.
- Tidak ada lemparan soal di mode HP.

### G2. Peragakan
```
H-30 Giliran: "Tim Nazaret · pemeraga: Rina" (dipilih bergiliran, bisa diganti host)
  → H-12 Jangan diintip → HP dipegang Rina
  → H-31 Ronde berjalan (60 detik):
       kata besar di tengah (+ emoji untuk level Anak)
       tombol besar: ✓ Benar (+10)   → Lewati (sisa: 3)
       tim menebak dengan suara
  → Waktu habis → bunyi → H-32 Rekap ronde: daftar kata ✓ dan ✗
       host bisa mengetuk kata untuk mengoreksi (✓ ↔ ✗)
  → Konfirmasi → poin masuk → giliran tim berikutnya
```
- Kata yang dilewati kembali ke tumpukan dan bisa muncul lagi di ronde tim lain.
- Ketuk ✓ tidak sengaja → koreksi di Rekap ronde. Tidak ada tombol Batalkan selama ronde berjalan, supaya layar tetap sederhana.
- **Jeda** selama ronde → tirai menutup kata.

### G3. Siapakah Aku?
```
H-40 Giliran: "Penebak: Opa Yan (Tim Galilea)"
  → H-41 "Opa Yan, balik badan / tutup mata dulu ya!" → tombol Tahan untuk lihat
  → H-42 Identitas tampil besar ("MARIA") untuk semua kecuali penebak, selama 5 detik
       → otomatis tertutup → H-43 Layar tanya:
           penghitung pertanyaan besar, tombol +1 Pertanyaan
           tombol Petunjuk (−5), tombol Tertebak!, tombol Menyerah
           tombol 👁 Lihat lagi (tahan) untuk yang lupa
  → Tertebak! → poin sesuai jumlah pertanyaan (≤5: +20, ≤10: +15, ≤20: +10), dikurangi petunjuk
  → Menyerah / batas pertanyaan habis → identitas dibuka, 0 poin
  → Identitas + 1 kalimat penjelasan + ayat
```
- Ketuk +1 berlebih → ketuk angka penghitung untuk mengurangi.

### G4. Tebak Emoji

**Mode HOST**
```
H-50 Rangkaian emoji besar (⭐ + 👶 + 🐑)
  → Semua tim berebut, angkat tangan
  → Host mengetuk tim yang menjawab → Benar / Salah
       Salah → tim lain boleh mencoba (tim yang salah tidak boleh menjawab lagi di soal ini)
  → Belum ada yang tahu → tombol Petunjuk: 1) kategori, 2) huruf awal, 3) jumlah kata
  → Benar → poin (+10 / +7 / +4 tergantung petunjuk yang sudah dibuka) → jawaban + pembahasan
  → Tidak ada yang benar → Buka jawaban, 0 poin
```

**Mode HP**
- Seperti G1 mode HP: emoji di layar host, **4 opsi jawaban** di HP pemain.
- Petunjuk dibuka host kapan saja. Nilai jawaban mengikuti jumlah petunjuk yang sudah terbuka **saat pemain itu menjawab**.

### G5. Bingo Hari Raya

**Persiapan kartu cetak (mode HOST, sebelum acara)** `H-60`
```
Beranda → Cetak kartu Bingo
  → Pilih musim, jumlah kartu (misalnya 20)
  → Pratinjau → Cetak (halaman cetak browser, 4 kartu per halaman A4)
  → Setiap kartu bertuliskan nomor kartu + kode cetak (misalnya "No. 07 · NTL-3F9K")
```

**Main dengan kartu cetak**
```
H-61 Pilih pola (baris/kolom/diagonal · 4 sudut · kartu penuh) + masukkan kode cetak
  → H-62 Undi: tombol besar Undi kata → animasi → kata tampil besar
       riwayat kata yang sudah keluar di bawah
  → Ada yang teriak "Bingo!" → tombol Periksa kartu → ketik nomor kartu
  → H-63 Kartu digambar ulang, kotak yang cocok disorot
       pola terpenuhi → "BINGO SAH! 🎉" → pilih tim pemilik kartu → +20
       belum → "Belum bingo, lanjut!" (tanpa hukuman)
  → Lanjut undi untuk juara berikutnya, atau Akhiri game
```

**Mode HP**
```
P-60 Kartu 5×5 di HP masing-masing (setiap pemain beda kartu)
  → Host mengundi di H-62 → kata juga tampil di atas kartu pemain
  → Pemain mengetuk kotak untuk menandai (bisa dibatalkan dengan mengetuk lagi)
  → Tombol BINGO! → dikirim ke host
  → Host memeriksa otomatis berdasarkan kata yang sudah keluar (tanda pemain tidak dipercaya)
       sah → H-64 "Rina (Tim Nazaret) BINGO! 🎉" di host dan semua HP → +20 untuk timnya
       belum → hanya ke HP Rina: "Belum, cek lagi ya 🙂"
```
- **Dua orang bingo bersamaan** (diundi kata yang sama) → keduanya sah, keduanya dapat poin.
- Opsi **Tandai otomatis** (pengaturan game) untuk anak kecil: kotak tertandai sendiri saat katanya keluar.

### G6. Gambar & Tebak (mode kertas)
```
H-70 "Siapkan kertas/papan dan spidol 🖍️"
  → Giliran: "Tim Betlehem · penggambar: Kak Dina"
  → H-12 Jangan diintip → kata tampil (tahan untuk lihat) → HP diserahkan kembali ke host
  → H-71 Timer 60 detik besar di layar host, penggambar mulai menggambar
       tombol ✓ Tertebak (+10)
  → Waktu habis tanpa tebakan → "Tim lain boleh mencuri!" (10 detik)
       host mengetuk tim yang benar (+5) atau Tidak ada
  → Kata dibuka → giliran berikutnya
```
- Satu kata per giliran. Jumlah ronde mengikuti pengaturan.

### G7. Cerita Bersama

**Mode HOST**
```
H-80 Pilih kalimat pembuka (3 pilihan acak, bisa diganti) → urutan penulis (diacak, bisa diubah)
  → H-81 Giliran: "Giliran Oma Ria"
       kalimat terakhir saja yang terlihat (sesuai pengaturan)
       kotak ketik besar + tombol Selesai
       pilihan: dioper ke Oma Ria, atau host mengetik ucapannya
  → … sampai semua giliran selesai
  → H-82 Pembacaan: cerita utuh tampil kalimat per kalimat (ketuk untuk kalimat berikutnya),
       dengan nama penulis tiap kalimat, supaya bisa dibacakan dengan dramatis
  → H-83 Simpan · Bagikan gambar · Bagikan teks
```

**Mode HP**
- Pemain yang mendapat giliran melihat `P-80` di HP-nya: kalimat terakhir + kotak ketik.
- Pemain lain melihat "✍️ Rina sedang menulis…".
- Pemain tanpa HP: host mengetik untuknya dari `H-81`.
- **Pemain tidak merespons 60 detik** (kalau timer dinyalakan) atau putus sambungan → host bisa **Lewati giliran** atau **Ketik untuknya**.
- Di akhir, pembacaan berjalan di layar host. HP pemain ikut menampilkan kalimat yang sama.

---

## 6. Hasil akhir `H-90`
```
Mode Tim:
  Hitungan mundur → Juara 1 tampil dengan confetti dan lonceng
  → Tim lain tampil satu per satu dari bawah, masing-masing dengan sebutan hangat
    (host memilih dari daftar: "Tim paling kompak", "Tim paling heboh", "Tim pantang menyerah", …)
  → Rekap: poin per game per tim
Mode Bersama:
  Progress bar terisi → target tercapai? "Kita berhasil bersama! ⭐" : "Hampir! Seru banget hari ini"
```
- Tombol: **Bagikan hasil** (gambar), **Main lagi** (tim sama, skor nol), **Selesai**.
- Di mode HP, semua HP pemain ikut menampilkan hasil akhir, lalu ruang ditutup saat host menekan Selesai.

---

## 7. Kasus khusus

### 7.1 Perangkat host
| Kejadian | Yang terjadi |
|---|---|
| HP host mati, tab tertutup, atau browser di-refresh | Saat dibuka lagi, Beranda menampilkan **Lanjutkan sesi**. Sesi kembali ke awal ronde yang sedang berjalan (bukan ke tengah timer). Skor yang sudah dicatat aman. |
| Layar host hampir mati karena diam | Tidak terjadi: layar dikunci tetap menyala selama game (Wake Lock). |
| Aplikasi di latar belakang (host membuka WhatsApp) | Timer dihitung dari jam, bukan dari hitungan detik, jadi tetap akurat saat kembali. Kalau waktunya sudah habis, langsung tampil "Waktu habis". |
| Host salah ketuk tim/poin | Batalkan (snackbar 5 detik) atau +/− manual di lembar skor. |
| Host tidak sengaja menekan Kembali di tengah game | Muncul konfirmasi "Keluar dari game? Skor tetap tersimpan". |
| Aplikasi dibuka di dua tab | Tab kedua menampilkan "Sesi ini sedang terbuka di tab lain" dan tidak bisa mengubah skor. |

### 7.2 Mode HP: sambungan
| Kejadian | Yang terjadi |
|---|---|
| HP pemain putus atau terkunci | Nama pemain di layar host jadi abu-abu. Saat tersambung lagi, pemain otomatis kembali ke ruang dan tim yang sama, ke layar yang sedang berjalan. |
| Pemain menutup browser lalu memindai QR lagi | Dikenali sebagai pemain yang sama (identitas tersimpan di HP-nya). Tidak perlu isi nama lagi. |
| Pemain ganti HP | Masuk sebagai pemain baru. Host bisa menggabungkan dengan nama lamanya dari daftar pemain. |
| Internet host putus | Banner di host: "Sambungan terputus, mencoba lagi…". HP pemain menampilkan "Menunggu host…". Game di host tetap bisa dijeda. Kalau tersambung lagi, semua lanjut. |
| Internet host putus lama | Host bisa memilih **Lanjut tanpa HP pemain**: sesi turun ke mode HOST, skor tetap, game yang sedang berjalan dilanjutkan dengan cara mode HOST. |
| Pemain menjawab tepat saat waktu habis | Yang dihitung adalah jawaban yang **diterima host** sebelum waktu habis. Batas toleransi kecil (±0,5 detik) untuk jeda internet. |
| Pemain mencoba curang (misalnya membuka dua tab) | Satu HP = satu pemain. Tab kedua di HP yang sama menampilkan "Kamu sudah terbuka di tab lain". |

### 7.3 Pemain dan tim di tengah sesi
| Kejadian | Yang terjadi |
|---|---|
| Ada orang yang baru datang | Mode HOST: host menambah nama di lembar tim. Mode HP: pindai QR, masuk mulai ronde berikutnya. |
| Ada yang pulang duluan | Host menghapus atau mengeluarkan pemain. Poin timnya tidak berkurang. |
| Satu tim tinggal 0 orang | Host diminta memindahkan pemain lain atau menghapus tim. Skor tim yang dihapus tetap tercatat di rekap. |
| Tim ingin ganti nama di tengah sesi | Bisa kapan saja dari lembar skor. |

### 7.4 Konten
| Kejadian | Yang terjadi |
|---|---|
| Soal di level/kategori yang dipilih habis | Pemberitahuan "Soal level Sulit sudah habis" → pilihan ambil dari level lain atau mengakhiri game. |
| Semua soal pernah keluar di sesi sebelumnya | Aplikasi mulai mengulang dari yang paling lama keluar. Host bisa reset riwayat di Pengaturan. |
| Host menemukan soal yang keliru | Tombol kecil 🚩 **Laporkan soal** di layar pembahasan. Dicatat di perangkat dan bisa dikirim ke Owen (lewat teks yang bisa disalin), tanpa server. |

---

## 8. Pengaturan `H-95`
- **Suara**: nyala/mati.
- **Nilai poin**: ubah poin bawaan per game.
- **Tampilan**: ukuran teks (Normal / Besar / Sangat besar), kurangi animasi.
- **Riwayat soal**: reset.
- **Tentang**: versi aplikasi, sumber dan catatan terjemahan (TB LAI, ringkasan dengan bahasa sendiri).

---

## 9. Daftar layar (untuk Fase 4)
| Kode | Layar | Kode | Layar |
|---|---|---|---|
| H-01 | Beranda | H-50 | Tebak Emoji: soal |
| H-02 | Pilih musim | H-60 | Bingo: cetak kartu |
| H-03 | Pilih mode perangkat | H-61 | Bingo: pola & kode cetak |
| H-04 | Pemain & tim (HOST) | H-62 | Bingo: undi |
| H-05 | Pilih mode main | H-63 | Bingo: periksa kartu |
| H-06 | Pilih game | H-64 | Bingo: pengumuman pemenang (HP) |
| H-07 | Ruang & QR (HP) | H-70 | Gambar & Tebak: persiapan |
| H-10 | Cara main | H-71 | Gambar & Tebak: timer |
| H-11 | Skor game | H-80 | Cerita: pembuka & urutan |
| H-12 | Jangan diintip | H-81 | Cerita: giliran menulis |
| H-20 | Kuis: soal (HOST) | H-82 | Cerita: pembacaan |
| H-21 | Kuis: buka jawaban (HOST) | H-83 | Cerita: simpan & bagikan |
| H-22 | Kuis: soal (HP) | H-90 | Hasil akhir |
| H-23 | Kuis: buka jawaban (HP) | H-95 | Pengaturan |
| H-30 | Peragakan: giliran | P-01 | Pemain: isi nama |
| H-31 | Peragakan: ronde | P-02 | Pemain: pilih tim |
| H-32 | Peragakan: rekap ronde | P-03 | Pemain: lobi |
| H-40 | Siapakah Aku: giliran | P-04 | Pemain: di sela game |
| H-41 | Siapakah Aku: penebak balik badan | P-20 | Pemain: jawab kuis/emoji |
| H-42 | Siapakah Aku: identitas | P-21 | Pemain: jawaban terkirim |
| H-43 | Siapakah Aku: layar tanya | P-22 | Pemain: hasil soal |
| | | P-60 | Pemain: kartu bingo |
| | | P-80 | Pemain: menulis cerita |

Komponen bersama: pita skor, lembar skor, tirai jeda, snackbar Batalkan, timer, confetti.

---

## 10. Tambahan terhadap PRD (disetujui Owen, 12 Desember 2026)
1. **HP pemain menampilkan teks soal dan teks opsi** (G1/G4 mode HP), tidak hanya tombol warna seperti di PRD. Alasannya, banyak keluarga main tanpa TV, sehingga layar host sulit dibaca dari jauh.
2. **Penyebut skor tim mode HP = anggota yang tersambung**, bukan seluruh anggota. Tim tanpa HP sama sekali menjawab lewat host.
3. **Tombol "Saya siap" ditekan tahan 1 detik** di layar Jangan diintip.
4. **Laporkan soal 🚩** tanpa server: catatan disimpan di perangkat lalu disalin ke Owen.
5. **Opsi Tandai otomatis** di Bingo mode HP untuk anak kecil.
6. **Riwayat sesi**: sesi lama diarsipkan, bukan dihapus.
