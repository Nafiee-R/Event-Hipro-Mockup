# Transformasi Mockup

**PRD untuk Antigravity · Versi 2.0 · Revisi fungsi website GHdD Experience dan HIPRO**

> **Koreksi untuk Antigravity. PRD v1.0 salah menafsirkan kata “transformasi” sebagai transformasi bisnis dan operasional hotel. Yang diubah adalah fungsi website agar pengunjung bisa menemukan dan memesan event, sementara staf bisa mengelola event dan melihat hasilnya. Dokumen ini menggantikan seluruh PRD v1.0. Gunakan Master Project Brief untuk positioning, tiga pilar pengalaman, perjalanan pelanggan, promosi, serta pemisahan portal publik dan internal. Hentikan pekerjaan dari v1.0 yang berkaitan dengan operasional hotel, pembuatan akun atau role baru, dan migrasi database. Jika perubahan lama sudah terlanjur dibuat, laporkan bagian yang terdampak dan keluarkan dari lingkup implementasi. Hindari penghapusan data, akun, atau tabel sebagai bagian dari koreksi.**

## 1. Hasil yang diminta

Kerjakan revisi pada **mockup yang sedang dipakai**. Pertahankan desain, layout, tema, komponen responsif, route, autentikasi, akun, role, API penyimpanan, database, dan media storage yang sudah digunakan. Ubah isi halaman, tindakan, filter, dan laporan agar semua mengarah pada **event dan experience**.

| Portal | Pengguna | Hasil yang harus bisa dicoba |
|---|---|---|
| **A · GHdD Experience** | Pengunjung, pelanggan, dan calon pemesan grup | Menemukan event, memilih tanggal serta jumlah peserta, memahami harga, lalu menyelesaikan pemesanan melalui mekanisme yang memang tersedia. |
| **B · HIPRO**, gunakan nama dan tampilan portal internal existing | Admin, Director Analytics, Management Analytics | Mengelola katalog dan sesi sesuai izin, melihat performa event dan promosi, lalu menindaklanjuti temuan untuk event berikutnya. |

**Cakupan internal mengikuti event.** Gunakan data hotel yang sudah tersedia sebagai filter properti atau lokasi event. Keluarkan modul occupancy, ADR, RevPAR, GOP, laporan keuangan hotel, payroll, energi, utilisasi aset hotel secara umum, segmentasi properti, dan diagnosis atau roadmap transformasi hotel dari spesifikasi revisi ini. Biaya serta pendapatan masih relevan pada tingkat event, sesi, dan promosi. Contoh pertanyaan internal yang sesuai adalah “Mengapa pendaftaran Festival Keroncong tinggi tetapi kehadirannya rendah?” dan “Sesi mana yang dapat diulang karena peserta hadir dan kontribusinya positif?”

**Definisi demo.** Fitur memakai layanan existing jika sudah tersedia. Jika suatu fitur belum memiliki mekanisme penyimpanan atau integrasi, buat alur mockup dengan fixture yang jelas bertanda **Simulasi**. Gunakan data fiktif dan state lokal demo. Jangan tulis data simulasi ke database existing atau tampilkan hasilnya sebagai transaksi nyata.

## 2. Sistem dan batas perubahan teknis

```mermaid
flowchart TD
    A["Portal A · GHdD Experience"] --> C["Katalog, sesi, dan pemesanan event"]
    B["Portal B · HIPRO"] --> D["Kelola dan analisis event"]
    C --> E["Layanan aplikasi yang sudah ada"]
    D --> E
    E --> F["Database dan penyimpanan media existing"]
```

1. **Petakan yang sudah ada.** Baca route, komponen, pengaturan akses, layanan event, API, model, dan cara unggah foto yang sudah dipakai. Identifikasi fitur yang dapat langsung disambungkan serta fitur yang hanya bisa didemokan. Gunakan konfigurasi environment existing tanpa menampilkan isi rahasia.
2. **Pertahankan identitas dan izin.** Gunakan sesi, akun, role, penugasan hotel dan pemeriksaan akses yang sekarang. Nama **Admin**, **Director Analytics**, dan **Management Analytics** mendeskripsikan fungsi role yang diminta. Jika penamaan teknis berbeda, petakan ke role existing. Bila izin yang dibutuhkan belum tersedia, tampilkan keadaan terbatas atau demonstrasikan di mode simulasi.
3. **Gunakan kontrak data existing.** Pakai query, API, ORM, upload dan operasi simpan yang sudah ada. Gunakan pemetaan data di lapisan aplikasi untuk label, kategori, filter, dan angka agregat. Pertahankan ID serta slug event agar tautan lama tetap berfungsi.
4. **Batasi pekerjaan pada lapisan fungsi.** Pertahankan skema dan penyedia database, URL koneksi, media bucket, autentikasi, akun, credential, serta deployment existing. Pekerjaan ini tidak mencakup migrasi, pembuatan tabel/kolom/role baru, reseed, reset data, atau perpindahan provider. Gunakan data uji terpisah untuk verifikasi fitur baru tanpa mengubah akun atau record pengguna yang ada.

## 3. Portal A · GHdD Experience

Gunakan **DJOGJA LIVING CULTURE** sebagai tema konten dan **BEYOND HOTEL. BEYOND STAY. EXPERIENCE DJOGJA.** sebagai positioning. Tampilkan hotel sebagai tempat dan kurator pengalaman. Pakai bahasa yang mengundang orang datang untuk acara, dengan tanggal, harga dan tindakan jelas. Gunakan desain mockup existing sebagai acuan visual. Pola katalog, fotografi editorial dan detail event dari Potato Head serta komunitas kreatif dari The Hoxton dapat membantu penyusunan konten dalam layout yang sudah tersedia.

**Header publik** memakai wordmark seperti arahan mobile. Hapus “Agenda”, “Ruang Acara”, dan akses login staf dari header, termasuk versi mobile. Pertahankan akses ke agenda melalui CTA beranda, katalog, atau navigasi dalam konten. Gunakan login internal melalui URL yang sudah dikenal staf.

| Halaman atau tampilan | Fungsi yang harus tersedia |
|---|---|
| **Beranda** | Tema utama, event terdekat, pengalaman pilihan, perkenalan tiga pilar, dan CTA “Jelajahi pengalaman”. Tampilkan artikel, foto dan testimoni jika sumbernya tersedia. Pastikan pengunjung di HP segera melihat informasi acara. |
| **Katalog pengalaman** | Foto sampul, judul, kategori atau pilar utama, tanggal/sesi berikutnya, lokasi, harga, status dan CTA “Lihat pengalaman”. Sediakan pencarian serta filter pilar, tanggal, kategori, lokasi dan harga menggunakan data yang ada. |
| **Kalender event 2027** | Pertahankan daftar yang sudah ada dan dukung tampilan bulanan/mingguan sesuai komponen yang tersedia. Daftar menjadi tampilan awal di HP. Tampilkan event mendatang serta arsip sesuai jadwal dan status existing. Filter kalender dan katalog harus konsisten. |
| **Detail pengalaman** | Foto sampul dan galeri, cerita, aktivitas inti, dua unsur pendukung, rundown ringkas, pilihan sesi, lokasi, durasi, harga, kapasitas, fasilitator, inklusi, syarat dan cara hadir. Sediakan CTA sesuai metode pemesanan yang tersedia. |
| **Pemesanan & konfirmasi** | Pilih sesi dan jumlah peserta → lihat harga total dan promo yang berlaku → lanjutkan sesuai metode booking existing. Keadaan penuh, belum dibuka, selesai atau dijadwalkan ulang terlihat jelas. Jika existing memakai link eksternal/WhatsApp, tampilkan tindakan itu dengan label yang tepat. |
| **The 1911 Circle** | Tampilkan manfaat, status program, prioritas booking dan reward jika fitur sudah tersedia. Registrasi, status anggota, dan reward melalui akun yang sudah ada atau melalui simulasi. |
| **Grup & private booking** | Pilihan sekolah, kampus, perusahaan, komunitas dan acara privat. Isi jumlah peserta, perkiraan tanggal, kontak dan kebutuhan. Pakai form/channel existing. Kirim langsung hanya melalui integrasi terkonfigurasi. Inquiry belum berarti tempat terjamin. |
| **Stories & Journal / About & Contact** | Cerita heritage, seniman, wellness, dokumentasi dan informasi akses. Verifikasi narasi sejarah serta izin akses lokasi dengan pihak terkait sebelum publikasi. |

### Satu event sebagai satu pengalaman terpadu

Tiga pilar integrasi berasal dari Master Project Brief. **Satu pengalaman memiliki satu pilar inti, dua unsur pendukung, satu sesi yang dipilih, satu harga per peserta atau paket, dan satu alur pemesanan.** Komposisi 80/10/10 menyatakan penekanan konten. Pertahankan nama kategori existing. Tampilkan pilar sebagai tag bila data yang ada mendukungnya, atau susun sebagai bagian dari deskripsi event pada mockup.

| Contoh pengalaman | Pilar inti | Dua unsur pelengkap |
|---|---|---|
| **Raga Teduh · The Senses of Djogja** | Raga Teduh. Mindful movement atau yoga. | Nada, Rupa & Cerita. Soundscape gamelan. Jejak Kriya. Pengenalan bahan dan tradisi racik jamu dengan sesi cicip. |
| **1911 Cultural Salon · The Sound & Stories of Java** | Nada, Rupa & Cerita. Pagelaran musik atau seni. | Raga Teduh. Mindful listening dan jamu sambutan. Jejak Kriya. Interpretasi teknik, sejarah, atau bahan instrumen. |
| **Jejak Kriya · The Sudirman Heritage Journey** | Jejak Kriya. Perjalanan belajar terpandu. | Nada, Rupa & Cerita. Cerita arsip melalui media visual atau suara. Raga Teduh. Jeda dengan minuman heritage. |

Gunakan harga, tanggal, kapasitas, profil dan venue berlabel **Contoh demo** sampai dikonfirmasi. Tampilkan satu kartu per event. Untuk tampilan detail, gunakan urutan baca mobile foto → nama dan sesi → harga/CTA → cerita dan unsur pengalaman → galeri. Jaga tinggi kartu sesuai isi, ukuran huruf nyaman, dan foto gagal memakai fallback dalam ukuran yang sama.

### Booking dan program retensi

**Perjalanan pelanggan.** Temukan event → pilih pengalaman → cek sesi, harga dan ketersediaan → pesan → dapatkan konfirmasi → hadir → beri feedback atau kembali. Jika pembayaran, tiket QR, check-in atau reminder belum ada, demonstrasikan dengan data fiktif, tandai **Simulasi**, dan gunakan pesan “Pembayaran simulasi berhasil” atau padanannya. Klaim “pembayaran berhasil”, status kursi nyata, QR valid, refund, dan reminder terkirim mengikuti hasil integrasi yang benar-benar terverifikasi. Harga serta kapasitas nyata dibaca ulang pada saat booking melalui mekanisme existing jika tersedia.

| Program dari brief | Penerapan pada website event |
|---|---|
| **The 1911 Circle** | Manfaat prioritas booking, akses pengalaman khusus, benefit F&B dan ulang tahun. Labeli status program. |
| **Himbara Experience Partnership** | Tampilkan Mandiri, BNI, BRI dan BTN sebagai calon mitra dalam demo internal. Diskon, reward, cashback dan program nasabah aktif saat ada persetujuan dan integrasi yang tersedia. |
| **1911 Heritage Passport & Experience Series Pass** | Tampilkan konsep stamp setelah hadir dan paket beberapa sesi. Pada demo, satu kehadiran menghasilkan satu stamp. |
| **Bring Your Circle** | Rujukan, benefit grup, dan kode promo komunitas sesuai mekanisme existing. |
| **Corporate & University Programme** | Tampilkan paket institusi serta alur inquiry yang mengarah ke staf penanggung jawab. |
| **Creator Affiliate & CRM** | Kode kreator, atribusi transaksi dan segmentasi menurut minat atau histori kegiatan saat data tersedia. Penawaran mengikuti preferensi komunikasi pelanggan. |

Ukur keberhasilan promosi dari tambahan pemesanan dan kontribusi margin pada periode atau kelompok pembanding yang jelas. Jika pembanding belum tersedia, tampilkan pemesanan yang memakai promo sebagai hasil teratribusi dan tandai bahwa dampak tambahan belum terukur.

## 4. Portal B · Pengelolaan dan analitik event

Gunakan layout internal, menu dan login existing. Arahkan fungsi menu ke pekerjaan event yang relevan. GHdD berperan sebagai lokasi contoh untuk demo. Hotel lain muncul sesuai master data dan akses existing. Saat properti yang berizin belum memiliki event atau catatan penjualan, tampilkan status kosong yang sesuai.

| Menu atau halaman | Isi dan tindakan |
|---|---|
| **Dashboard Event Analytics** | Ringkasan event terbit, sesi mendatang, booking valid, peserta hadir, omzet tiket, F&B teratribusi, performa promo, dan cakupan data. Filter periode, hotel/lokasi, pilar, event, kanal dan status jika tersedia. Director dapat membandingkan performa event antarlokasi. |
| **Daftar Event & Kalender Internal** | Daftar event berdasarkan status dan jadwal. Buka detail, tambah dan edit sesuai izin existing, terbitkan, reschedule, batalkan, atau hapus dengan mekanisme existing. |
| **Formulir Event** | Nama, kategori atau pilar, deskripsi, tanggal, jam WIB, lokasi, harga, kuota, kontak/PIC dan metode booking sesuai field existing. Input foto sampul dan galeri dari perangkat, pratinjau, ganti, urutkan atau hapus jika didukung. Satu upload hanya mengubah event yang dipilih. |
| **Detail & Pelaksanaan Event** | Informasi acara, rundown, fasilitator, kapasitas, daftar booking, check-in, kesiapan kebutuhan event dan ringkasan penjualan bila tersedia. Akses data peserta mengikuti izin operasional existing. |
| **Performa Event / Sesi** | Bandingkan booking, kehadiran, pendapatan dan biaya terhadap target event. Tampilkan funnel jika setiap tahap terukur. Cari kendala per sesi, lokasi, kanal atau jenis program. |
| **Promosi & Kemitraan Event** | Lihat kode promo dan kanal, status program, pemakaian, transaksi teratribusi, serta pemesanan dan margin tambahan jika ada pembanding. |
| **Evaluasi & Tindak Lanjut Event** | Ringkas temuan dan bukti event. Hasil review berupa keputusan ulangi, sesuaikan, atau hentikan konsep event. Gunakan field catatan yang ada, atau mode simulasi. Contoh tindakan adalah pindah jam sesi atau ubah penawaran paket. |
| **Laporan Event** | Filter dan ekspor hasil yang terlihat jika export existing tersedia. Cantumkan periode, hotel, cakupan, satuan dan status aktual/simulasi. Data lintas hotel mengikuti izin existing. |

### Fungsi sesuai role akun yang sudah ada

| Role existing | Cakupan utama | Fungsi |
|---|---|---|
| **Admin** | Sesuai izin yang telah diberikan | Kelola event melalui alur tambah, edit, unggah foto, terbitkan, reschedule dan hapus. Dukungan konfigurasi event mengikuti fitur existing. |
| **Director Analytics** | Seluruh hotel yang tercakup pada akun portfolio | Baca dan bandingkan event lintas hotel, lihat performa per event dan promo, tinjau hasil, serta buka ekspor sesuai izin existing. Fokus perbandingan pada event, penjualan aktivitas dan peserta. |
| **Management Analytics** | Hotel yang sudah ditugaskan | Baca performa event, filter sesi, lihat laporan, catat hasil evaluasi, dan ubah event jika akun memang punya izin pengelolaan. |

Terapkan pemeriksaan akses di backend menggunakan otorisasi existing, termasuk pada route langsung dan ekspor. Filter hotel di UI mengikuti lingkup akun. Gunakan data agregat pada dashboard lintas properti. Daftar nama/kontak peserta tersedia hanya pada tampilan event yang memang memerlukan akses operasional tersebut.

## 5. Data, kalkulasi dan perilaku utama

Pemetaan berikut bersifat konseptual. Catat kolom dan endpoint aktual setelah membaca kode. Nama-nama di bawah tidak memerintahkan pembentukan tabel.

| Kebutuhan UI | Sumber existing yang perlu dicari | Jika belum tersedia |
|---|---|---|
| Katalog, kalender, pilar | Event/acara, jadwal, status, kategori, deskripsi, publikasi | Gunakan kategori/deskripsi existing untuk menampilkan konsep pilar. Data tambahan demo ditandai. |
| Sampul dan galeri | Relasi atau kolom media event serta upload existing | Pakai fallback visual. Simulasikan pemilihan file bila backend galeri belum tersedia. |
| Hotel atau lokasi event | Master hotel, assignment, venue atau lokasi event existing | Jika relasi hotel belum ada, gunakan lokasi yang tersimpan. Tampilan perbandingan hotel memakai fixture berlabel simulasi jika diperlukan. |
| Booking, uang dan tiket | Booking, kapasitas, transaksi, kuota, status atau URL booking yang sudah terpasang | Gunakan CTA existing. Jalur checkout, QR dan check-in tambahan berjalan di mode simulasi. |
| Data pembelian F&B dan promo | Data transaksi yang terhubung dengan kegiatan, kode, kanal, biaya dan periode | Tampilkan “Data belum tersedia”. Untuk demo, hitung dengan fixture terpisah. |
| Role dan scope properti | Sesi login, peran, penugasan serta middleware existing | Ikuti akses yang benar-benar sudah diberikan. Tampilkan akses terbatas jika akun belum mempunyai penugasan. |

- **Jadwal ulang.** Gunakan mekanisme existing. Pertahankan ID dan slug. Tampilkan jadwal baru di kalender, daftar dan detail setelah berhasil disimpan. Tampilkan jadwal lama hanya bila histori sudah tersimpan. Booking dan notifikasi mengikuti kemampuan integrasi yang tersedia.
- **Publikasi dan hapus.** Halaman publik membaca event yang memang boleh tampil. Dialog hapus menyebut nama event dan konsekuensi, lalu menggunakan perilaku hapus aplikasi existing. Pengujian hapus memakai event uji.
- **Foto.** Gunakan URL media existing pada kartu dan detail. Jika gagal, render placeholder dengan proporsi yang stabil. Lampiran screenshot dipakai sebagai acuan desain.
- **Waktu.** Tampilkan tanggal dan jam WIB. Agenda 2027 mengelompokkan event berdasarkan tanggal mulai di WIB. Event yang melewati tengah malam mencantumkan tanggal akhir.
- **Status data.** Bedakan event aktual, data belum tersedia dan simulasi. Nilai kosong tampil sebagai “Belum tersedia”. Gunakan angka nol hanya ketika data memang mencatat nol.

| Indikator | Definisi untuk laporan event |
|---|---|
| Booking valid | Jumlah transaksi booking berstatus terkonfirmasi pada periode terpilih. Peserta terdaftar dihitung terpisah dari transaksi. |
| Kehadiran | Peserta dengan check-in sah. Tingkat kehadiran = peserta hadir ÷ peserta terkonfirmasi yang memenuhi syarat. |
| Keterisian event | Peserta terkonfirmasi ÷ kapasitas jual untuk sesi terkait. Angka tanpa kapasitas tidak dihitung. |
| Omzet tiket neto | Pendapatan tiket sesuai catatan pembayaran, setelah diskon dan refund yang relevan. Tampilkan dasar hitung dan periode. |
| F&B attachment | Peserta hadir dengan transaksi F&B yang dapat ditautkan ÷ peserta hadir yang terukur. Tampilkan cakupan penautan data. |
| Kontribusi event | Omzet tiket neto + pendapatan F&B/pendapatan event yang teratribusi − biaya variabel langsung. Periksa agar pemasukan yang dibundel tidak dihitung dua kali. |
| Uplift promo | Selisih pemesanan atau kontribusi dibanding baseline yang layak. Jika belum ada pembanding, tampilkan pemesanan teratribusi. |

Gunakan angka bisnis hotel dalam Master Project Brief sebagai konteks diskusi bila diperlukan. Dashboard event membaca data kegiatan. Ilustrasi brief berupa 150 pengunjung × 60% membeli F&B × Rp150.000 × 8 event per bulan × 12 bulan menghasilkan **Rp1,296 miliar omzet F&B per tahun** pada asumsi tersebut. Tampilkan hanya sebagai skenario event yang terpisah dari penjualan aktual, jika perlu mendemokan fitur evaluasi.

## 6. Urutan pengerjaan

| Tahap | Hasil |
|---|---|
| **1 · Pemetaan mockup** | Daftar halaman dan komponen yang dipakai, fungsi existing yang disambungkan, bagian lama yang berada di luar lingkup, dan jalur yang menggunakan simulasi. |
| **2 · Portal pengunjung** | Beranda dengan positioning baru, tiga produk demo, katalog/kalender, detail, foto, CTA, booking dan konfirmasi sesuai kemampuan existing. |
| **3 · Portal internal** | Daftar dan pengelolaan event, filter sesuai akses akun, analitik dan evaluasi event, serta tampilan status kosong. |
| **4 · Verifikasi** | Satu alur demo pengunjung menemukan dan memesan event. Satu alur staf mengubah jadwal dan meninjau performa. Cek regresi akun, tautan dan data yang telah tersedia. |

## 7. Kriteria penerimaan

| ID | Pengujian | Hasil yang diharapkan |
|---|---|---|
| U01 | Buka beranda pada lebar 360, 390, 430 dan 1440 px. | Desain existing dapat dikenali, wordmark terbaca, header bebas Agenda/Ruang Acara/login staf, dan CTA event berfungsi. |
| U02 | Filter katalog, lalu buka sebuah pengalaman. | Hasil cocok dengan filter. Detail menunjukkan satu pilar inti, dua pelengkap dan satu alur booking. |
| U03 | Pilih sesi dan jumlah peserta. Jalankan alur melalui layanan existing atau mode demo. | Harga total dan status jelas. Konfirmasi simulasi ditandai. |
| U04 | Tambah atau edit sampul event dari perangkat dan buka detail. | Media terkait hanya dengan event terpilih. Kartu dan detail memakai sampul yang sama. Uji fallback saat foto gagal. |
| U05 | Jadwalkan ulang event uji dari satu bulan ke bulan lain. | Agenda, kartu, dan detail memakai tanggal baru. URL detail tetap bisa dibuka. |
| U06 | Buka tampilan sebagai Director Analytics dan Management Analytics. | Director melihat cakupan seluruh hotel sesuai akses existing. Management terbatas pada hotel yang ditugaskan, termasuk pada URL langsung dan ekspor jika tersedia. |
| U07 | Buka dashboard properti yang belum memiliki data event. | Muncul kondisi kosong yang jelas. Angka simulasi punya label dan sumber terpisah. |
| U08 | Tinjau performa event dan promosi. | Indikator terkait kegiatan. Data F&B, kontribusi atau uplift baru tampil jika inputnya tersedia dan definisinya terpenuhi. |
| U09 | Bandingkan sebelum dan sesudah pada akun uji existing, data acara lama, dan penyimpanan. | Login dan hak akun berjalan sesuai konfigurasi sebelumnya. Route lama, ID, foto dan agenda tersedia. Diff tidak memuat migrasi, seed, penggantian credential, atau perubahan provider. |
| U10 | Buka ketiga contoh pengalaman dan lakukan review event demo. | Pengunjung memahami cara hadir. Staf dapat membaca hasil dan menentukan tindakan berikutnya untuk event. |

## 8. Prompt singkat untuk Antigravity

> Koreksi instruksi lama. “Transformasi Mockup” adalah revisi fungsi **website event**, sehingga PRD v1.0 tentang transformasi operasional hotel batal sebagai acuan. Baca PRD v2.0 ini sebagai spesifikasi utama dan gunakan Master Project Brief untuk konten, tiga pilar experience, perjalanan pemesanan, program retensi, serta dua portal.
>
> Kerjakan pada kode mockup yang sudah ada. Gunakan desain, route, login, akun, role, penugasan, database dan penyimpanan foto existing. Sesuaikan fungsi portal publik menjadi katalog, kalender, detail, booking dan program experience. Sesuaikan fungsi portal internal menjadi pengelolaan dan analitik event. Admin mengelola event sesuai izin existing. Director Analytics melihat performa event seluruh hotel. Management Analytics melihat event hotel yang ditugaskan. Header publik hanya menampilkan identitas hotel.
>
> Pertahankan skema database dan provider. Jika suatu fitur belum didukung sistem existing, gunakan mode simulasi yang terpisah dan beri label. Selesaikan uji U01–U10, lalu laporkan perubahan fungsi, halaman yang dapat didemokan dan fitur yang masih simulasi.
