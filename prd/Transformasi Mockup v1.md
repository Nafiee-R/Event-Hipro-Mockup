# Transformasi Mockup

**Product Requirements Document · GHdD Experience & HIPRO Transformation Hub**  
**Versi 1.0 · 4 Desember 2026 · Acuan revisi untuk Antigravity dan tim ALP**

## 1. Tujuan dan batas perubahan

Lanjutkan mockup yang sudah dibuat sebagai dua produk dengan fungsi berbeda. **GHdD Experience** mengubah agenda acara menjadi katalog pengalaman yang dapat dipesan. **HIPRO Transformation Hub** membantu pengambil keputusan mendiagnosis properti, menyetujui rencana transformasi, memantau hasil, dan menilai apakah suatu praktik layak diterapkan di properti lain. GHdD adalah pilot. Desain solusi untuk 10 properti lainnya mengikuti diagnosis masing-masing.

**Keputusan desain.** Gunakan desain mockup yang sekarang sebagai baseline implementasi. Pakai kembali layout, tipografi, CSS tokens, warna, foto, komponen, navigasi per portal, dan pola responsif yang sudah ada. Sesuaikan hierarki konten, label, formulir, navigasi, dan visibilitas tombol menurut kebutuhan dan role. Bangun halaman baru dengan komponen yang sama. Jika tema yang sudah terpasang adalah Dusk, gunakan tema tersebut. Arahan warna dan benchmark dalam *Master Project Brief* menjadi referensi isi dan pola interaksi, dengan arahan terbaru pengguna tentang mempertahankan desain sebagai acuan visual utama. Header publik tetap menggunakan wordmark tanpa menu “Agenda”, “Ruang Acara”, atau tautan login admin. CTA dalam halaman memberi akses ke pengalaman dan kalender.

**Bukti yang tersedia.** Acuan produk adalah *Master Project Brief*, PRD Agenda 2027 v1.1, umpan balik tampilan seluler, dan dokumen *Profile HIPro_merged.pdf*. PRD awal mendokumentasikan agenda, slug acara, unggah sampul dan galeri, admin, reschedule, dan soft delete. SQLite di PRD awal adalah usulan pengembangan lokal. Supabase PostgreSQL dan Storage adalah opsi deployment yang dibahas sebelumnya. Repository, skema live, pengaturan Vercel, daftar tabel, serta integrasi pembayaran dan CRM belum dapat diverifikasi dari bahan yang tersedia.

**Hasil yang harus dapat didemokan.** Satu pelanggan menyelesaikan pemesanan simulasi untuk satu pengalaman terpadu dan mendapat e-ticket. Satu Management Analytics membuat diagnosis dan rencana GHdD. Director Analytics meninjau dan menyetujuinya serta melihat perbandingan yang memperlihatkan cakupan data portfolio. Admin mengelola akun dan penugasan. Hasil pilot dapat dicatat sebagai kandidat praktik replikasi dengan syarat penerapan dan bukti hasil.

## 2. Arsitektur sistem

| Lapisan | Portal A · GHdD Experience | Portal B · HIPRO Transformation Hub |
|---|---|---|
| Antarmuka | Halaman publik dan area pelanggan untuk pesanan serta membership. Dirancang terutama untuk HP. | Login dan navigasi internal tersendiri. Dashboard, tabel, halaman properti dan persetujuan terutama untuk desktop. |
| Logika | Katalog → sesi → kapasitas → harga → pemesanan → pembayaran → tiket → kehadiran. | Data sumber → validasi → diagnosis → pilihan intervensi → rencana → review → hasil → replikasi. |
| Identitas | Pengunjung anonim dapat membaca acara terbit. Akun pelanggan opsional untuk pesanan dan 1911 Circle. Staf dapat mempertahankan akses melalui URL admin lama bila sudah ada. | Tiga role staf. Staf harus punya akun aktif dan izin yang diperiksa server pada halaman, API, ekspor, dan dokumen. |
| Data | Produk, sesi, reservasi, transaksi, tiket, kehadiran, media, preferensi, loyalty. | Profil properti, bukti, KPI, diagnosis, penilaian segmen, intervensi, rencana, persetujuan, hasil, audit. |
| Jembatan | Publikasikan agregat per hotel, periode, sesi, dan ruang. | Konsumsi jumlah pemesanan, kehadiran, pendapatan, dan sumber biaya yang ditautkan. Akses data pelanggan mengikuti peran operasional Portal A. |

Pertahankan topologi proyek yang ditemukan, termasuk domain, routing, ORM, autentikasi, dan database yang sudah berjalan. Pilihan dasar bila keduanya berada dalam satu proyek Next.js adalah route group dan layout terpisah, misalnya area publik dan area `/hipro`. Satu database boleh digunakan jika pembacaan dan penulisan Portal A dan B dibatasi melalui modul server dan hak akses data. Jika penyimpanan sudah terpisah, kirim agregat yang diizinkan melalui pekerjaan sinkronisasi yang dapat dijalankan ulang, memakai kunci sumber unik. Data GM, temuan, spreadsheet, GOP, dan catatan reviewer dipertahankan dalam area akses internal.

**Pemetaan sebelum coding.** Temukan repo/branch aktif, package manager, route dan layout, modul sesi, daftar model/tabel serta migrasi yang telah diterapkan, konfigurasi penyimpanan foto, dan deployment Preview/Production. Catat nama environment variables saja. Buat tabel aktual dengan kolom *objek awal → fitur yang memakai → perluasan → migrasi → cara verifikasi*. Verifikasi koneksi dan skema secara baca-saja sebelum menetapkan nama tabel atau mengaktifkan migrasi. Jika aplikasi masih membaca file SQLite yang dapat ditulis saat lokal, pindahkan data dinamis ke penyedia persisten ketika deploy ke Vercel. Jika Postgres/cloud dan penyimpanan media sudah berfungsi, gunakan konfigurasi yang ada.

**Batas integrasi demo.** Tampilkan status “Simulasi” pada pembayaran, QR/e-ticket, rencana promo, dan reminder yang belum tersambung. Gunakan adapter pembayaran demo, dan sediakan jalur ke gateway tanpa mengubah skema pesanan. CRM, email, WhatsApp otomatis, bank, PMS, dan akuntansi memerlukan konfigurasi serta pengujian terpisah. Contoh WhatsApp memakai nomor resmi setelah diverifikasi. Seluruh demo bisa dijalankan dari repo yang ada tanpa Docker jika setup sebelumnya mendukungnya.

## 3. Peran dan izin

Role internal berikut dipakai di UI dan pengujian. Nama key teknis dapat mengikuti sistem existing dengan pemetaan eksplisit. **Management Analytics** diikat ke satu properti aktif per akun pada prototipe. Ekspansi ke beberapa properti memerlukan penugasan eksplisit dan izin per hotel. Pengunjung atau pelanggan adalah identitas Portal A, di luar tiga role staf.

| Aksi | Admin | Director Analytics | Management Analytics |
|---|---|---|---|
| Landing setelah login | Pengguna dan konfigurasi atau area admin yang sudah ada | Dashboard semua hotel | Workspace properti yang ditugaskan |
| Daftar dan konfigurasi hotel | Buat, aktifkan, arsipkan profil struktural, atur penugasan | Baca seluruh profil dan bandingkan | Lihat profil sendiri dan usulkan perubahan profil |
| User, role, sesi dan audit | Kelola akun, role, status dan akses hotel. Baca audit sesuai fungsi admin | Lihat riwayat tindakan review dan keputusan | Lihat riwayat pada data dan tugas propertinya |
| Template diagnostik, rumus, ambang dan library | Konfigurasi serta versi; publikasi template setelah persetujuan Director | Tinjau dan setujui konfigurasi metodologi | Baca versi aktif dan pakai untuk properti sendiri |
| Data finansial, bukti dan performa | Akses administrasi sistem. Izin baca konten bisnis sensitif harus diberikan terpisah dan diaudit | Lihat/ekspor semua properti sesuai izin. Validasi atau kembalikan data | Input, unggah, revisi dan ajukan data properti sendiri. Ekspor lingkup properti sendiri |
| Diagnosis dan segmentasi | Kelola template dan referensi | Review, validasi diagnosis, tetapkan segmen dengan alasan | Isi, ajukan, tanggapi review, usulkan segmen dari data sendiri |
| Transformasi, business case, KPI, action plan | Konfigurasi struktur | Setujui atau kembalikan rencana. Review capaian dan evaluasi | Buat rencana, usulkan target, tetapkan PIC, update realisasi dan unggah bukti untuk hotel sendiri |
| Intervensi dan publikasi praktik | Kelola master dan hak akses library | Setujui rekomendasi, tetapkan syarat dan publikasi kasus | Ajukan intervensi dan kasus. Baca kasus yang sudah dibagikan untuk lingkupnya |
| Konten dan operasi GHdD Experience | Kelola langsung atau beri izin operasional seperti `experience.manage` | Baca indikator agregat seluruh portfolio | Operasikan acara GHdD jika ditugaskan di GHdD dan memiliki izin `experience.manage` |

**Penegakan izin.** Terapkan aturan *default deny* dan validasi properti pada setiap record, query, join, upload, URL unduhan, export, dan perintah mutasi. Untuk akun tanpa penugasan aktif, halaman internal menampilkan status “Belum ada penugasan properti”. Izin teknis Admin berbeda dari persetujuan arah bisnis Director. Pisahkan akses pelanggan dan staf, termasuk tujuan login dan konfigurasi sesi. Pemetaan role lama dilakukan eksplisit, dengan akun belum terpetakan tetap menunggu penugasan. Gunakan perlindungan yang sudah ada untuk sesi dan operasi mutasi. Jika menggunakan Supabase Data API, terapkan RLS sesuai peran dan penugasan. Rahasia server disimpan pada konfigurasi deployment.

## 4. Portal A · Sitemap dan spesifikasi

| Halaman / rute usulan | Informasi dan tindakan utama | Perilaku yang harus diuji |
|---|---|---|
| Beranda `/` | “DJOGJA LIVING CULTURE”, “BEYOND HOTEL. BEYOND STAY. EXPERIENCE DJOGJA.”, pengalaman unggulan, acara terdekat, tiga pilar, cerita dan testimoni yang tersedia. CTA “Jelajahi pengalaman”. | Sorotan menuju detail yang sudah terbit. Header ringkas di HP. Testimoni hanya dari sumber berizin atau diberi label contoh. |
| Katalog `/pengalaman` | Cari dan filter pilar inti, tanggal, lokasi, kategori dan harga. Kartu menampilkan foto, judul, tanggal terdekat, harga dan CTA. | Filter dapat digabung. Sesi penuh menampilkan status. Hasil kosong memberi tindakan reset. |
| Kalender `/agenda` atau posisi yang sudah tersedia | Bulanan, mingguan, daftar. Upcoming dan arsip, kapasitas, status pemesanan. | Tampilan daftar menjadi pilihan awal di HP. Perubahan jadwal terlihat pada seluruh tampilan. |
| Detail `/acara/[slug]` atau route existing | Sampul, galeri, cerita, inti dan dua pelengkap, lokasi, durasi, sesi, slot, harga, fasilitator, inklusi, syarat, CTA “Pesan pengalaman”. | Satu produk dan satu CTA. Event lama tetap dapat dibuka melalui slug asli. Narasi sejarah dan akses venue yang belum diverifikasi diberi status internal sebelum tampil. |
| `/booking/[session]`, konfirmasi, dan pesanan saya | Pilih jumlah peserta, promo, rincian biaya, konfirmasi, pembayaran, QR/e-ticket, status reminder dan kelola pesanan. | Periksa kapasitas dan harga dari server. Tiket hanya dibuat setelah pembayaran terverifikasi atau simulasi berhasil. Pesanan hanya terbaca oleh pemilik atau staf yang diberi izin. |
| `/1911-circle` | Manfaat, registrasi/member sign-in, status, keanggotaan, saldo manfaat, riwayat dan stamp passport. | Bedakan manfaat aktif, kedaluwarsa, dan usulan. Stamp hanya dari kehadiran sah. |
| `/group-booking` | Inquiry untuk kampus, sekolah, perusahaan, komunitas atau acara privat. Field jenis grup, jumlah, tanggal, kontak, kebutuhan, persetujuan. CTA WhatsApp jika nomor resmi tersedia. | Tampilkan nomor referensi inquiry. Inquiry belum mengunci jadwal atau kapasitas. |
| `/stories`, `/stories/[slug]` | Cerita heritage, profil seniman, artikel wellness, dokumentasi. | Tampilkan artikel terbit serta atribusi media. |
| `/about` | Tentang GHdD, konteks Djogja Living Culture, lokasi, akses, FAQ dan kontak. | Informasi sejarah dan akses yang dipublikasikan diperiksa PIC. |
| Area staf Portal A, URL existing | Kelola katalog dan sesi, foto per event, draft/publish, jadwal ulang, hapus, kapasitas, peserta, check-in, F&B, PIC, dan checklist venue. | Tindakan mengubah data publik sesuai izin. Upload sampul dan galeri tersedia pada formulir tambah/edit. Publik melihat jadwal terbaru tanpa perubahan slug. |

### Spesifikasi pengalaman

Kuota tersedia per sesi. SKU produk membedakan pengalaman dari tanggal pelaksanaan. Satu produk memiliki satu pilar inti dan dua elemen pelengkap yang berbeda pilar. Pedoman 80/10/10 menyatakan fokus pengalaman, dengan durasi dicatat sesuai rundown. Setiap sesi mempunyai satu harga daftar, satu jalur pemesanan dan satu produk utama. Harga dan kuota yang dibaca dari cache publik diperiksa ulang saat booking. Sertakan venue, kesiapan, partner/fasilitator, PIC, biaya langsung, durasi, syarat dan metode booking.

| SKU dan contoh demo | Inti | Dua elemen pendukung | Uji komersial |
|---|---|---|---|
| GHDD-WEL-01 · The Senses of Djogja | Raga Teduh · mindful movement | Nada, Rupa & Cerita · gamelan sebagai soundscape. Jejak Kriya · penjelasan bahan dan tradisi racik jamu dengan sesi cicip. | Tiket, pembelian tambahan F&B, minat ikut seri wellness |
| GHDD-ART-01 · 1911 Cultural Salon | Nada, Rupa & Cerita · pagelaran intim | Raga Teduh · mindful listening dan jamu sambutan. Jejak Kriya · interpretasi bahan, teknik, atau sejarah instrumen. | Tiket, pemesanan meja, F&B, potensi sponsor |
| GHDD-HER-01 · The Sudirman Heritage Journey | Jejak Kriya · perjalanan belajar terpandu | Nada, Rupa & Cerita · interpretasi arsip lewat narasi visual atau suara. Raga Teduh · jeda dengan jamu atau minuman heritage. | Paket sekolah/kampus, F&B, repeat institusi |

Sesi uji menggunakan tanggal, fee, dan kapasitas berlabel **Demo**. Riwayat data acara yang dibuat pengguna tetap terbaca. Event lama dapat direlasikan ke produk satu per satu. Publikasi produk baru mensyaratkan SKU, produk, tiga pilar berbeda, foto sampul dan alt text, rundown, kapasitas, harga, dan syarat. Simpan jam dalam UTC, tampilkan WIB, serta jaga aturan agenda tahunan pada sesi yang melewati tengah malam. Sesudah pemesanan, staf mengonfirmasi venue, F&B, fasilitator, kapasitas dan PIC. Catat kehadiran, tambahan belanja, pendapatan, biaya dan feedback.

### Pemesanan, promosi, dan retensi

1. **Discover → Explore → Select.** Cari pengalaman, buka detail, pilih sesi dan jumlah peserta. Tampilkan harga total dan batas pemesanan.
2. **Book → Pay.** Validasi promo dan harga serta tahan slot secara atomik. Simpan harga per peserta, diskon, masa hold dan total. Hold yang kedaluwarsa melepaskan kapasitas. Pembayaran produksi mengandalkan verifikasi server dan idempotensi agar tiket tidak terbit dua kali. Pembayaran sah yang datang setelah hold berakhir dan tidak memiliki kapasitas memicu rekonsiliasi/refund, tanpa oversell.
3. **Receive e-ticket → Attend.** Kode acak per tiket, bebas data pribadi di payload QR. Check-in mencatat pemakaian tiket satu kali. Reschedule mempertahankan pesanan, memperlihatkan jadwal baru dan membuat daftar pelanggan yang perlu diberi tahu. Pembatalan menyimpan status dan ketentuan refund.
4. **Follow-up → Return.** Catat feedback, pembelian tambahan dan stamp berdasarkan kehadiran. Komunikasi pemasaran mengikuti preferensi dan consent pelanggan.

| Program | Perilaku dan evaluasi |
|---|---|
| The 1911 Circle | Keanggotaan, akses prioritas, pengalaman eksklusif, manfaat F&B dan ulang tahun dengan aturan klaim. |
| Himbara Experience Partnership | Mandiri, BNI, BRI, BTN adalah kandidat. Simpan paket kartu, cashback, reward, event premium atau korporat sebagai usulan. Aktivasi hanya setelah perjanjian dan ketentuan terverifikasi. |
| Heritage Passport & Experience Series Pass | Ledger stamp atau saldo sesi. Syarat hadiah dan kedaluwarsa tampil sebelum pemakaian. Satu tiket yang sudah digunakan memberi satu stamp sesuai aturan. |
| Bring Your Circle & Corporate/University | Referral untuk pelanggan yang memenuhi syarat, inquiry grup dan penawaran institusi. Perjanjian berulang dicatat dengan PIC dan periode. |
| Creator Affiliate | Kode unik dan jendela atribusi. Ukur transaksi bayar dan pendapatan bersih refund. Libatkan kreator lifestyle, wellness, travel dan budaya sesuai positioning. |
| Personalized CRM | Segmentasi minat, pembelian, riwayat kunjungan dan engagement. Perbarui segmen setelah kegiatan dan gunakan preferensi komunikasi. |

Evaluasi promo dengan **pemesanan tambahan** terhadap kelompok pembanding atau baseline periode sebanding, kemudian ukur **kontribusi margin tambahan** setelah diskon yang ditanggung hotel, biaya pelaksanaan, komisi, refund, dan biaya kampanye. Metode atribusi, jendela waktu, dan asumsi pembanding ikut ditampilkan. Redemption dipakai sebagai indikator proses.

## 5. Portal B · Sitemap dan spesifikasi per modul

Gunakan layout internal yang sudah ada. Sidebar dapat dikelompokkan berdasarkan *Portfolio*, *Diagnosa*, *Transformasi* dan *Administrasi*. Route berikut adalah pemetaan konseptual. Pertahankan route yang sudah dipakai atau sediakan redirect jika memindahkannya.

| Modul / rute usulan | Tampilan, tindakan dan keluaran |
|---|---|
| Login `/hipro/login` | Login staf terpisah dari akun pelanggan. Redirect berdasarkan role. Tampilkan status penugasan atau akses ditolak. |
| Portfolio Dashboard `/hipro` | Director melihat hotel aktif, cakupan pelaporan, pendapatan, GOP, EBITDA bila tersedia, occupancy, ADR, RevPAR, aktual/budget, tren, segmen, kemajuan, dan risiko. Filter periode dan properti, bandingkan hotel, tampilkan tabel di samping grafik, serta ekspor sesuai izin. |
| Hotel Directory `/hipro/hotel` | Daftar 11 properti acuan, pencarian, segmen, cakupan data dan status diagnosis. Admin dapat tambah/ubah informasi master. Management hanya melihat properti ditugaskan. |
| Profil hotel `/hipro/hotel/[id]` | Lokasi, kategori, positioning, inventori, fasilitas, segmen pelanggan, pasar, performa historis, finansial, strategi, GM/PIC, status diagnosis dan transformasi. GHdD diberi label pilot. |
| Diagnosis `…/diagnosis` | Enam dimensi dengan pertanyaan berversi, aktual, benchmark, data wajib, bukti, gap, temuan, hipotesis, komentar dan status. Management ajukan, Director validasi atau kembalikan dengan alasan. |
| Evidence & Data Register `…/bukti` | Cari, unggah, lihat versi, lampirkan ke diagnosis/KPI. Field hotel, periode, kategori, nilai/file, satuan, sumber, waktu pembaruan, PIC, status validasi dan catatan. Perubahan menyimpan versi baru serta status review sendiri. |
| Hotel Segmentation `/hipro/segmentasi` | Matriks performa vs potensi. Tampilkan sumber, skor, versi bobot, ambang, coverage, alasan klasifikasi, dan persetujuan. Properti tanpa kecukupan data tampil sebagai “Belum diklasifikasikan”. |
| Intervention Library `/hipro/intervensi` | Cari menurut masalah, kategori, aset, properti, kebutuhan data dan risiko. Detail memuat syarat kecocokan, tindakan, investasi, operasi, manfaat, contoh, KPI dan prasyarat replikasi. Simpan rekomendasi dengan alasan yang dapat ditelusuri. |
| Transformation Workspace `…/transformasi` | Background, baseline, pasar, temuan dan akar masalah tervalidasi, positioning, intervensi, business case, proyeksi, roadmap, PIC, milestone, risiko, KPI, hasil, riwayat keputusan dan komentar. |
| Asset Productivity `…/aset` | Ballroom, courtyard, pool, F&B, serta ruang yang dapat dikonfigurasi. Filter hari/jam dan aktivitas. Lihat jam operasi, booked hours, utilisasi, kegiatan, trafik, penjualan, biaya, margin, F&B attachment, repeat dan slot kosong. |
| Financial & Business Case `…/business-case` | Baseline, asumsi beserta sumber, skenario upside/base/downside, CapEx, margin, payback, ROI, serta aktual/proyeksi. Simpan versi skenario saat review. |
| KPI Scorecard `…/kpi` | Level portfolio, hotel, atau inisiatif/departemen. Definisi/formula, satuan, arah target, baseline, target, aktual, frekuensi, pemilik, sumber, tanggal update, tren dan status. Review bulanan, kuartalan dan tahunan. |
| Action Plan `…/aksi` | Daftar, kalender, dan Gantt sederhana. Tugas, PIC, prioritas, progres, tanggal, milestone, dependensi, risiko, bukti dan komentar. Perubahan progres tercatat. |
| Knowledge & Replication `/hipro/replikasi` | Cari berdasarkan masalah, aset, intervensi, segmen dan hasil. Kartu kasus memuat konteks, bukti, pelaksanaan, SDM/investasi, hasil aktual, pelajaran, syarat replikasi, praktik baku dan penyesuaian yang diperlukan. |
| User Management `/hipro/pengguna` | Admin membuat akun, memberi role/penugasan hotel dan izin, menonaktifkan akun, mengatur cakupan akses dokumen, dan membaca audit yang diizinkan. |

**Daftar profil acuan.** *Profile HIPro_merged.pdf* memuat GHdD, Merusaka Nusa Dua, Truntum Kuta, Truntum Padang, Grand Inna Medan, Grand Inna Samudra Beach, Grand Inna Tunjungan, KHAS Parapat, Inna Sindhu Beach, Inna Tretes Hotel & Resort, dan Inna Bali Heritage Hotel. Cocokkan nama, status pengelolaan, alias, dan ID dengan master hotel yang sudah dipakai. Gunakan profil sebagai sumber referensi identitas, bukan sebagai bukti performa terkini.

### Alur keputusan internal

- **Diagnosis.** Enam dimensi awal meliputi Financial Performance, Market & Customer, Commercial Performance, Asset Productivity, Operational Efficiency, Organization & Capability. Mulai dari **Not Started** lalu **In Progress**. Record wajib yang belum ada diberi **Data Missing** dengan daftar kebutuhan. Pengajuan menjadi **Pending Review** dan Director dapat menetapkan **Validated** atau mengembalikan ke **In Progress**. Fakta terverifikasi, asumsi manajemen, hipotesis, dan informasi yang belum tersedia mempunyai label berbeda. Klaim akar masalah memerlukan bukti yang ditautkan dan keputusan reviewer.
- **Segmentasi.** Normalisasi indikator kedua sumbu, simpan bobot per versi, arah skor, indikator wajib, cakupan, dan ambang. Syarat awal adalah seluruh indikator wajib lengkap serta memenuhi ambang cakupan yang ditetapkan Director. Empat kuadran ialah *Turnaround & Grow*, *Accelerate & Scale*, *Stabilize & Review*, dan *Defend & Optimize*. Director memberi keputusan akhir beserta alasan; setiap revisi menyimpan versi historis.
- **Rekomendasi.** Hubungkan masalah tervalidasi, kecocokan aset, kebutuhan data, kemampuan dan risiko ke kandidat intervensi. Kelompok awal mencakup pertumbuhan pendapatan, repositioning, inovasi pengalaman, distribusi, monetisasi dan utilisasi aset, F&B, efisiensi operasi/biaya/energi, kualitas layanan, kapabilitas serta kemitraan. Director memilih, menolak, atau meminta penyesuaian dengan alasan.
- **Transformasi.** Management membuat **Draft** → **Submitted** → Director **Under Review** → **Approved** atau dikembalikan ke **Draft** dengan catatan. Management mengerjakan **In Progress** dan mengajukan **Completed** beserta bukti. Director menetapkan **Evaluated** berdasarkan realisasi terhadap baseline dan target. Perubahan material pada rencana disimpan sebagai versi baru yang kembali direview.
- **Replikasi.** Setelah evaluasi, buat kandidat studi kasus. Director dapat menerbitkan dengan ruang lingkup akses setelah menilai kualitas bukti, syarat keberhasilan dan batas penerapan. Hotel lain mencatat diagnosis dan kesesuaian lokal sebelum memilih praktik itu. Simpan kontribusi, kegagalan, biaya, kebutuhan kapabilitas, dan poin yang perlu disesuaikan.

| Dimensi | Pertanyaan awal untuk pilot | Data minimum untuk mereview |
|---|---|---|
| Financial Performance | Di pos mana aktual menyimpang dari budget dan berapa dampaknya pada GOP? | P&L dan budget dengan periode serta mapping akun yang sama. |
| Market & Customer | Segmen mana yang membeli pengalaman dan dari kanal mana mereka datang? | Penjualan dan kehadiran menurut segmen/kanal, periode dan cakupan identifikasi pelanggan. |
| Commercial Performance | Apakah program menghasilkan penjualan F&B tambahan dan kontribusi positif? | Tiket, transaksi F&B yang dapat ditautkan, biaya langsung, kapasitas, dan baseline pembanding. |
| Asset Productivity | Kapan pool, courtyard atau ballroom paling jarang terpakai dan apakah slot tersebut layak dijual? | Jadwal buka, booking, batas kapasitas, okupansi per jam dan hasil per penggunaan. |
| Operational Efficiency | Bagaimana biaya energi berubah saat kamar terjual atau aktivitas berubah? | Tagihan/meter, periode, occupancy, jam operasi, dan perubahan tarif atau fasilitas. |
| Organization & Capability | Apakah tim mempunyai PIC, kapasitas, dan SOP untuk menjalankan pengalaman secara konsisten? | Roster, tanggung jawab, checklist, laporan pelaksanaan dan umpan balik. |

## 6. Model database dan relasi

Nama di bawah adalah **entitas logis untuk dipetakan**, bukan perintah membuat semua tabel baru. Pakai tabel existing ketika mewakili konsep yang sama. Simpan ID stabil, relasi jelas dan histori. Satu entitas existing dapat melayani lebih dari satu baris proposal jika batas akses dan data tetap jelas.

| Domain | Entitas dan relasi minimum |
|---|---|
| Identitas | `StaffUser` → `StaffRole` dan `HotelAssignment(user_id,hotel_id,active)`; `StaffPermission` untuk izin tambahan. `Customer` terpisah secara logis, dengan preferences/consents. |
| Properti dan aset | `Hotel` 1:N `Asset`; aset memuat tipe, timezone, dan interval jam tersedia. Alias nama dan external ID membantu impor. |
| Katalog & agenda existing | Gunakan `Event`, `Venue`, `Asset/Media`, `Performer`, `EventGallery`, dan `ScheduleChange` atau padanannya. Tambah `ExperienceProduct(sku,description,core_pillar,…)` dan `ExperienceElement(product_id,pillar,role,description)`. `Product` 1:N sesi. Event lama dapat menjadi sesi dengan FK produk opsional selama masa transisi. Pertahankan klasifikasi lama dan petakan ke pilar hanya saat ada keputusan konten. |
| Komersial | `Booking` → sesi, pelanggan atau referensi guest, kuantitas, harga snapshot, diskon, total, status dan `hold_expires_at`. `PaymentAttempt` → booking dengan kunci idempotensi unik. `Ticket` → booking dan QR token unik. `Attendance` punya satu record aktif per tiket. Catat `SessionActual` untuk biaya, pendapatan operasional dan realisasi dengan sumber. |
| Hubungan pelanggan | `Membership`, `BenefitRule`, `Promotion`, `PromotionRedemption`, `LoyaltyLedger`, `AffiliateCode`, `GroupInquiry`, `JournalEntry`. Ledger mengikat setiap stamp ke kehadiran dan setiap pemakaian hak ke booking. |
| Metodologi dan bukti | `BlueprintVersion` 1:N `DiagnosticQuestion`; `Assessment` → hotel, periode, versi; `AssessmentAnswer` → pertanyaan, aktual, target, gap, tipe klaim, status; `EvidenceRecord` 1:N `EvidenceVersion`; `EvidenceLink` → diagnosis, KPI atau inisiatif. File bersifat privat dan memakai otorisasi per dokumen. |
| Strategi dan eksekusi | `SegmentationRuleVersion` → `HotelSegmentDecision`; `Intervention` → `Recommendation`; `Plan` 1:N `PlanVersion` 1:N `Initiative`; `Milestone`, `Task`, `TaskDependency`, `Risk`, `ReviewDecision` menaut ke versi inisiatif/rencana. |
| Kinerja dan replikasi | `KpiDefinitionVersion`, `KpiAssignment`, `KpiObservation`; `BusinessCaseScenario` 1:N `FinancialAssumption`; `ReplicationCase` → hasil, bukti, intervensi, persetujuan; `PublishedAggregate` bila portal terpisah; `AuditLog` untuk perubahan dan persetujuan. |

**Integritas dan kompatibilitas.** Ikat data properti pada `hotel_id` dan scope server. Cegah relasi silang yang tidak sah. Gunakan unique keys untuk slug, SKU, reference payment dan idempotensi yang relevan. Simpan uang IDR sebagai integer rupiah atau tipe numerik eksak yang sudah dipakai. Gunakan null untuk data yang belum ada. Nilai periode memuat awal, akhir, sumber, satuan, status validasi, waktu pembaruan, serta tipe data aktual/target/benchmark/asumsi/proyeksi. Koreksi membuat versi baru. Event publik memakai status terbit dan soft delete existing. Atur cache agar perubahan publikasi, jadwal dan media tampak setelah refresh. Foto tiap acara dan bukti internal disimpan sesuai akses masing-masing.

### Kontrak aplikasi minimum

| Aksi | Input dan efek server |
|---|---|
| Cari katalog atau baca detail | Baca produk dan sesi publik terbit. Terapkan filter, pagination jika diperlukan, status kapasitas, dan zona waktu. |
| Buat booking dan konfirmasi bayar | Simpan hold dan snapshot harga memakai transaksi. Tangani request berulang dengan kunci idempotensi. Gunakan status booking hold/confirmed/expired/canceled/refunded dan status payment secara terpisah. |
| Tambah/ubah konten, sesi atau foto | Validasi akses staf dan versi data, simpan melalui layanan existing, lalu perbarui tampilan publik setelah commit. |
| Ajukan atau review bukti, diagnosis dan rencana | Validasi role, scope properti, status asal, dan versi. Simpan keputusan serta audit pada transaksi yang sama. |
| Ekspor dan unduh | Terapkan filter dan izin yang sama dengan layar. Sertakan metadata periode/cakupan. Otorisasi kembali saat file diminta. |

**Urutan perubahan skema.** Buat backup terverifikasi dan inventaris ID/file. Terapkan migrasi aditif di Preview/staging, isi kolom atau FK baru lewat skrip yang dapat diulang, dan laporkan record yang belum terpetakan. Jika pindah dari SQLite/file lokal, bandingkan jumlah record, sampel isi, ID, slug, riwayat dan validitas URL media. Jalankan regresi alur event lama sebelum beralih. Sediakan rencana kembali ke versi aplikasi sebelumnya yang kompatibel dengan skema, termasuk rekonsiliasi transaksi dan unggahan baru. Jalankan seed demo terpisah dari deploy rutin. Penggunaan database yang sama untuk Preview dan Production memerlukan perlindungan agar pengujian bebas dari mutasi data nyata.

## 7. Definisi metrik dan data sumber

| Metrik | Rumus / aturan tampilan |
|---|---|
| Occupancy, ADR, RevPAR | Kamar terjual ÷ kamar tersedia. Pendapatan kamar ÷ kamar terjual. Pendapatan kamar ÷ kamar tersedia. Selaraskan definisi kamar tersedia dan out-of-order dengan kebijakan hotel. Roll-up dengan jumlah pembilang/penyebut hotel yang memiliki data lengkap pada periode yang sama. |
| Revenue, GOP, EBITDA | Pendapatan sesuai mapping akun resmi. GOP = pendapatan operasi − biaya operasi sesuai P&L. EBITDA diambil dari pelaporan atau rekonsiliasi resmi dengan definisi terdokumentasi. Portfolio menandai hotel yang belum melapor. |
| Aktual vs budget | Selisih nominal = aktual − budget. Persentase pencapaian = aktual ÷ budget jika basis positif dan relevan. Warna mengikuti arah KPI. Jika budget nol/negatif, utamakan selisih nominal. |
| Asset utilization | Jam booking sah ÷ jam operasi tersedia. Deduplicasi interval yang tumpang tindih per aset. Slot idle = jam tersedia − jam terpakai pada interval buka. |
| Revenue per activity / per available hour | Pendapatan teratribusi ÷ jumlah aktivitas terlaksana atau jam aset tersedia. Pisahkan tiket dan F&B serta hindari penghitungan ganda. |
| Conversion | Paid bookings ÷ sesi checkout yang memenuhi definisi dalam jendela ukur. Kehadiran = peserta check-in ÷ tiket valid. F&B attachment = peserta hadir yang melakukan transaksi F&B tertaut ÷ peserta hadir yang terukur. |
| F&B average check dan repeat | F&B revenue ÷ covers sesuai definisi POS. Repeat rate = pelanggan yang kembali ÷ pelanggan pada kohort dengan jendela observasi penuh. Laporkan coverage jika identitas transaksi belum lengkap. |
| Kontribusi dan proyeksi | Contribution margin = revenue neto − biaya variabel langsung. Incremental contribution dihitung terhadap baseline terpilih dengan definisi biaya tercatat. Perbedaan nilai aktual/proyeksi ditampilkan per periode. |
| ROI dan payback | ROI = (manfaat kas neto kumulatif sebelum investasi − CapEx) ÷ CapEx untuk horizon tercantum. Payback = periode pertama kas incremental kumulatif menutup investasi. Tampilkan “Belum tercapai” jika masih negatif dalam horizon. |
| Status KPI | On Track, At Risk, Off Track menurut arah dan toleransi pada versi definisi. Not Reported jika aktual belum valid atau periode belum dilaporkan. Untuk pembagi nol gunakan “Tidak dapat dihitung”. |

### Angka awal GHdD untuk register pilot

Seluruh angka berikut berasal dari **Master Project Brief, Bagian 10**, sebagai ringkasan coaching dan business immersion. Status awal **perlu rekonsiliasi**. Isi tanggal asli jika bukti tersedia. Data bertanda “periode belum dikonfirmasi” disimpan dengan status tersebut dan dikeluarkan dari tren atau perbandingan resmi sampai periode diketahui.

| Kelompok | Nilai awal | Periode / perlakuan |
|---|---|---|
| Kamar | Occupancy 35,2% vs budget 39,3%; referensi feasibility 56% | Periode belum dikonfirmasi. Simpan 56% sebagai benchmark rencana. |
| Kamar | Occupancy September 2026 57% | September 2026. Validasi dengan laporan resmi. |
| Kedatangan | Domestik 87% atau 35.880 dari 41.139 | Periode dan definisi populasi belum dikonfirmasi. |
| F&B | Realisasi sekitar 67% budget, beverage sekitar 18%, average check Rp335.725, covers 36.027, loss sekitar Rp2,39 miliar | Periode belum dikonfirmasi. Periksa definisi 18% dan rekonsiliasi P&L vs POS. |
| Biaya dan laba | Rasio biaya sekitar 160%, payroll 43% vs 26%, energi 9,7% vs 8,7%, energi per kamar terjual Rp207.000 vs Rp110.000 rencana, GOP −Rp3,94 miliar vs budget +Rp23,9 miliar | Periode dan penyebut persentase belum dikonfirmasi. Pisahkan aktual, budget dan rencana. |

Simpan lima hipotesis GHdD secara terpisah. Cocokkan permintaan kamar dengan tren wisata dan data hotel. Uji ketergantungan F&B pada tamu menginap lewat transaksi tersegmentasi. Uji daya tarik bagi pengunjung Malioboro lewat penelusuran sumber kunjungan dan konversi. Uji potensi pool/courtyard lewat jam tersedia, pemakaian dan margin per slot. Uji energi terhadap occupancy, jam operasi dan data meter yang ada. Gunakan CSV proyek sebagai konteks pasar dengan cakupan geografis dan metadata masing-masing.

**Skenario peluang F&B, sumber Master Brief Bagian 11.** 150 pengunjung × 60% pembeli × Rp150.000 × 8 event/bulan × 12 bulan = **Rp1,296 miliar per tahun** sebagai potensi omzet tambahan sebelum biaya dan koreksi pelanggan yang sudah akan membeli. Simpan tiap asumsi, skenario alternatif, dan uji sensitivitas pada kapasitas, kunjungan, konversi, belanja, serta biaya. TAM Rp23,4 triliun, SAM Rp1,1 triliun, dan SOM Rp4,41 miliar per tahun dengan sekitar 16.200 peserta adalah hasil pemodelan dalam brief. Simpan terpisah dari realisasi dan proyeksi pilot F&B. Angka seluruh properti lain hanya dari sumber yang disetujui; demonstrasi metrik sintetik menggunakan dataset demo yang jelas terpisah dari laporan operasional.

## 8. Sistem desain, status antarmuka dan aksesibilitas

Gunakan komponen existing untuk header, foto hero, kartu, tombol, badge, filter dan dialog Portal A. Uji wordmark dan judul pada lebar 360–430 px, kartu agenda ringkas, fallback foto, tautan detail, serta CTA mudah diketuk. Terapkan konten baru dengan gaya editorial tema sekarang. Portal B menggunakan sidebar, tabel, filter sticky bila sudah ada, chart dan scorecard existing, menggunakan hierarki informasi yang konsisten. Saat tidak ada komponen, buat variasi dari token dan pola portal terkait.

Sediakan label yang membedakan **Aktual terverifikasi**, **Perlu validasi**, **Asumsi**, **Target**, **Proyeksi**, **Hipotesis**, **Demo**, dan **Belum tersedia**. Status harus terbaca tanpa warna. Grafik menyertakan satuan, periode, sumber, cakupan, dan tabel alternatif. Tampilan kosong menjelaskan langkah berikutnya. Form mempertahankan isian jika validasi gagal. Upload memperlihatkan progres serta alasan penolakan. Pastikan navigasi keyboard dan fokus terlihat pada tombol, modal, dan kontrol filter.

## 9. Roadmap, PIC dan demo

| Tahap | Hasil yang bisa diterima | Penanggung jawab dari brief |
|---|---|---|
| 0 · Audit existing | Peta route, desain, tabel, storage, role lama, cakupan integrasi, data riil/demo, dan rencana perubahan aditif. | Jihan, Hadai, Hube, Arvin |
| 1 · Produk dan UX publik | Kalender 2027, tiga produk, pengalaman detail, membership, inquiry, stories/about dan pemesanan simulasi dari awal hingga e-ticket. Foto per acara, jadwal ulang dan admin yang sudah ada lolos regresi. | Hafidz, Salris, Jasmine untuk produk dan journey; Jihan untuk UX; Hadai untuk konten; Arvin untuk booking/data |
| 2 · Akses dan diagnosis HIPRO | Tiga role, profil 11 properti dengan data sesuai ketersediaan, register bukti, KPI dasar, diagnosis dan review pilot. | Hube untuk operasi; Arvin untuk database/reporting; Director/Management Analytics untuk validasi lingkup |
| 3 · Pengambilan keputusan dan replikasi | Segmen, intervensi, workspace, aset, skenario finansial, scorecard, action plan, dan satu kasus evaluasi demo yang bisa ditelusuri. | Hube, Arvin dan reviewer HIPRO |
| 4 · Retensi dan integrasi | Circle, passport, series, referral, affiliate, CRM dasar, dan pipeline promo. Himbara tetap di tahap usulan sampai disepakati. Sambungkan gateway atau layanan lain ketika akun, approval, dan uji end-to-end tersedia. | Yudis, Sigi, Wildan untuk program; Arvin untuk integrasi |

**Demo gabungan.** Di Portal A, pilih Cultural Salon, pesan dua kursi, bayar dalam simulasi dan cek satu tiket. Di Portal B, Management Analytics GHdD membuka bukti, mencatat hipotesis utilisasi courtyard, mengajukan target dan rencana pilot. Director Analytics memeriksa data dan memutuskan arah intervensi. Pilot berkaitan dengan laporan okupansi aset atau kontribusi per sesi. Masukkan hasil demo, evaluasi, lalu simpan kasus replikasi dengan kondisi kesesuaian untuk hotel lain. Login sebagai Management properti berbeda dan verifikasi isolasi.

## 10. Kriteria penerimaan

| ID | Uji end-to-end | Hasil yang diharapkan |
|---|---|---|
| T01 | Buka landing mobile dan desktop setelah revisi. | Desain eksisting dapat dikenali. Header tanpa Agenda/Ruang Acara/login admin. Katalog dan kalender dapat dicapai dari CTA dan navigasi konten yang sudah ada. |
| T02 | Buka permalink acara lama, ganti foto, dan reschedule dari admin. | Slug, histori, akses sesuai peran, dan data event lama bertahan. Kartu serta detail menampilkan sampul dan jadwal baru. |
| T03 | Pesan dua kursi dari satu produk terpadu. Coba lagi saat kapasitas habis. | Satu booking untuk ketiga unsur, total jelas. Slot terlindungi pada request bersamaan. Pembayaran demo diberi label. E-ticket terbit sekali per peserta. |
| T04 | Refresh konfirmasi, check-in tiket yang sama dua kali, dan cek Passport. | Konfirmasi tetap konsisten, check-in kedua ditolak sebagai sudah digunakan, stamp tercatat satu kali. |
| T05 | Coba akses hotel lain lewat URL, API, export dan tautan bukti sebagai Management Analytics. | Semua akses di luar penugasan ditolak. Director dapat melihat semua properti yang berizin. Admin dapat mengatur akun, penugasan dan konfigurasi. |
| T06 | Unggah bukti GHdD, revisi nilainya, ajukan diagnosis dan minta perbaikan. | Versi lama terbaca pada histori. Komentar dan status tercatat. Hipotesis tetap hipotesis sampai reviewer memvalidasi bukti. |
| T07 | Tampilkan properti tanpa data lengkap pada dashboard dan matriks. | Nilai kosong bukan nol. Tidak ada segmen otomatis. Cakupan dan alasan terlihat di UI dan ekspor. |
| T08 | Ajukan business case dan rencana, setujui, masukkan aktual, evaluasi dan terbitkan kasus. | Versi, tanggal dan aktor keputusan tercatat. Aktual dan skenario terlihat terpisah. Kasus mencantumkan konteks, syarat replikasi, dan bukti. |
| T09 | Edit event, unggah foto, simpan bukti dan redeploy Preview. | Data dan file persisten. Ekspor mengikuti role dan filter. Akses media internal membutuhkan izin. |
| T10 | Uji kalender, pencarian, inquiry, status kosong, foto gagal dan format file yang salah. | Hasil responsif. Data pengguna dipertahankan saat gagal. Fallback foto stabil. Pesan menyebut penyebab dan tindakan yang tersedia. |

**Batas klaim demo.** Semua tombol utama pada halaman representatif menjalankan aksi atau menampilkan status yang sesuai. Laporkan build, smoke test, uji akses lintas hotel, migrasi data awal dan status integrasi. Jika konfigurasi belum tersedia, sebutkan fungsi yang berjalan dalam simulasi dan bukti yang masih dibutuhkan untuk production.

## 11. Instruksi eksekusi untuk Antigravity

> Gunakan file ini untuk menyesuaikan mockup GHdD Experience dan HIPRO Transformation Hub yang sudah ada. Mulai dari audit repo, desain, route, model data, autentikasi dan storage. Tunjukkan peta fitur dan tabel lama terhadap kebutuhan baru, lalu implementasikan perubahan aditif. Gunakan komponen desain yang sama. Pertahankan ID, permalink, foto, jadwal, dan histori data.
>
> Implementasikan tepat tiga role internal: **Admin**, **Director Analytics** untuk portfolio seluruh hotel, dan **Management Analytics** untuk properti yang ditugaskan. Terapkan cakupan properti pada query, API, dokumen, dan ekspor. Pisahkan perjalanan customer dan dashboard internal. Hubungkan keduanya melalui agregat yang dibutuhkan untuk diagnosis dan evaluasi.
>
> Bangun alur demo booking GHdD dan alur diagnosis hingga replikasi HIPRO. Gunakan data awal menurut sumber dan periode. Labeli simulasi, pending review, hipotesis, proyeksi dan data yang belum tersedia. Jalankan T01–T10, lalu serahkan daftar file berubah, pemetaan tabel aktual, migrasi/rollback, setup environment dengan placeholder, akun demo per role, langkah menjalankan, dan ringkasan hasil uji.
