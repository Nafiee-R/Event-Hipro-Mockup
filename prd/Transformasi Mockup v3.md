# Transformasi Mockup

**PRD v3.0 · Audit fitur GHdD × HIPRO Prototype.html dan spesifikasi revisi untuk Antigravity**

## 0. Instruksi pengganti untuk Antigravity

**PRD v1.0 keliru mengartikan transformasi sebagai transformasi hotel. Gunakan PRD v3.0 ini untuk mengubah fungsi website event.** PRD ini menggantikan versi sebelumnya. Bagian audit mencatat semua fitur yang ditemukan dalam HTML, termasuk modul internal yang masih membahas operasi hotel. **Bagian target v3 menentukan fungsi yang dikerjakan.** Gunakan HTML sebagai referensi perilaku dan tampilan yang dapat diperiksa, serta Master Project Brief untuk positioning, tiga pilar, booking, retensi, dan analitik event.

Kerjakan pada proyek website yang sudah dipakai. Pertahankan desain, komponen, domain, route yang dipakai pengunjung, akun, login, hak akses, konfigurasi database, skema, dan penyimpanan foto existing. Pakai sumber data dan layanan yang sudah tersedia. Fitur yang belum punya dukungan backend dapat ditunjukkan dengan simulasi terpisah yang diberi label. Pembahasan modul lama dalam audit tidak memberi mandat untuk membangun kembali operasional hotel atau mengubah data penggunanya.

## 1. Ringkasan hasil audit

| Aspek | Yang ditemukan dalam HTML | Keputusan v3 |
|---|---|---|
| Struktur | Satu file HTML dengan CSS dan JavaScript inline. Gateway demo membuka Portal A publik dan Portal B internal melalui hash route. | Dua pengalaman pengguna tetap terpisah. Gateway dapat dipakai untuk review internal. Jalur pengunjung mengarah langsung ke website event. |
| Portal A | Katalog 9 pengalaman, sesi otomatis, kalender, detail, checkout, tiket, booking, Circle, grup, jurnal, dan About. | Jadikan alur publik ini dasar pengembangan website event. |
| Portal B | Login simulasi dengan 4 persona, 14 modul internal, dan workflow hotel dari diagnosis sampai publikasi kasus. | Gunakan komponen relevan untuk pengelolaan dan analitik event. Cakupan properti dipakai untuk akses dan agregasi event. |
| Keadaan data | Produk dan data awal di-hardcode. Pergantian route dalam tab mempertahankan state JavaScript. Reload membentuk ulang jadwal dan menghapus perubahan sesi demo. | Gunakan akun, database dan API yang sudah terpasang di proyek aktual. HTML ini tidak menjadi sumber data produksi. |
| Jembatan | Asset Productivity merangkum booking demo yang belum dibatalkan per venue. Tidak ada data pribadi dalam tabel agregat. | Jadikan pola ini acuan Dashboard Event Analytics menggunakan sumber existing jika ada. |
| Fitur inti yang belum ada | Tidak ada editor event/sesi, unggah sampul/galeri event, backend auth, validasi pembayaran, check-in, atau integrasi penyimpanan. | Tambah fungsi dengan layanan existing bila mendukung. Untuk demo, pisahkan fixture dari transaksi nyata dan tandai keterbatasannya. |

**Cara baca status.** *Interaktif* berarti kontrol menjalankan logika dalam tab. *Simulasi* berarti alur menghasilkan perubahan contoh dalam memori browser. *Statis* berarti konten atau widget contoh. *Belum ada* berarti kode untuk fungsi itu tidak ditemukan. Pemeriksaan dilakukan terhadap file unggahan, bukan deployment aktif. Uji fungsi JavaScript dengan DOM tiruan menjalankan 21 route publik/gateway, 15 tujuan internal pada 4 persona, booking dan pembatalan, formula skenario, serta alur bukti sampai publikasi kasus. Render visual browser dan integrasi live belum diuji.

## 2. Arsitektur dan sistem desain yang ditemukan

- `render()` memilih `#start`, prefiks `#a-`, dan prefiks `#b-`. Hash kosong menampilkan gateway. Route tak dikenal dalam prefiks A kembali ke Home. Route internal tak dikenal jatuh ke Portfolio setelah cek akses. Detail SKU tidak dikenal menampilkan fallback dengan tautan ke katalog.
- State utama `S` dan array `SESS` berada di memori. HTML tidak menggunakan backend, `fetch`, `localStorage`, atau `sessionStorage`. Aset visual utama berupa SVG inline. Akses jaringan yang tampak adalah Google Fonts. Clipboard memakai API browser dengan fallback salin manual.
- Portal A menggunakan gaya editorial ivori, hijau gelap, burgundy dan emas redup, dengan Fraunces dan DM Sans. Ilustrasi heritage memakai SVG geometris serta motif untuk tiap pilar. Portal B menggunakan sidebar forest green, kartu/tabel dan IBM Plex Sans. Adaptasi memakai komponen dan tema proyek yang sedang digunakan.
- Header publik HTML berisi wordmark, menu, CTA, ribbon demo dengan tautan HIPRO Hub, serta footer dengan tautan staf. Pada v3, letakkan akses staf di URL internal existing. Terapkan arahan sebelumnya tentang header publik ringkas tanpa Agenda/Ruang Acara. Kalender tetap dapat dicapai dari CTA dan konten. Gateway dan role picker tersedia hanya di konteks review demo.
- CSS memiliki breakpoint untuk menu publik, hero dan pilar satu kolom, kalender yang mengecilkan penanda, detail dan booking satu kolom, serta sidebar internal yang berubah menjadi navigasi mendatar. Modal dapat ditutup dengan Escape dan klik backdrop. Tampilan memakai focus outline, label dan toast. Dalam v3, cek juga aktivasi keyboard pada seluruh link, pemulihan fokus modal, dan informasi kalender mobile yang dapat dibaca.

## 3. Portal A · Audit seluruh halaman

| ID · halaman | Fitur dan aturan yang ditemukan | Implikasi target v3 |
|---|---|---|
| A01 · Gateway `#start` | Dua kartu, alur ringkas kedua portal, dan catatan data demo. Tautan dapat dibuka. | Review internal. Pengunjung masuk ke beranda publik. |
| A02 · Home `#a-home` | Hero Djogja Living Culture, CTA Explore dan What’s On, hitungan 3 pilar/9 produk/1 tiket, 4 sesi terdekat yang masih tersedia, tiga pilar dengan deep link filter, tiga produk unggulan RT-01/NRC-01/JK-01, Passport preview, tiga teaser jurnal, Guest Voices kosong dan CTA grup. | Gunakan data event yang memang terbit. Tampilkan ulasan yang sudah diizinkan. Perlakukan preview Passport sebagai ilustrasi. |
| A03 · Experiences `#a-experiences` | Filter pilar inti, pencarian judul/deskripsi singkat/unsur, filter 7 audiens, harga di bawah Rp250 ribu / Rp250–500 ribu / di atas Rp500 ribu. Sort sesi terdekat atau harga naik/turun. Empty state dan reset. Kartu berisi SVG, bar 80/10/10, durasi, tanggal/jam, harga dan status. Reset tidak mengubah sort. | Pakai kategori, pilar dan audiens yang tersedia. Tampilkan foto sampul dan fallback. |
| A04 · What’s On `#a-whats-on` | Month 42 sel dengan navigasi bulan dan maksimal 3 event/sel, label “+N more” statis. Week 7 kolom dengan navigasi minggu. List memuat maksimal 60 entri. Filter pilar, venue dan harga, toggle past, legenda warna. Penanda month/week membuka detail SKU. | Pakai jadwal existing untuk agenda 2027. Daftar yang jelas di HP. Tampilkan jam dan teks status. Buka daftar hari dari overflow jika ada. |
| A05 · Detail `#a-exp-{sku}` | Breadcrumb, ilustrasi, target audiens, kapasitas, durasi, cerita, tiga unsur, inklusi, fasilitator, syarat, peringatan verifikasi heritage untuk 3 SKU, harga dan booking. Maksimal 10 sesi mendatang. Sold out dinonaktifkan. Pilihan past/penuh bisa bergeser ke sesi tersedia dan perlu dikomunikasikan. Tidak ada galeri atau foto unggahan. | Tampilkan sesi yang dimaksud atau beri alasan saat perlu memilih ulang. Gunakan foto sampul/galeri existing. Verifikasi cerita dan akses lokasi sebelum publikasi. |
| A06 · Book `#a-book` | Lima langkah dalam satu layar. Sesi, peserta, manfaat, data tamu dan metode bayar. Ringkasan gross–discount–net berubah saat input. Fallback jika belum memilih sesi. | Pertahankan satu harga dan satu perjalanan per produk. Gunakan mekanisme booking yang sudah ada. |
| A07 · E-ticket `#a-ticket` | Tanggal, nama, venue, jumlah peserta, harga, metode, kode GHD, SVG mirip QR, salin detail, kelola booking, rencana reminder, stamp dan rekomendasi pilar tersisa. QR secara eksplisit tidak dapat dipindai. | Tunjukkan tiket simulasi sebagai contoh. Status pembayaran/tiket produksi berasal dari sistem booking existing. |
| A08 · My bookings `#a-my-bookings` | Daftar booking tab saat ini, e-ticket dan pembatalan via dialog. Booking batal tetap ada dengan badge. Kapasitas demo kembali. Empty state mengarah ke kalender. | Tampilkan booking yang berhak dilihat akun/token existing. Gunakan status dan kebijakan refund yang benar-benar didukung. |
| A09 · The 1911 Circle `#a-circle` | Circle gratis, Circle Patron dengan harga tahunan belum ditetapkan, join form, profil, poin, kode referral, passport tiga stamp, dua series pass, rujukan dan grup. | Pakai simulasi untuk manfaat yang belum tersedia. Bedakan manfaat aktif dan usulan. |
| A10 · Group & Private `#a-groups` | Tab kampus/sekolah, korporat, komunitas, privat. Contoh program, kisaran peserta, kartu rekomendasi. Form organisasi, kontak, email, ukuran grup, preferensi tanggal dan kebutuhan. Referensi GRP serta reset. WhatsApp disabled. | Pakai kanal inquiry existing jika ada. Bukti penerimaan harus sesuai hasil aktual. |
| A11 · Stories & Journal `#a-journal` | 6 kartu statis dengan ilustrasi, kategori, judul dan teaser untuk jamu, gamelan, kawung, seniman salon, dokumentasi heritage, dan wellness. Belum ada halaman artikel. | Pertahankan teaser selama artikel belum siap. Tautkan melalui publikasi existing bila artikel tersedia. |
| A12 · About & Contact `#a-about` | Positioning, informasi Malioboro, lima FAQ accordion, CTA kalender. Peta, arah, parkir, kontak dan detail aksesibilitas masih teks rencana. | Publikasikan hanya kontak, peta dan rincian yang telah dikonfirmasi. |

### 3.1 Katalog yang tertanam di HTML

Seluruh harga, kapasitas dan jadwal di bawah adalah sampel. Satu SKU memiliki satu pilar inti, dua unsur dari pilar lain, dan satu harga. 80/10/10 menunjukkan penekanan konten.

| SKU | Pengalaman | Harga/peserta | Durasi · kapasitas | Venue · pola sampel |
|---|---|---:|---|---|
| RT-01 | Raga Teduh · The Senses of Djogja | Rp245.000 | 90 mnt · 30 | Courtyard · Sabtu/Minggu 06.30 |
| RT-02 | Jamu & Movement Lab | Rp325.000 | 120 mnt · 20 | Courtyard · Rabu 16.00 |
| RT-03 | Half-Day Wellness Reset | Rp850.000 | 240 mnt · 16 | Pool deck · selang Sabtu 08.00 |
| NRC-01 | 1911 Cultural Salon · The Sound & Stories of Java | Rp350.000 | 150 mnt · 120 | Ballroom · selang Jumat 19.00 |
| NRC-02 | Jazz & Keroncong Night | Rp275.000 | 180 mnt · 150 | Courtyard · Kamis 19.30 |
| NRC-03 | Heritage Storytelling Dinner | Rp650.000 | 150 mnt · 40 | Restoran · selang Sabtu 18.30 |
| JK-01 | Jejak Kriya · The Sudirman Heritage Journey | Rp225.000 | 150 mnt · 25 | Lobby · Selasa/Kamis 09.00 |
| JK-02 | Batik & Wastra Workshop | Rp395.000 | 180 mnt · 20 | Function room TBC · Minggu 10.00 |
| JK-03 | 1911 Architecture Walk | Rp150.000 | 90 mnt · 20 | Lobby · Jumat 16.00 |

Sesi dibuat dari 24 hari sebelum hingga 100 hari sesudah tanggal perangkat. Jadwal dua mingguan mengambil kejadian bergantian dalam rentang itu. Status menghitung `capacity − sold`: sold out jika sisa ≤0, few jika sisa ≤ pembulatan ke atas 20% kapasitas, available untuk sisanya. Status past dipicu oleh waktu mulai relatif terhadap waktu lokal saat file dimuat. Filter kalender menggunakan tanggal hari ini, sehingga sesi yang telah mulai pada hari yang sama dapat masih terlihat. Ini jadwal dinamis demo, bukan kalender resmi setahun. Target v3 membaca tanggal existing, menampilkan WIB, dan membedakan jadwal ulang, penuh, belum dibuka, selesai, serta data hilang.

### 3.2 Booking, promo dan retensi

| Fungsi | Aturan yang berjalan | Batas atau kekurangan |
|---|---|---|
| Sesi dan kuota | Memilih sesi SKU yang sama, jumlah 1–12 dengan batas slot tersisa. Saat bayar, cek ulang kuota di RAM. | Belum menangani reservasi nyata dan permintaan serentak. Grup lebih dari 12 diarahkan secara informasi ke inquiry. |
| Validasi tamu | Nama minimal 2 karakter, email dengan pola dasar, telepon dan catatan kebutuhan opsional, checkbox reminder. | Consent disimpan di objek sesi, tanpa pengiriman reminder. |
| Harga | Harga × peserta, satu benefit setiap booking, pajak/layanan dinyatakan sudah termasuk pada harga contoh. | Keputusan biaya produksi mengikuti sumber existing. |
| Circle | Join gratis dari halaman atau quick join modal checkout. Member mendapat 10%. Nama dan email dapat terisi otomatis. Poin dihitung dari booking aktif, 1 per Rp10.000. | Form menampilkan bulan lahir, minat dan opt-in news, tetapi handler join hanya menyimpan nama, email, tier dan kode referral. Patron, prioritas 48 jam, ulang tahun dan benefit F&B berupa copy. |
| Series Pass | Morning Ritual, 4 kredit Rp880.000. Salon Season, 3 kredit Rp945.000. Satu kredit menutup satu peserta pada produk ≤Rp350.000. Pembelian demo menambah kredit, pemakaian mengurangi satu. | Kredit tidak dibatasi SKU sesuai nama paket. Tidak ada pembayaran pass atau pengembalian kredit saat booking batal. |
| Bring Your Circle | Pemesanan 4+ peserta mendapat 10%. Saat turun di bawah 4, benefit dilepas. | Kode referral dibuat deterministik berdasarkan email. Penggunaan kode rujukan dan reward penjamin belum tersambung. |
| Creator | Kode dirapikan menjadi huruf besar tanpa spasi. Format 5–12 alfanumerik mendapat 10%; dicatat sebagai kanal pada booking bila pilihan Creator aktif. | Belum ada master kode, pengecekan partner, validitas periode atau atribusi riil. Kanal dapat terisi walau kode gagal mendapat diskon. |
| Bank partner | Benefit bank dinonaktifkan dan disebut sebagai usulan. | Belum ada validasi kartu, redeem atau settlement Himbara. |
| Pembayaran | Pilihan Card, Virtual Account, QRIS dan E-wallet. Tombol pay menghasilkan satu record Confirmed, harga neto dan tiket demo. | Gateway dan rekonsiliasi tidak tersedia. |
| Pembatalan | Tombol muncul jika selisih tanggal kalender ≥2 hari. Dialog mengecek konfirmasi, mengubah status dan mengembalikan kapasitas demo sekali. | Copy menyebut 48 jam tetapi implementasi berbasis tanggal. Refund tidak berjalan. Stamp dan pass tidak dipulihkan. |
| Passport | Satu stamp per pilar unik ditambahkan saat bayar dan tiga pilar membuka label reward Jamu Lab. | Berjalan tanpa check-in dan tanpa validasi redeem. Kriteria v3 mengikuti kehadiran atau kebijakan yang disetujui. |
| Grup dan follow-up | Empat tab program. Form menampilkan kode GRP dan target respons satu hari kerja. Ticket memuat reminder email H-3, WhatsApp H-1 dan rencana feedback. | Handler inquiry menyimpan referensi, segmen dan ukuran grup saja. Tidak mengirim isi form, email, WhatsApp atau feedback. |

## 4. Portal B · Audit login, akses dan setiap modul

Login menggunakan pilihan persona di browser. Tidak ada username/password nyata, autentikasi server atau penyimpanan akun. Persona HTML adalah `sa` Super Admin, `mg` Management portfolio, `gm` GM GHdD, dan `dt` tim F&B GHdD. Landing masing-masing Portfolio, Portfolio, Workspace, dan Action Plan. Sidebar menampilkan menu aktif atau terkunci. Scope, Data Labels, dan Switch Role berada di top bar. Akses default dicatat di bawah. `sa` bisa mengubah visibilitas modul dalam sesi demo. Persetujuan utama dibatasi oleh logika UI `mg/sa`.

| ID · route dan akses default HTML | Fitur yang tersedia di HTML | Perlakuan pada v3 |
|---|---|---|
| B01 · `#b-login` · dashboard internal tanpa role | Role picker/sign-in demo, pilihan awal Management, tombol kembali ke gateway. | Integrasikan login existing. Role picker khusus demonstrasi. |
| B02 · `#b-portfolio` · SA/MG | 11 slot, 1 GHdD aktif, 10 template. Enam KPI ringkas, decision chain, tabel performa hotel, centang perbandingan, filter Latest/Sep, bar actual vs budget, management attention, placeholder trend dengan request data, pipeline dan Copy CSV. Filter periode terutama mengubah angka okupansi tabel/komparasi GHdD. CSV punya nilai tetap. | Pakai struktur dashboard untuk portfolio event. Bandingkan jumlah sesi, peserta, pendapatan dan promo. Samakan cakupan ekspor dengan layar jika ekspor existing mendukung. |
| B03 · `#b-hotels` · SA/MG/GM | Directory kartu GHdD dan slot. GM hanya melihat GHdD. SA mendaftarkan slot dengan nama, lokasi, kategori/positioning dan inventori; data profil tersimpan di memori. | Hotel menjadi filter dan penanda scope event dengan master existing. |
| B04 · `#b-hotel-{id}` · semua | Profil GHdD memuat positioning, ruang, audiens, data awal, PIC, diagnosis dan plan. DT tidak melihat bagian finansial. Slot lain menampilkan field kosong, tanpa data GHdD. GM/DT ditahan untuk profil di luar GHdD. | Alihkan konteks ke ringkasan program dan daftar venue event per properti. |
| B05 · `#b-diagnosis` · SA/MG/GM | Enam dimensi: finansial, pasar/pelanggan, komersial, aset, efisiensi, organisasi. Pertanyaan, target/gap, bukti wajib, temuan, komentar, dan status. Validated membutuhkan bukti wajib Verified. Lima hipotesis bisa Supported/Rejected, dan root cause butuh Supported + minimal satu bukti Verified + otorisasi reviewer pada UI. Pemilihan hotel lain menuju profil. | Gunakan pola untuk review masalah event jika dibutuhkan. Contoh isu adalah konversi, kehadiran, kapasitas atau kontribusi. |
| B06 · `#b-evidence` · semua | 24 record awal, 15 Reported dan 9 Missing. Search ID/nama, filter status/kategori, filter hotel disabled, tambah/update, histori, validasi/reject dengan referensi dan periode, Copy CSV seluruh register. File input hanya menyimpan nama. | Gunakan sumber sales, daftar hadir atau catatan event yang tersedia. Lampiran baru mengikuti storage existing. |
| B07 · `#b-segmentation` · SA/MG/GM | Matriks kinerja × potensi. Bobot awal occupancy 25, F&B 20, GOP 25, payroll 15, energi 15. Empat penilaian potensi 1–5 dikali 20 setelah dirata-rata. Ambang default completeness 70%, performa/potensi tinggi 60. Klasifikasi butuh skor potensi dan alasan. Saat awal coverage 63% dari pembulatan 15÷24. | Segmentasi hotel di luar scope. Gunakan filter kategori/pilar event, audiens dan venue sesuai kebutuhan analitik. |
| B08 · `#b-interventions` · semua | 10 opsi dalam 13 kategori, pencarian dan detail kondisi, biaya, kebutuhan dan KPI. Pencocokan tag hipotesis, ranking root cause, Propose → Approve/Decline. SA menambah entri. | Alihkan pola kartu dan usulan ke perbaikan event, misalnya jam sesi, paket, kanal atau venue. |
| B09 · `#b-business` · SA/MG/GM | Tiga skenario Experience-led F&B, sumber asumsi, kalkulasi pendapatan/margin/payback, grafik komparasi, market sizing statis, actuals kosong. SA/GM dapat edit. Ready butuh sumber ketujuh input. | Pertahankan kalkulator event sebagai proyeksi. Aktual hanya dari data event yang dapat ditelusuri. |
| B10 · `#b-workspace` · SA/MG/GM | Decision chain dan tab latar, baseline, pasar, diagnosis, posisi, intervensi, business case, roadmap, risiko, KPI, aktual, komentar/review. Submit membutuhkan root cause, intervensi approved dan business case ready. | Gunakan struktur review event bila diperlukan. Alur inti staf berpusat pada event, sesi, status publikasi, dan evaluasi. |
| B11 · `#b-actions` · semua | 19 tindakan seed, filter WS1/WS2/WS3/GHdD/HIPRO, List/Gantt/Calendar, PIC, tanggal, prioritas, dependensi, milestone, progres, terlambat dan komentar dengan nama file. DT terbatas ke tugas F&B. Gantt memakai rentang tetap Des 2026–Jun 2027. | Gunakan checklist persiapan dan tindak lanjut event. Kalender pekerjaan dibedakan dari kalender jual. |
| B12 · `#b-assets` · semua | Empat ruang seed, form data aset/bulan, penambahan aset jika diizinkan, tabel produktivitas, bar, heatmap duplikat ilustrasi berdasarkan hari/waktu, toggle MOCK dan agregat booking Portal A. | Alihkan ke performa venue untuk event. Gunakan jam event hanya jika tersedia. |
| B13 · `#b-kpi` · semua | 14 KPI, tab portfolio/hotel/inisiatif/departemen, baseline-target-aktual, status, tren sparkline dan pelaporan aktual per bulan. GM tak diberi tab portfolio, DT melihat departemen. Selector review cadence tampil tanpa handler. | Fokus pada seat fill, attendance, omzet tiket, F&B, kontribusi dan repeat. Filter periode bekerja bila sumbernya ada. |
| B14 · `#b-replication` · semua | Empat kartu metodologi, filter placeholder, ringkasan kasus dan tombol publikasi setelah Evaluated. Tombol memberi flag published di draft, tetapi daftar kasus tetap kosong dan actuals tetap placeholder. | Bila dibutuhkan, gunakan dokumentasi pelajaran dari event yang telah dievaluasi. |
| B15 · `#b-admin` · SA/MG | SA mendapat tabs Users, Roles & Permissions, Activity log dan Framework settings. Invite menambah record pending contoh tanpa email atau akun. Matriks mengubah navigasi demo. MG hanya lihat log. Framework menampilkan referensi dan tautan threshold. | Pengelolaan akun dan role tetap memakai sistem yang sudah berjalan. Area staf berfokus pada pengelolaan acara. |

### 4.1 Cara kerja modul internal yang saling terhubung

- Decision chain HTML adalah Diagnose → Segment → Strategy → Business case → Approve & implement → Evaluate → Replicate. Segmentasi bersifat advisory terhadap kelayakan submit. Supported dan bukti Verified membuka konfirmasi root cause. Match tag membuka proposal intervensi dan reviewer memberi persetujuan.
- Workspace memakai Draft → Submitted → Under Review → Approved → In Progress → Completed → Evaluated. Reviewer bisa mengembalikan ke Draft. Satu aktual KPI inisiatif membuka evaluasi. Komentar approval menyebut baseline terkunci, namun tampilan baseline membaca state bukti berjalan dan tidak menyimpan snapshot.
- Label data meliputi Verified, Reported–unverified, Assumption, Hypothesis, Projection, Missing, MOCK, Derived, Rejected, dan Test data. Peran demo dan aktivitas pelaporan hanya tersedia dalam sesi. Pertahankan pembedaan aktual, proyeksi dan data demo pada analitik event.
- Asset Productivity menggunakan jam operasi × 30 sebagai denominator, jam booking ÷ jam tersedia untuk utilisasi, pendapatan per aktivitas/jam, kontribusi = pendapatan − biaya langsung, idle = jam tersedia − jam booking. Kolom F&B pada model ini membagi omzet F&B dengan jumlah pengunjung. Itu **belanja F&B per pengunjung**, sedangkan F&B attachment rate di KPI memakai jumlah pembeli ÷ peserta hadir.
- Scorecard membandingkan aktual terakhir yang dimasukkan dengan target dan batas At Risk sekitar 10%. Actual dan trend berbasis urutan input. KPI awal adalah 2 portfolio, 5 hotel, 4 inisiatif, 3 departemen.
- Model bisnis hanya menghitung F&B. Pendapatan tahunan = pengunjung × konversi × belanja × event per bulan × 12. Kontribusi = pendapatan − COGS − biaya event. Payback = CapEx ÷ kontribusi bulanan jika positif. Kode juga menghitung ROI, namun layar utama menyorot payback dan kontribusi. Biaya default berupa 35% COGS, Rp6 juta/event dan Rp350 juta CapEx. Hasil berikut adalah **proyeksi contoh**.

| Skenario | Pengunjung · konversi · belanja · event/bulan | Pendapatan tahunan | Kontribusi tahunan | Payback |
|---|---|---:|---:|---:|
| Best | 180 · 70% · Rp175.000 · 10 | Rp2.646.000.000 | Rp999.900.000 | 4,2 bulan |
| Base | 150 · 60% · Rp150.000 · 8 | Rp1.296.000.000 | Rp266.400.000 | 15,8 bulan |
| Downside | 80 · 40% · Rp120.000 · 6 | Rp276.480.000 | −Rp252.288.000 | Tidak tercapai |

## 5. Fungsi target v3 untuk website yang sudah ada

| Fungsi | Spesifikasi implementasi |
|---|---|
| **Katalog, kalender dan detail publik** | Satu sumber katalog terbit. Katalog dikelompokkan pilar. Kalender memilih sesi per tanggal. Detail menunjukkan harga, jam WIB, kuota jika ada, venue dan cara pesan. Gunakan sampul/galeri existing, fallback stabil, dan aturan daftar yang responsif. |
| **Editor event dan sesi** | Admin memakai form existing untuk tambah/edit, foto, publish, jadwal ulang dan hapus sesuai izin. Scope perubahan satu event. Pertahankan permalink. Jadwal dan status update pada katalog, kalender dan detail setelah aksi berhasil. Jika unggah atau galeri belum didukung, gunakan alur demo untuk fitur tersebut. |
| **Checkout dan retensi** | Implementasikan melalui booking, promo, sistem pembayaran dan notifikasi yang benar-benar sudah terpasang. Fallback ke CTA yang sudah dipakai event. Gunakan fixture terpisah untuk checkout/QR/Circle/promo yang belum tersambung. |
| **Event Analytics** | Tampilkan jumlah event dan sesi, transaksi booking valid, peserta terkonfirmasi dan hadir, rasio isi, omzet tiket neto, F&B event, kontribusi dan kanal promo sesuai cakupan. Filter menurut periode, event, pilar, lokasi/hotel dan status apabila field tersedia. |
| **Evaluasi dan laporan event** | Ringkas per event: catatan persiapan, actual vs target, temuan, dan tindakan ulangi/sesuaikan/hentikan. Gunakan data laporan yang sudah ada. Tampilkan data hilang sebagaimana adanya. Sertakan periode, sumber, label, filter dan scope dalam ekspor existing. |
| **Akses staf** | **Admin** mengelola event menurut izin existing. **Director Analytics** melihat dan membandingkan event seluruh hotel yang dapat diakses akunnya. **Management Analytics** melihat hanya hotel yang ditugaskan, dan dapat mengelola event jika akun existing memiliki izin. Petakan persona simulasi ke ketiga fungsi itu untuk demo. Pakai otorisasi server yang sudah ada untuk route, API dan export. |

**Di luar pekerjaan v3.** Dashboard occupancy, ADR, RevPAR, GOP, EBITDA, payroll dan energi. Diagnosis, segmentasi, strategi, proyek transformasi dan replikasi hotel. Pembentukan akun, role, assignment, migrasi dan provider database baru. Pemakaian kembali komponen visual dari modul lama tetap dimungkinkan untuk fungsi event.

### Pemetaan data dan definisi laporan

| Data logis | Sumber yang dipakai dan batasnya |
|---|---|
| Pengalaman / Event | Gunakan record event existing, ID, slug, judul, deskripsi, kategori/pilar, foto, harga/status. File HTML memakai `PRODUCTS[sku]`. |
| Sesi | Gunakan tanggal, jam, venue, kuota dan status dari record/sumber existing. HTML memakai `SESS[sku + tanggal]`. Pisahkan produk dari tanggal pelaksanaan jika model existing mendukung. |
| Booking dan attendance | Ambil status konfirmasi, peserta, diskon dan nilai transaksi dari jalur existing. Gunakan check-in yang sah bila tersedia. Jangan menghitung booking batal sebagai kehadiran atau penjualan. |
| F&B / biaya / promo | Tautkan ke event atau sesi dan periode secara jelas. Gunakan nominal event yang dapat diatribusikan dan tampilkan sumbernya. |
| Scope | Gunakan role dan assignment existing. Hotel/venue adalah dimensi analitik. Ringkasan semua hotel cukup berisi agregat. |
| Retensi dan inquiry | Pakai program, profil, persetujuan komunikasi dan inquiry existing jika tersedia. Data contoh ada di runtime demo. |

Booking valid adalah jumlah transaksi dengan status terkonfirmasi. Kapasitas terisi = peserta valid ÷ kapasitas jual. Tingkat hadir = peserta hadir ÷ peserta terkonfirmasi. Omzet tiket neto = pembayaran tiket setelah diskon dan refund dengan perlakuan transaksi yang konsisten. Kontribusi = tiket neto + F&B teratribusi − biaya langsung. Repeat = pelanggan dengan lebih dari satu booking dalam jendela ukur yang ditetapkan. Analitik promo menampilkan transaksi teratribusi. Dampak tambahan perlu baseline atau kelompok pembanding. Metrik tanpa input atau pembagi valid diberi **Data belum tersedia**.

## 6. Urutan prioritas dan kriteria penerimaan

| Prioritas | Pemeriksaan | Hasil yang diterima |
|---|---|---|
| P0 | Cek UI mobile 360/390/430 px dan desktop. Buka semua navigasi publik. | Tema eksisting terpakai. Header ringkas, data event dapat dibaca, akses staf dari URL internal. |
| P0 | Cari dan filter katalog, buka kalender Month/Week/List serta acara penuh/past. | Hasil konsisten, sesi asli terlihat dan pilihan tidak berpindah tanpa informasi. Jam WIB. |
| P0 | Tambah/test edit, ganti foto, reschedule atau batal dari area staf melalui operasi yang didukung. | Perubahan hanya menyentuh event uji, tampilan publik sesuai status dan permalink tetap dapat dibuka. |
| P0 | Uji tiga role staf pada halaman langsung dan laporan. | Director dapat membandingkan event antarlokasi yang diizinkan. Management hanya dapat mengakses properti yang ditugaskan. Admin memakai izin event yang sudah ada. |
| P0 | Edit filter dan bandingkan dashboard/ekspor. | Angka, periode dan cakupan selaras. Data simulasi/aktual dapat dibedakan. |
| P1 | Uji peserta, promo, kapasitas, kode tiket, pembatalan dan keadaan tanpa data. | Pilihan valid menghasilkan total yang benar. Status produksi mengikuti integrasi existing. Demo diberi label. |
| P1 | Jalankan membership, Passport, promo grup/passes, inquiry, reminder dan akses artikel. | Fitur aktif bekerja melalui mekanisme existing. Placeholder menyebut status yang benar. |
| P1 | Jalankan evaluasi event dan bandingkan actual vs projection. | Tidak menggabungkan booking simulasi atau proyeksi dengan aktual. |
| P0 | Tinjau diff konfigurasi dan lakukan regresi. | Akun, login, izin, koneksi, schema, media dan data existing tetap dapat dipakai. |

## 7. Prompt siap tempel untuk Antigravity

> Gunakan PRD v3.0 ini dan file GHdD × HIPRO Prototype.html. PRD awal tentang transformasi hotel salah arah. Dokumen v3 memisahkan audit fitur HTML dari target website yang harus kamu kerjakan. Revisi fungsi pada proyek existing sesuai bagian 5 dan kriteria penerimaan bagian 6. Gunakan gaya mockup yang sudah dipakai.
>
> Fokus portal publik pada experience terpadu, kalender, detail dan pemesanan event. Fokus portal internal pada pengelolaan dan analitik event. Gunakan akun serta peran existing untuk Admin, Director Analytics lintas hotel, dan Management Analytics per hotel. Pertahankan database, skema, auth, media, dan route yang sudah dipakai. Petakan data dan aksi ke layanan existing. Gunakan simulasi berlabel untuk fungsi yang belum punya dukungan dan laporkan mana yang terhubung ke sistem aktual.
>
> Mulai dari memetakan halaman dan handler yang relevan. Lanjutkan implementasi, jalankan pengujian per role serta alur publik, lalu serahkan ringkasan file yang diubah, hasil uji dan cakupan integrasi.
