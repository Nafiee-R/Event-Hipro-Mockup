import { Client } from '@libsql/client';

/**
 * Seeds all 4 community-led series from Nada_Rupa_Cerita_Kolaborasi_Komunitas.pdf:
 * 1. Sound of Java (18 editions)
 * 2. Living Archive (8 editions)
 * 3. Art in Music - Sunday Soiree (4 editions)
 * 4. Stories of Malioboro (18 editions)
 * Total: 48 editions across Apr-Dec 2027, plus venues, 80/10/10 products, and Portal B business cases.
 */
export async function seedNadaRupaCeritaProgram(db: Client) {
  const now = new Date().toISOString();

  // 1. Venues required by the 4 series
  const newVenues = [
    {
      id: 'courtyard',
      name: 'Courtyard GHdD',
      description:
        'Pelataran terbuka di jantung Grand Hotel de Djokja dengan lampu temaram, akustik intim, dan proyeksi arsip kota untuk malam Sound of Java (kapasitas 60 kursi lounge).',
      photos: JSON.stringify(['/images/events/keroncong.jpg', '/images/events/halaman.jpg']),
    },
    {
      id: 'heritage-lounge',
      name: 'Heritage Lounge / Ballroom Foyer',
      description:
        'Ruang cinema & supper club berarsitektur 1911 untuk pemutaran film dokumenter, bincang sutradara, dan sesi potret analog (kapasitas 50 kursi).',
      photos: JSON.stringify(['/images/events/pameran-seni.jpg', '/images/events/poetry.jpg']),
    },
    {
      id: 'ballroom',
      name: 'Grand Ballroom 1911',
      description:
        'Ballroom bersejarah untuk konser orkestra kuartalan Sunday Soiree (90 menit), pameran karya di foyer, dan gala dinner empat hidangan (kapasitas 180 tamu).',
      photos: JSON.stringify(['/images/events/seni-musik.jpg', '/images/events/tari-tradisional.jpg']),
    },
    {
      id: 'kraton-malioboro',
      name: 'Poros Kraton – Malioboro (Sumbu Filosofi)',
      description:
        'Rute perjalanan pagi warisan dunia UNESCO: Lobby GHdD → andong ke Kedhaton Kraton → Alun-Alun Utara → Titik Nol → Pasar Beringharjo → Brunch di GHdD.',
      photos: JSON.stringify(['/images/events/pasar-tradisional.jpg', '/images/events/pasar-batik.jpg']),
    },
  ];

  for (const v of newVenues) {
    await db.execute({
      sql: `
        INSERT INTO venues (id, name, description, photos)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          description = excluded.description,
          photos = excluded.photos
      `,
      args: [v.id, v.name, v.description, v.photos],
    });
  }

  // 2. 4 Signature Experience Products (80/10/10 composition)
  const nrcProducts = [
    {
      id: 'prod_nrc_sound',
      sku: 'GHDD-NRC-01',
      name: 'Sound of Java · Malam Keroncong Muda & Jazz',
      core_pillar: 'Nada, Rupa & Cerita',
      description:
        'Dua set live di Courtyard di bawah lampu temaram bersama Simphony Kerontjong Moeda (SKM), Jazz Mben Senen, atau Gayam16, dengan proyeksi foto arsip kota dari IVAA, cocktail rempah, dan supper tiga hidangan.',
      duration_minutes: 150,
      inclusions:
        'Kursi lounge Courtyard, welcome cocktail/mocktail rempah & canapé, 2 set live, sesi coba cak/cuk atau gamelan 10 menit, dan Kartu Lagu bernomor 01–18 (kumpulkan 6 untuk 1 Session gratis).',
      terms:
        'Selasa ke-2 & ke-4 (Apr–Des 2027), pukul 19.00–21.30 WIB (pintu dibuka 18.30). Opsi Session Rp250.000, Session + Supper Rp650.000 (sebelum service 10% & pajak 10%), atau paket Encore Stay.',
      commercial_focus:
        '18 edisi/tahun (target 45 peserta/edisi). Bagi hasil tiket bersih 70% komunitas / 30% hotel; F&B & kamar 100% hotel. Proyeksi kontribusi base Rp100,8 jt/tahun.',
      elements: [
        { id: 'el_nrc_s1', pillar: 'Nada, Rupa & Cerita', role: 'core', description: 'Live session 2 set keroncong muda, jazz, atau gamelan kontemporer + proyeksi arsip IVAA (80%).', sort_order: 1 },
        { id: 'el_nrc_s2', pillar: 'Raga Teduh', role: 'complementary', description: 'Welcome cocktail/mocktail rempah hangat dan suasana akustik temaram Courtyard (10%).', sort_order: 2 },
        { id: 'el_nrc_s3', pillar: 'Jejak Kriya', role: 'complementary', description: 'Belajar petik cak & cuk atau menabuh gamelan 10 menit serta koleksi Kartu Lagu bernomor (10%).', sort_order: 3 },
      ],
    },
    {
      id: 'prod_nrc_archive',
      sku: 'GHDD-NRC-02',
      name: 'Living Archive · Cinema & Supper Club',
      core_pillar: 'Nada, Rupa & Cerita',
      description:
        'Malam film dokumenter dan arsip kota sebulan sekali di Heritage Lounge / Ballroom Foyer bersama Forum Film Dokumenter (FFD), Ruang MES 56 (Afdruk 56), dan IVAA. Menonton, diskusi pembuat karya, lalu makan malam bersama.',
      duration_minutes: 150,
      inclusions:
        'Tiket pemutaran 45 menit (bersubtitle Inggris), bincang sutradara/kurator 20–30 menit, minuman & kudapan (atau supper 2 hidangan untuk paket Cinema & Supper). Add-on Potret 1911 hitam-putih analog Rp300.000.',
      terms:
        'Rabu pertama setiap bulan (Mei–Des 2027), pukul 19.00–21.30 WIB (registrasi 18.30). Tersedia Archive Pass Rp1,4 jt untuk 4 edisi.',
      commercial_focus:
        '8 edisi/tahun (target 40 peserta/edisi). Proyeksi kontribusi base Rp24,7 jt/tahun (Rp3,09 jt/edisi).',
      elements: [
        { id: 'el_nrc_a1', pillar: 'Nada, Rupa & Cerita', role: 'core', description: 'Pemutaran film dokumenter pilihan FFD, kurasi foto MES 56, dan arsip visual IVAA (80%).', sort_order: 1 },
        { id: 'el_nrc_a2', pillar: 'Jejak Kriya', role: 'complementary', description: 'Proses cetak foto analog hitam-putih Potret 1911 oleh unit Afdruk 56 (10%).', sort_order: 2 },
        { id: 'el_nrc_a3', pillar: 'Raga Teduh', role: 'complementary', description: 'Supper club dua hidangan hangat dan dialog intim berkapasitas 50 kursi (10%).', sort_order: 3 },
      ],
    },
    {
      id: 'prod_nrc_music',
      sku: 'GHDD-NRC-03',
      name: 'Art in Music · Sunday Soirée',
      core_pillar: 'Nada, Rupa & Cerita',
      description:
        'Konser kuartalan berdurasi 90 menit di Grand Ballroom 1911 yang dirancang sebagai malam penuh: pameran karya MES 56 & IVAA di foyer, gala dinner empat hidangan, konser headliner Kraton/Keroncong/Jazz, dan temu musisi.',
      duration_minutes: 240,
      inclusions:
        'Akses pameran foyer, welcome drink, konser 90 menit, program book dua bahasa bernomor, dan temu musisi (plus Gala Dinner 4 hidangan & meja depan untuk tiket Concert + Gala).',
      terms:
        '4 edisi Minggu malam (20 Jun, 15 Agu, 3 Okt, 12 Des 2027), pukul 17.30–21.30 WIB. Tiket Concert Rp500.000, Concert + Gala Rp1.250.000, Meja Gala 8 orang (korporat), dan paket Encore Stay.',
      commercial_focus:
        '4 edisi/tahun (kapasitas 180, target 100 peserta, titik impas 85 peserta). Proyeksi kontribusi base Rp64,3 jt/tahun (Rp16,07 jt/edisi).',
      elements: [
        { id: 'el_nrc_m1', pillar: 'Nada, Rupa & Cerita', role: 'core', description: 'Konser 90 menit Yogyakarta Royal Orchestra / SKM / Jazz Jogja & pameran seni di foyer (80%).', sort_order: 1 },
        { id: 'el_nrc_m2', pillar: 'Jejak Kriya', role: 'complementary', description: 'Kurasi sejarah repertoar Kraton dalam program book dua bahasa bernomor (10%).', sort_order: 2 },
        { id: 'el_nrc_m3', pillar: 'Raga Teduh', role: 'complementary', description: 'Jamuan gala empat hidangan dan mengisi malam Minggu tenang lewat paket Encore Stay (10%).', sort_order: 3 },
      ],
    },
    {
      id: 'prod_nrc_malioboro',
      sku: 'GHDD-NRC-04',
      name: 'Stories of Malioboro · Sumbu Filosofi',
      core_pillar: 'Jejak Kriya',
      description:
        'Jalan pagi menyusuri Sumbu Filosofi (Warisan Dunia UNESCO) dari Kraton ke Malioboro bersama pemandu Jogja Walking Tour (divalidasi Jogja Heritage Society), naik andong dari lobby GHdD, cicip jamu & jajan Beringharjo, hingga brunch di GHdD.',
      duration_minutes: 300,
      inclusions:
        'Andong dari lobby GHdD ke Kraton, tiket masuk Kedhaton Kraton, pemandu dua bahasa (edisi Minggu ke-3 berbahasa Inggris), jamu & jajan pasar Beringharjo, Kartu Pos 1911 dikirim dari Kantor Pos Titik Nol, dan Brunch di restoran GHdD.',
      terms:
        'Minggu ke-1 & ke-3 (Apr–Des 2027), pukul 07.30–12.30 WIB. Grup maks 10 orang (target 14 peserta dalam 2 grup). Journey + Brunch Rp450.000, Private Journey (maks 4 org) Rp2.400.000, atau Weekend Stay.',
      commercial_focus:
        '18 edisi/tahun. Proyeksi kontribusi base Rp61,9 jt/tahun (Rp3,44 jt/edisi), termasuk 3 room night paket Sabtu malam.',
      elements: [
        { id: 'el_nrc_j1', pillar: 'Jejak Kriya', role: 'core', description: 'Perjalanan 2,5 km di poros Sumbu Filosofi UNESCO & validasi narasi Jogja Heritage Society (80%).', sort_order: 1 },
        { id: 'el_nrc_j2', pillar: 'Raga Teduh', role: 'complementary', description: 'Jalan pagi pukul 07.30, cicip jamu tradisional, dan brunch sehat di restoran GHdD (10%).', sort_order: 2 },
        { id: 'el_nrc_j3', pillar: 'Nada, Rupa & Cerita', role: 'complementary', description: 'Pemandu bercerita dua bahasa & menulis Kartu Pos 1911 bergambar arsip Malioboro (10%).', sort_order: 3 },
      ],
    },
  ];

  for (const p of nrcProducts) {
    await db.execute({
      sql: `
        INSERT INTO experience_products (id, sku, name, core_pillar, description, duration_minutes, inclusions, terms, commercial_focus, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          description = excluded.description,
          inclusions = excluded.inclusions,
          terms = excluded.terms,
          commercial_focus = excluded.commercial_focus
      `,
      args: [p.id, p.sku, p.name, p.core_pillar, p.description, p.duration_minutes, p.inclusions, p.terms, p.commercial_focus, now],
    });
    for (const el of p.elements) {
      await db.execute({
        sql: `
          INSERT INTO experience_elements (id, product_id, pillar, role, description, sort_order)
          VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO NOTHING
        `,
        args: [el.id, p.id, el.pillar, el.role, el.description, el.sort_order],
      });
    }
  }

  // 3. Generate all 48 scheduled 2027 editions from Page 19 of the PDF
  const soundDates = [
    '2027-04-13', '2027-04-27', '2027-05-11', '2027-05-25', '2027-06-08', '2027-06-22',
    '2027-07-13', '2027-07-27', '2027-08-10', '2027-08-24', '2027-09-14', '2027-09-28',
    '2027-10-12', '2027-10-26', '2027-11-09', '2027-11-23', '2027-12-14', '2027-12-28',
  ];
  const soundVariants = [
    { label: 'Keroncong Muda', performer: 'Simphony Kerontjong Moeda (SKM)', cover: '/images/events/keroncong.jpg' },
    { label: 'Keroncong Meets Jazz', performer: 'SKM × Komunitas Jazz Jogja (Jazz Mben Senen)', cover: '/images/events/seni-musik.jpg' },
    { label: 'Gamelan Kontemporer', performer: 'Komunitas Gayam16 × IVAA', cover: '/images/events/gamelan.jpg' },
  ];

  for (let idx = 0; idx < soundDates.length; idx++) {
    const d = soundDates[idx];
    const edNum = String(idx + 1).padStart(2, '0');
    const variant = soundVariants[idx % soundVariants.length];
    const id = `ev_nrc_sound_${edNum}`;
    const slug = `sound-of-java-edisi-${edNum}-${d}`;
    await db.execute({
      sql: `
        INSERT INTO events (
          id, slug, title, category, description, venue_id, starts_at, ends_at,
          publication_status, featured_slot, cover_url, cover_alt, price_idr,
          admission_mode, attendance_note, is_demo, version, created_at, updated_at, product_id, capacity
        )
        VALUES (?, ?, ?, 'Musik', ?, 'courtyard', ?, ?, 'published', ?, ?, ?, 250000, 'walk_in', ?, 1, 1, ?, ?, 'prod_nrc_sound', 60)
        ON CONFLICT(id) DO UPDATE SET cover_url = excluded.cover_url
      `,
      args: [
        id,
        slug,
        `Sound of Java #${edNum}: ${variant.label}`,
        `Edisi ke-${edNum} di Courtyard GHdD bersama ${variant.performer} dengan proyeksi foto arsip IVAA. Termasuk welcome cocktail/mocktail rempah, sesi coba alat musik 10 menit, dan Kartu Lagu bernomor #${edNum}.`,
        `${d}T19:00:00+07:00`,
        `${d}T21:30:00+07:00`,
        idx === 0 ? 1 : null,
        variant.cover,
        'Malam keroncong muda dan jazz di Courtyard GHdD',
        'Pintu dibuka 18.30 WIB. Opsi Session Rp250.000 atau Session + Supper Rp650.000 (sebelum service & pajak).',
        now,
        now,
      ],
    });
    await db.execute({
      sql: `INSERT INTO performers (id, event_id, name, bio, sort_order) VALUES (?, ?, ?, ?, 1) ON CONFLICT(id) DO NOTHING`,
      args: [`perf_sound_${edNum}`, id, variant.performer, 'Kolaborator komunitas musik Yogyakarta · Skema bagi hasil 70% tiket bersih untuk komunitas.'],
    });
  }

  const archiveDates = [
    '2027-05-05', '2027-06-02', '2027-07-07', '2027-08-04',
    '2027-09-01', '2027-10-06', '2027-11-03', '2027-12-01',
  ];
  const archiveCurators = [
    'Forum Film Dokumenter (FFD)',
    'Ruang MES 56 (Unit Afdruk 56)',
    'Indonesian Visual Art Archive (IVAA)',
  ];

  for (let idx = 0; idx < archiveDates.length; idx++) {
    const d = archiveDates[idx];
    const edNum = String(idx + 1).padStart(2, '0');
    const curator = archiveCurators[idx % archiveCurators.length];
    const isNov = d.startsWith('2027-11');
    const id = `ev_nrc_archive_${edNum}`;
    const slug = `living-archive-edisi-${edNum}-${d}`;
    await db.execute({
      sql: `
        INSERT INTO events (
          id, slug, title, category, description, venue_id, starts_at, ends_at,
          publication_status, featured_slot, cover_url, cover_alt, price_idr,
          admission_mode, attendance_note, is_demo, version, created_at, updated_at, product_id, capacity
        )
        VALUES (?, ?, ?, 'Budaya', ?, 'heritage-lounge', ?, ?, 'published', NULL, ?, ?, 150000, 'walk_in', ?, 1, 1, ?, ?, 'prod_nrc_archive', 50)
        ON CONFLICT(id) DO UPDATE SET cover_url = excluded.cover_url
      `,
      args: [
        id,
        slug,
        `Living Archive #${edNum}${isNov ? ' (Edisi Khusus Pra-FFD)' : ''}`,
        `Malam film dokumenter & arsip kota bersama ${curator}. Pemutaran 45 menit (bersubtitle Inggris), bincang sutradara, opsi Supper dua hidangan, dan add-on Potret 1911 analog hitam-putih.`,
        `${d}T19:00:00+07:00`,
        `${d}T21:30:00+07:00`,
        idx % 2 === 0 ? '/images/events/pameran-seni.jpg' : '/images/events/poetry.jpg',
        'Pemutaran film arsip & supper club di Heritage Lounge GHdD',
        'Registrasi 18.30 WIB. Screening Rp150.000, Cinema & Supper Rp400.000, Add-on Potret 1911 Rp300.000.',
        now,
        now,
      ],
    });
    await db.execute({
      sql: `INSERT INTO performers (id, event_id, name, bio, sort_order) VALUES (?, ?, ?, ?, 1) ON CONFLICT(id) DO NOTHING`,
      args: [`perf_arch_${edNum}`, id, curator, 'Kurator & kolektif film/foto/arsip kontemporer Yogyakarta.'],
    });
  }

  const artInMusicEditions = [
    { date: '2027-06-20', title: 'Art in Music #01: Hari Musik Dunia', headliner: 'Yogyakarta Royal Orchestra (KHP Kridhamardawa)', cover: '/images/events/pentas-seni.jpg' },
    { date: '2027-08-15', title: 'Art in Music #02: Menjelang HUT RI', headliner: 'Orkestra Keroncong Simphony Kerontjong Moeda', cover: '/images/events/tari-tradisional.jpg' },
    { date: '2027-10-03', title: 'Art in Music #03: Pekan HUT Kota Yogyakarta', headliner: 'Komunitas Jazz Jogja (Big Ensemble)', cover: '/images/events/sinden.jpg' },
    { date: '2027-12-12', title: 'Art in Music #04: Soirée Akhir Tahun', headliner: 'Kolaborasi YRO × SKM × Komunitas Jazz Jogja', cover: '/images/events/seni-musik.jpg' },
  ];

  for (let idx = 0; idx < artInMusicEditions.length; idx++) {
    const ed = artInMusicEditions[idx];
    const edNum = String(idx + 1).padStart(2, '0');
    const id = `ev_nrc_music_${edNum}`;
    const slug = `art-in-music-edisi-${edNum}-${ed.date}`;
    await db.execute({
      sql: `
        INSERT INTO events (
          id, slug, title, category, description, venue_id, starts_at, ends_at,
          publication_status, featured_slot, cover_url, cover_alt, price_idr,
          admission_mode, attendance_note, is_demo, version, created_at, updated_at, product_id, capacity
        )
        VALUES (?, ?, ?, 'Musik', ?, 'ballroom', ?, ?, 'published', NULL, ?, ?, 500000, 'walk_in', ?, 1, 1, ?, ?, 'prod_nrc_music', 180)
        ON CONFLICT(id) DO UPDATE SET cover_url = excluded.cover_url
      `,
      args: [
        id,
        slug,
        ed.title,
        `Sunday Soirée di Grand Ballroom 1911 bersama ${ed.headliner}, dilengkapi pameran karya Ruang MES 56 & IVAA di foyer, Gala Dinner empat hidangan, program book dua bahasa bernomor, dan temu musisi.`,
        `${ed.date}T17:30:00+07:00`,
        `${ed.date}T21:30:00+07:00`,
        ed.cover,
        'Konser Sunday Soiree di Grand Ballroom GHdD',
        'Foyer dibuka 17.30 WIB, Gala 18.30, Konser 19.30. Concert Rp500.000, Concert + Gala Rp1.250.000.',
        now,
        now,
      ],
    });
    await db.execute({
      sql: `INSERT INTO performers (id, event_id, name, bio, sort_order) VALUES (?, ?, ?, ?, 1) ON CONFLICT(id) DO NOTHING`,
      args: [`perf_music_${edNum}`, id, ed.headliner, 'Headliner konser kuartalan Sunday Soirée · Foyer dikurasi oleh Ruang MES 56 & IVAA.'],
    });
  }

  const storiesDates = [
    '2027-04-04', '2027-04-18', '2027-05-02', '2027-05-16', '2027-06-06', '2027-06-20',
    '2027-07-04', '2027-07-18', '2027-08-01', '2027-08-15', '2027-09-05', '2027-09-19',
    '2027-10-03', '2027-10-17', '2027-11-07', '2027-11-21', '2027-12-05', '2027-12-19',
  ];

  for (let idx = 0; idx < storiesDates.length; idx++) {
    const d = storiesDates[idx];
    const edNum = String(idx + 1).padStart(2, '0');
    const isEnglishEdition = idx % 2 === 1; // Minggu ke-3 berbahasa Inggris
    const id = `ev_nrc_malioboro_${edNum}`;
    const slug = `stories-of-malioboro-edisi-${edNum}-${d}`;
    await db.execute({
      sql: `
        INSERT INTO events (
          id, slug, title, category, description, venue_id, starts_at, ends_at,
          publication_status, featured_slot, cover_url, cover_alt, price_idr,
          admission_mode, attendance_note, is_demo, version, created_at, updated_at, product_id, capacity
        )
        VALUES (?, ?, ?, 'Budaya', ?, 'kraton-malioboro', ?, ?, 'published', NULL, ?, ?, 450000, 'walk_in', ?, 1, 1, ?, ?, 'prod_nrc_malioboro', 20)
        ON CONFLICT(id) DO UPDATE SET cover_url = excluded.cover_url
      `,
      args: [
        id,
        slug,
        `Stories of Malioboro #${edNum}${isEnglishEdition ? ' (English Edition)' : ''}`,
        `Perjalanan pagi menyusuri Sumbu Filosofi UNESCO bersama Jogja Walking Tour & kusir andong Malioboro (narasi divalidasi Jogja Heritage Society). Termasuk andong dari GHdD ke Kraton, tiket Kedhaton, jamu & jajan Beringharjo, Kartu Pos 1911, dan Brunch di GHdD.`,
        `${d}T07:30:00+07:00`,
        `${d}T12:30:00+07:00`,
        idx % 2 === 0 ? '/images/events/pasar-tradisional.jpg' : '/images/events/halaman.jpg',
        'Perjalanan pagi Sumbu Filosofi Kraton ke Malioboro',
        'Kumpul di lobby GHdD pukul 07.30 WIB. Journey + Brunch Rp450.000 atau Private Journey (maks 4 org) Rp2.400.000.',
        now,
        now,
      ],
    });
    await db.execute({
      sql: `INSERT INTO performers (id, event_id, name, bio, sort_order) VALUES (?, ?, ?, ?, 1) ON CONFLICT(id) DO NOTHING`,
      args: [`perf_mal_${edNum}`, id, 'Jogja Walking Tour × Jogja Heritage Society', 'Pemandu dua bahasa bersertifikasi & validasi narasi Sumbu Filosofi UNESCO.'],
    });
  }

  // 4. Portal B Business Cases from Page 17 Cost-Benefit Analysis
  const nrcBusinessCases = [
    {
      id: 'bc_nrc_base',
      hotel_id: 'ghdd',
      scenario_name: 'Nada, Rupa & Cerita 2027 · Base (48 Edisi)',
      capex_idr: 0,
      annual_revenue_proj_idr: 731000000,
      annual_cost_proj_idr: 479300000,
      margin_pct: 34.4,
      payback_months: 1,
      roi_pct: 100,
      assumptions:
        '48 edisi (Sound of Java 18, Living Archive 8, Art in Music 4, Stories of Malioboro 18). Tiket bersih 70% komunitas (Rp262 jt/thn) / 30% hotel; F&B (61,8% cost) & kamar (30% ADR) 100% hotel. Tanpa kamar: Rp105,2 jt/thn.',
      source_note: 'Deck Nada, Rupa & Cerita · Kolaborasi Komunitas (Kelompok 6 ALP, Des 2026) · LK HIPRO TW3 2026',
      data_label: 'Proyeksi',
    },
    {
      id: 'bc_nrc_konservatif',
      hotel_id: 'ghdd',
      scenario_name: 'Nada, Rupa & Cerita 2027 · Konservatif (50% Peserta)',
      capex_idr: 0,
      annual_revenue_proj_idr: 365500000,
      annual_cost_proj_idr: 314000000,
      margin_pct: 14.1,
      payback_months: 2,
      roi_pct: 45,
      assumptions:
        'Asumsi 50% target peserta (Sound 23, Archive 20, Art in Music 50, Stories 7). Art in Music di bawah BEP 85 peserta (-Rp2,56 jt/edisi) butuh sponsor H-14.',
      source_note: 'Sensitivity Analysis · Deck Nada, Rupa & Cerita Hal. 17',
      data_label: 'Asumsi',
    },
    {
      id: 'bc_nrc_optimis',
      hotel_id: 'ghdd',
      scenario_name: 'Nada, Rupa & Cerita 2027 · Optimis (150% Peserta)',
      capex_idr: 0,
      annual_revenue_proj_idr: 1096500000,
      annual_cost_proj_idr: 644700000,
      margin_pct: 41.2,
      payback_months: 1,
      roi_pct: 165,
      assumptions:
        'Asumsi 150% target peserta (Sound 68, Archive 60, Art in Music 150, Stories 21) dengan konversi supper/gala ≥35–40% dan paket Encore/Weekend Stay.',
      source_note: 'Sensitivity Analysis · Deck Nada, Rupa & Cerita Hal. 17',
      data_label: 'Proyeksi',
    },
  ];

  for (const bc of nrcBusinessCases) {
    await db.execute({
      sql: `
        INSERT INTO business_cases (
          id, hotel_id, scenario_name, capex_idr, annual_revenue_proj_idr,
          annual_cost_proj_idr, margin_pct, payback_months, roi_pct,
          assumptions, source_note, data_label
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          annual_revenue_proj_idr = excluded.annual_revenue_proj_idr,
          annual_cost_proj_idr = excluded.annual_cost_proj_idr,
          assumptions = excluded.assumptions
      `,
      args: [
        bc.id,
        bc.hotel_id,
        bc.scenario_name,
        bc.capex_idr,
        bc.annual_revenue_proj_idr,
        bc.annual_cost_proj_idr,
        bc.margin_pct,
        bc.payback_months,
        bc.roi_pct,
        bc.assumptions,
        bc.source_note,
        bc.data_label,
      ],
    });
  }

  // 5. Ensure all core events, core venues, and stories also use the real JPG photos in any environment (including Vercel/Turso)
  const coreEventCovers: [string, string][] = [
    ['ev_keroncong_beranda', '/images/events/keroncong.jpg'],
    ['ev_meja_rasa', '/images/events/fine-dining.jpg'],
    ['ev_senses_djogja', '/images/events/wellness.jpg'],
    ['ev_salon_1911', '/images/events/pentas-seni.jpg'],
    ['ev_sudirman_journey', '/images/events/halaman.jpg'],
    ['ev_batik_motif', '/images/events/membatik.jpg'],
    ['ev_piano_senja', '/images/events/seni-musik.jpg'],
    ['ev_draft_cetak_daun', '/images/events/membatik-2.jpg'],
    ['ev_rempah_jawa', '/images/events/fine-dining-2.jpg'],
    ['ev_kain_lurik', '/images/events/pasar-batik.jpg'],
    ['ev_sketsa_beranda', '/images/events/kelas-melukis.jpg'],
    ['ev_musik_tahun_baru', '/images/events/sinden.jpg'],
  ];
  for (const [id, url] of coreEventCovers) {
    await db.execute({ sql: 'UPDATE events SET cover_url = ? WHERE id = ?', args: [url, id] });
  }

  const coreVenuePhotos: [string, string[]][] = [
    ['beranda', ['/images/events/halaman.jpg', '/images/events/santai.jpg']],
    ['ruang-jamuan', ['/images/events/fine-dining.jpg', '/images/events/fine-dining-2.jpg']],
    ['pendopo', ['/images/events/pentas-seni.jpg', '/images/events/gamelan.jpg']],
  ];
  for (const [id, photos] of coreVenuePhotos) {
    await db.execute({ sql: 'UPDATE venues SET photos = ? WHERE id = ?', args: [JSON.stringify(photos), id] });
  }

  await db.execute({ sql: 'UPDATE stories SET cover_url = ? WHERE id = ?', args: ['/images/events/healthy.jpg', 'st_2'] });
}
