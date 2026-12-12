# Kage Whistle (v6.1)

**Kage Whistle** adalah permainan web interaktif berbasis **HTML5 Canvas 2D** dan **Web Audio API** di mana pemain mengendalikan entitas bayangan menggunakan suara siulan (atau suara bicara biasa melalui *Baby Mode*) untuk melayang, meluncur, menghindari sinar matahari, menaklukkan gua, memanjat lembah salju, hingga menghadapi pertarungan boss matahari bergaya *Cuphead*.

* **Live Demo:** [https://kage-whistle-three.vercel.app](https://kage-whistle-three.vercel.app)

* **Repositori GitHub:** [https://github.com/MichaelTarigan1615/kage-whistle](https://github.com/MichaelTarigan1615/kage-whistle)

* **Konteks Akademik:** Tugas Akhir Mata Kuliah *Sistem Media Interaktif* — S-1 Ilmu Komputer, Fasilkom-TI, Universitas Sumatera Utara (USU)

* **Penyusun:** Michael Pranata Tarigan (Tim ShadowEncoder)

## Fitur Utama & Mode Permainan (v6.1)

Permainan menerapkan sistem progresi bertahap dari mode dasar hingga tantangan puncak.

| Mode | Syarat Terbuka | Deskripsi Gameplay | Indikator Lobby | 
| ----- | ----- | ----- | ----- | 
| **DAY** | Terbuka sejak awal | 6 level bertahan hidup yang terbagi menjadi Zona Pagi (Lv 1–3, kabut fajar) dan Zona Siang (Lv 4–6, matahari terik dengan pengurangan energi lebih cepat). | Total bintang (`★ X/18`) | 
| **NIGHT** | Selesai minimal 1 level **DAY** | Eksplorasi hutan malam tanpa batas (*endless*) ke kiri maupun kanan tanpa ancaman matahari, lengkap dengan suasana jangkrik, burung hantu, dan lolongan serigala. | Mode Eksplorasi | 
| **CAVE** | Selesai seluruh 6 level **DAY** | 6 lantai (*floor*) gua gelap tanpa matahari dengan sistem nyawa *carry-over*, rintangan stalaktit, kelelawar, jurang, *updraft*, dan kristal gua. | Progres lantai (`X/6`) | 
| **VALLEY** | Selesai minimal 1 lantai **CAVE** | Pendakian vertikal (*Sky Jump*) pada jalur seimbang `540 px` bersalju dengan zona ketinggian meningkat (`250 m` / `600 m` / `1.050 m` / `1.600 m`), platform bergerak makin cepat, dan platform Awan sekali pijak di `1.050 m+`. | Rekor ketinggian (`m`) | 
| **REALM** | Khusus Mode Normal: `18/18` **DAY**, `6/6` **CAVE**, dan `1.000 m` **VALLEY** | Arena pertarungan boss bergaya *Cuphead* (`1440×720`) dengan 5 nyawa, tembakan *Shadow Echo* otomatis saat bersiul, orb *Parry Super Gema* (+1 nyawa & *burst damage*), serta 3 boss matahari 2 fase (**Helios**, **Apollo**, **Luminous**) dengan arena dan *backsound* unik. | Progres boss (`X/3 Boss`) | 

## Kontrol & Aksesibilitas

| Aspek | Mode Normal (Siulan FFT) | Baby Mode (Kontrol Suara) | 
| ----- | ----- | ----- | 
| **Deteksi Audio** | Web Audio API FFT murni dengan *adaptive noise floor*, filter harmonik ke-2 (`2f0`), dan filter anti-teriak. | Deteksi RMS & *pitch* adaptif untuk suara bicara biasa tanpa perlu bisa bersiul. | 
| **Meluncur (*Glide*)** | Siulan nada sedang. | Suara bicara normal. | 
| **Terbang (*Lift*)** | Siulan nada tinggi. | Suara bicara lebih lantang atau bernada lebih tinggi. | 
| **Arah Gerak** | Tombol keyboard `A` / `D` atau Panah Kiri / Kanan, serta tombol sentuh `<` / `>` di layar (tetap tampil di potret maupun lanskap). | Sama dengan Mode Normal. | 
| **Penyimpanan Progres** | Tersimpan di profil `normal` (termasuk migrasi otomatis simpanan v4/v5). | Tersimpan terpisah di profil `baby`; menampilkan lencana `BABY MODE • KONTROL SUARA` di Lobby dan menyembunyikan Mode **REALM**. | 

## Arsitektur & Struktur Berkas

Proyek ini dibangun tanpa *framework* eksternal berat—menggunakan **Vanilla JavaScript (ES Modules)**, **HTML5 Canvas 2D**, **Web Audio API**, dan **Tailwind CSS**, serta dilengkapi manifes PWA agar nyaman dimainkan layar penuh di perangkat seluler.

| Berkas | Peran Utama | 
| ----- | ----- | 
| `index.html` | Struktur antarmuka kanvas penuh, HUD minimalis, Lobby, modal pilihan level/boss, dan modal Settings. | 
| `style.css` | Gaya visual responsif desktop & ponsel, animasi transisi, dan tata letak tombol kontrol sentuh. | 
| `manifest.json` | Konfigurasi PWA (*Progressive Web App*) untuk dukungan *fullscreen* dan orientasi layar di ponsel. | 
| `js/levels.js` | Definisi 6 level DAY, 6 lantai CAVE, konfigurasi zona VALLEY, dan data 3 boss REALM. | 
| `js/storage.js` | Pengelolaan `localStorage` dengan pemisahan profil Normal vs Baby Mode serta migrasi data lama. | 
| `js/audio.js` | Mesin deteksi siulan FFT, mode suara Baby Mode, serta generator *backsound* & efek suara prosedural. | 
| `js/renderer.js` | Mesin gambar Canvas 2D untuk seluruh bioma (Hutan Pagi/Siang/Malam, Gua, Lembah Salju, dan 3 Arena Boss REALM). | 
| `js/game.js` | Siklus fisika, kamera adaptif, logika rintangan, *AI* boss 2 fase, dan manajemen status permainan. | 
| `js/main.js` | Titik masuk aplikasi, pengikatan DOM/event, navigasi Lobby, Settings (Volume, Full-Screen, Lanskap, Baby Mode). | 

## Riwayat Pengembangan & Patch Notes

### v1.0 – v2.0 (20 November 2026) — Inisiasi & Prototipe Awal

* Merancang konsep permainan navigasi bayangan berbasis suara siulan menggunakan HTML5 Canvas 2D dan Web Audio API (FFT).

* Mengimplementasikan 3 level awal beserta penyesuaian kamera dan kontrol arah untuk perangkat seluler.

* Menerapkan *adaptive noise floor* dan filter harmonik ke-2 (`2f0`) untuk membedakan suara siulan dari kebisingan latar.

* Menyusun materi presentasi proposal proyek (8 slide) untuk mata kuliah Sistem Media Interaktif.

### v2.1 (29 November 2026) — Repositori & Deploy Perdana

* Menyiapkan struktur proyek, dokumentasi awal, serta memublikasikan repositori ke GitHub.

* Melakukan *deployment* perdana ke Vercel agar akses mikrofon melalui HTTPS dapat diuji langsung di desktop maupun ponsel.

### Eksperimen Audio ML (30 November 2026) — Evaluasi Teachable Machine

* Menguji integrasi model klasifikasi audio berbasis *Teachable Machine* untuk deteksi siulan.

* Hasil pengujian menunjukkan suara siulan justru lebih sulit terdeteksi dibandingkan teriakan. Diputuskan membatalkan integrasi ML dan mempertahankan pemrosesan sinyal **Web Audio API FFT murni** dengan filter anti-teriak yang lebih ringan dan responsif.

### v3.0 (30 November – 1 Desember 2026) — Refaktorisasi Modular & Audio Alam

* Memecah skrip tunggal menjadi 6 modul ES (`levels.js`, `storage.js`, `audio.js`, `renderer.js`, `game.js`, `main.js`) agar mudah dipelihara dan dikembangkan.

* Menambahkan level lanjutan di luar 3 level pertama serta memperkenalkan **Mode Adventure** malam hari tanpa ancaman matahari.

* Menambahkan indikator versi pada pojok kanan bawah *homescreen*.

* Membuat *backsound* prosedural bertema alam (angin pepohonan dan kicauan burung untuk siang; jangkrik dan burung hantu untuk malam) serta menghilangkan dengungan latar yang mengganggu.

### v3.1 (2 Desember 2026) — Menu Settings & Penyempurnaan HUD Desktop

* Menambahkan modal **Settings** dengan pengaturan volume terpisah untuk **Master Volume**, **BGM**, dan **SFX**, sekaligus menyatukan tombol ulangi dan kembali ke Lobby.

* Menyesuaikan proporsi teks HUD dan tombol pada layar desktop beresolusi besar agar area permainan lebih lega dan mudah dibaca.

### v3.3 (3 Desember 2026) — Redesain Lobby & Perbaikan Tabrakan UI

* Merombak tampilan Lobby bertema hutan dengan 2 mode aktif serta 2 slot mode terkunci untuk pengembangan selanjutnya.

* Memperbaiki konflik lapisan (`z-index`) yang sebelumnya membuat modal pemilihan level bertabrakan dengan panel Lobby.

### v4.0 (4 Desember 2026) — Pembaruan Besar Homescreen, Lobby & Atmosfer Audio

* Membersihkan tombol yang tidak diperlukan di Lobby serta memperbesar kartu mode dan kartu 6 level di desktop agar lebih proporsional.

* Mengaktifkan *backsound* atmosfer hutan langsung sejak *Homescreen* dan Lobby, sambil menyeimbangkan volume angin dan satwa.

### v4.1 (4 Desember 2026) — Mode Survival Pagi/Siang & Panduan Per-Level

* Mengubah nama mode Mission menjadi **Survival** (6 level) dengan dua zona waktu berbeda: **Pagi** (Level 1–3, kabut fajar, pengurangan energi lebih lambat) dan **Siang** (Level 4–6, matahari terik, pengurangan energi lebih cepat).

* Menambahkan modal **Panduan** otomatis di awal setiap level untuk menjelaskan objektif, target bintang, dan laju pengurangan energi.

### v4.2 (4 Desember 2026) — Mode Adventure Endless & Audio Malam Baru

* Merombak Mode Adventure malam hari menjadi mode eksplorasi **endless** ke kiri dan kanan secara prosedural tanpa objektif paksa.

* Menghapus suara angin malam dan menggantinya dengan jangkrik, burung hantu yang lebih aktif, serta lolongan serigala sesekali.

### v4.3 (4 Desember 2026) — Penyempurnaan UX Pop-up Mode Terkunci

* Memperbarui notifikasi (*toast*) mode terkunci di Lobby agar otomatis menghilang dalam 3 detik dengan animasi *fade-in/fade-out* (`500 ms`) tanpa mengganggu klik pemain.

### Ekspansi Mode CAVE (Pasca v4.3) — 6 Lantai Gua Gelap

* Membuka slot mode ketiga dengan menghadirkan **Mode CAVE**: tantangan 6 lantai gua gelap tanpa skor dan tanpa sinar matahari.

* Menambahkan sistem nyawa bawaan (*carry-over* mulai dari 3 nyawa + tambahan nyawa di dalam gua), mekanik jurang, stalaktit jatuh, kelelawar patroli, arus angin naik (*updraft*), platform bergerak, dan kristal gua.

### v5.0 — Mode VALLEY (Sky Jump) & Perbaikan Skala Desktop

* Membuka slot mode keempat dengan **Mode VALLEY**: permainan panjat vertikal (*Sky Jump*) berlatar pegunungan salju, efek hujan salju, serta lanskap audio angin pegunungan dan denting es.

* Menetapkan lebar jalur bermain adil `540 px` terpusat baik di desktop maupun ponsel, mengecilkan ukuran pijakan salju agar lebih menantang, dan memperbaiki perhitungan skala `resize()` di desktop agar tidak terpotong.

### v5.1 — Penamaan Ulang Mode & Aturan Progresi Pembukaan

* Mengganti nama mode **Survival → DAY** dan **Adventure → NIGHT**.

* Menerapkan aturan pembukaan mode berjenjang: **DAY** terbuka sejak awal → **NIGHT** terbuka setelah menyelesaikan ≥1 level DAY → **CAVE** terbuka setelah menamatkan semua 6 level DAY → **VALLEY** terbuka setelah melewati ≥1 lantai CAVE.

### v5.2 — Detail Progres Lobby & Peningkatan Tantangan VALLEY

* Menambahkan indikator progres di sisi kiri kartu Lobby: total bintang DAY (`★ X/18`), progres lantai CAVE (`X/6`), dan rekor ketinggian VALLEY (`1.234 m`).

* Menaikkan ambang zona ketinggian VALLEY menjadi `250 m`, `600 m`, `1.050 m`, dan `1.600 m`, meningkatkan kecepatan platform bergerak di ketinggian tinggi, serta menambahkan **platform Awan** sekali pijak mulai ketinggian `1.050 m`.

### v5.3 — Full-Screen, PWA & Mode Lanskap Ponsel

* Menambahkan opsi centang **Full-Screen** di Settings beserta `manifest.json` untuk membantu menyembunyikan bilah alamat browser.

* Menambahkan opsi **Mode Lanskap (Ponsel)** khusus perangkat seluler yang terdeteksi, sambil memastikan tombol sentuh kiri (`<`) dan kanan (`>`) tetap tersedia di orientasi potret maupun lanskap.

### v6.0 — Baby Mode & Mode REALM (Pertarungan Boss Matahari)

* **Baby Mode (Kontrol Suara):** Menambahkan opsi *Baby Mode* di Settings agar pemain yang tidak bisa bersiul tetap dapat bermain menggunakan suara bicara biasa. Seluruh progres *Baby Mode* dipisahkan sepenuhnya dari Mode Normal, disertai migrasi otomatis data simpanan versi sebelumnya ke Mode Normal.

* **Mode REALM (Khusus Mode Normal):** Menambahkan mode kelima yang terbuka setelah meraih skor sempurna `18/18` DAY, `6/6` CAVE, dan `1.000 m` VALLEY. Mengusung arena *boss fight* bergaya *Cuphead* dengan 5 nyawa, tembakan *Shadow Echo* otomatis saat bersiul, orb *Parry Super Gema*, serta upaya otomatis *fullscreen* dan lanskap di ponsel.

* **Perombakan Total 3 Boss REALM:** Membedakan secara menyeluruh tampilan karakter, latar arena, jenis platform, dan pola serangan ketiga tingkat kesulitan:

  * **Helios (Easy) — Jembatan Kuil Fajar:** Boss kereta matahari emas bersayap di atas jembatan marmer Yunani dengan 3 pijakan marmer bertingkat, serangan *Chariot Charge* dengan jalur peringatan, roda api memantul, dan hujan meteor parabola di Fase 2.

  * **Apollo (Normal) — Taman Cermin Langit:** Boss pemanah serafim bersayap cahaya di langit senja konstelasi berastrolab emas dengan 2 pijakan prisma bergerak vertikal, panah prisma memantul, gelombang pilar cahaya beruntun, dan kristal cermin melayang di Fase 2.

  * **Luminous (Hard) — Ruang Hampa Gerhana:** Boss inti gerhana geometris dengan 3 cincin bintang berputar berlawanan dan mata pelacak pemain di ruang hampa kosmik berplatform pecahan kristal sempit, bersenjatakan laser sapu berputar, ranjau pelacak meledak, dan spiral supernova di Fase 2.

### v6.1 (12 Desember 2026) — Perbaikan Audio Anti-Self-Trigger & Penyempurnaan Mode REALM

* **Perbaikan Audio Mode DAY (Anti-Self-Trigger):** Mengaktifkan `echoCancellation: true` pada penangkapan mikrofon dan memisahkan frekuensi *backsound* dari rentang deteksi siulan (`580–2.800 Hz`): kicauan burung pagi (dan denting es VALLEY) dipindahkan ke atas `3.350 Hz`, burung siang diubah menjadi suara tekukur rendah di bawah `520 Hz`, serta Baby Mode menyaring puncak frekuensi tinggi agar karakter tidak lagi bergerak sendiri akibat suara speaker.

* **Efek Tambah Nyawa pada Parry Orb (Mode REALM):** Mengambil objektif merah/pink *Parry Super Gema* kini tidak hanya menembakkan *burst damage* besar ke boss, tetapi juga langsung menambah **+1 nyawa** pemain beserta efek suara dan partikel pemulihan.

* **Backsound Unik Tiap Boss REALM:** Memisahkan musik latar prosedural untuk ketiga boss (seluruhnya tersaring di bawah `530 Hz` agar aman dari mikrofon):
  * **Helios (Easy):** Mars kuil fajar heroik dengan akor *brass* hangat dan tabuhan drum ritmis.
  * **Apollo (Normal):** Arpeggio lira langit elegan berirama cepat di atas *pad* senja.
  * **Luminous (Hard):** Atmosfer gerhana mencekam dengan *sub-bass drone*, akor triton disonan, detak jantung berat ganda, dan desisan hampa kosmik.

## Cara Menjalankan Secara Lokal

Karena game menggunakan **ES Modules** dan akses mikrofon **Web Audio API**, jalankan melalui server HTTP lokal (bukan membuka `index.html` langsung via `file://`):

```
# Contoh menggunakan Python 3
python3 -m http.server 8000

```

Lalu buka `http://localhost:8000` di browser modern (Chrome, Edge, Safari, atau Firefox) dan izinkan akses mikrofon saat diminta.