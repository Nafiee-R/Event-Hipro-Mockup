import { Client } from '@libsql/client';
import { seedNadaRupaCeritaProgram } from './nadaRupaSeed';

/**
 * Seeds additive Portal A (GHdD Experience) & Portal B (HIPRO Transformation Hub)
 * data idempotently so existing events, venues, and admin accounts remain intact.
 */
export async function seedHiproAndExperienceData(db: Client) {
  const now = new Date().toISOString();

  // 1. Ensure 4 internal roles per Master Project Brief Section 8 + migrate legacy role names
  // Password for all demo accounts: 'AdminDjokja2027!' (same bcrypt hash as INITIAL_ADMIN)
  const demoPasswordHash = '$2a$10$v.wH6VqBF9nPWJzvKZG53.g0Q0IvxM7iYTItfjytDZxfW2l94pLIC';

  // Migrate any legacy role strings if present in existing DB
  await db.execute(`UPDATE admins SET role = 'super_admin' WHERE role = 'admin'`);
  await db.execute(`UPDATE admins SET role = 'hipro_management' WHERE role = 'director_analytics'`);
  await db.execute(`UPDATE admins SET role = 'hotel_gm' WHERE role = 'management_analytics'`);

  const staffUsers = [
    {
      id: 'staff_super_admin',
      email: 'superadmin@hipro.id',
      name: 'HIPRO Super Admin (Blueprint Creator)',
      role: 'super_admin',
      assigned_hotel_id: null,
      permissions: 'experience.manage,system.admin,blueprint.manage,portfolio.read,portfolio.approve',
    },
    {
      id: 'staff_hipro_mgmt',
      email: 'management@hipro.id',
      name: 'HIPRO Management (Executive)',
      role: 'hipro_management',
      assigned_hotel_id: null,
      permissions: 'portfolio.read,portfolio.approve',
    },
    {
      id: 'staff_gm_ghdd',
      email: 'gm.ghdd@hipro.id',
      name: 'General Manager · Grand Hotel de Djokja (Pilot)',
      role: 'hotel_gm',
      assigned_hotel_id: 'ghdd',
      permissions: 'experience.manage,hotel.write,hotel.submit',
    },
    {
      id: 'staff_team_ghdd',
      email: 'team.ghdd@hipro.id',
      name: 'Dept Team (F&B & Ops) · Grand Hotel de Djokja',
      role: 'hotel_team',
      assigned_hotel_id: 'ghdd',
      permissions: 'hotel.dept_update,evidence.upload',
    },
    {
      id: 'staff_gm_merusaka',
      email: 'gm.merusaka@hipro.id',
      name: 'General Manager · Merusaka Nusa Dua',
      role: 'hotel_gm',
      assigned_hotel_id: 'merusaka',
      permissions: 'hotel.write,hotel.submit',
    },
  ];

  for (const u of staffUsers) {
    await db.execute({
      sql: `
        INSERT INTO admins (id, email, password_hash, name, role, assigned_hotel_id, permissions, active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
        ON CONFLICT(email) DO UPDATE SET
          role = excluded.role,
          assigned_hotel_id = excluded.assigned_hotel_id,
          permissions = excluded.permissions
      `,
      args: [u.id, u.email, demoPasswordHash, u.name, u.role, u.assigned_hotel_id, u.permissions, now],
    });
  }

  // 2. Seed 3 Core Experience Products (80/10/10 Pedoman)
  const products = [
    {
      id: 'prod_wel_01',
      sku: 'GHDD-WEL-01',
      name: 'The Senses of Djogja',
      core_pillar: 'Raga Teduh',
      description: 'Pengalaman kebugaran sadar (mindful movement) di taman heritage berpadu dengan soundscape gamelan lembut dan sesi cicip jamu tradisional.',
      duration_minutes: 90,
      inclusions: 'Sesi pemandu Raga Teduh, matras & handuk hangat, sajian jamu racikan keraton, dan akses taman senja.',
      terms: 'Disarankan hadir 15 menit sebelum sesi. Pembatalan maksimal H-1.',
      commercial_focus: 'Tiket pengalaman, pembelian tambahan F&B sehat, dan seri wellness.',
      elements: [
        { id: 'el_wel_1', pillar: 'Raga Teduh', role: 'core', description: 'Mindful movement & olah napas di ruang terbuka heritage (80%).', sort_order: 1 },
        { id: 'el_wel_2', pillar: 'Nada, Rupa & Cerita', role: 'complementary', description: 'Alunan gamelan lembut sebagai soundscape meditatif (10%).', sort_order: 2 },
        { id: 'el_wel_3', pillar: 'Jejak Kriya', role: 'complementary', description: 'Penjelasan bahan & tradisi racik jamu disertai sesi cicip (10%).', sort_order: 3 },
      ],
    },
    {
      id: 'prod_art_01',
      sku: 'GHDD-ART-01',
      name: '1911 Cultural Salon',
      core_pillar: 'Nada, Rupa & Cerita',
      description: 'Pagelaran seni intim bergaya salon 1911 yang memadukan musik, narasi sejarah instrumen, dan jamu sambutan.',
      duration_minutes: 120,
      inclusions: 'Kursi pertunjukan intim, jamu sambutan 1911, kurasi cerita instrumen, dan kudapan heritage.',
      terms: 'Berlaku untuk tamu menginap maupun pengunjung umum. Tempat terbatas per sesi.',
      commercial_focus: 'Tiket pertunjukan, pemesanan meja jamuan, F&B, dan potensi sponsor.',
      elements: [
        { id: 'el_art_1', pillar: 'Nada, Rupa & Cerita', role: 'core', description: 'Pagelaran musik & seni intim berlatar arsitektur 1911 (80%).', sort_order: 1 },
        { id: 'el_art_2', pillar: 'Raga Teduh', role: 'complementary', description: 'Mindful listening & sajian jamu sambutan hangat (10%).', sort_order: 2 },
        { id: 'el_art_3', pillar: 'Jejak Kriya', role: 'complementary', description: 'Interpretasi bahan, teknik, atau sejarah instrumen tradisional (10%).', sort_order: 3 },
      ],
    },
    {
      id: 'prod_her_01',
      sku: 'GHDD-HER-01',
      name: 'The Sudirman Heritage Journey',
      core_pillar: 'Jejak Kriya',
      description: 'Perjalanan belajar terpandu menyusuri jejak kriya, arsip arsitektur Sudirman-Malioboro, serta jeda minuman heritage.',
      duration_minutes: 105,
      inclusions: 'Pemandu arsip & kriya, booklet peta jejak, jeda minuman heritage, dan suvenir kartu pos arsip.',
      terms: 'Cocok untuk individu, keluarga, maupun rombongan kampus/korporat.',
      commercial_focus: 'Paket sekolah/kampus, F&B pendamping, dan kunjungan berulang institusi.',
      elements: [
        { id: 'el_her_1', pillar: 'Jejak Kriya', role: 'core', description: 'Perjalanan belajar terpandu kriya dan arsitektur kolonial-Jawa (80%).', sort_order: 1 },
        { id: 'el_her_2', pillar: 'Nada, Rupa & Cerita', role: 'complementary', description: 'Interpretasi arsip lewat narasi visual dan rekaman suara sejarah (10%).', sort_order: 2 },
        { id: 'el_her_3', pillar: 'Raga Teduh', role: 'complementary', description: 'Jeda tenang dengan jamu atau minuman heritage khas Djokja (10%).', sort_order: 3 },
      ],
    },
  ];

  for (const p of products) {
    await db.execute({
      sql: `
        INSERT INTO experience_products (id, sku, name, core_pillar, description, duration_minutes, inclusions, terms, commercial_focus, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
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

  // Link existing events to experience products if not yet linked (preserving all existing IDs & slugs!)
  await db.execute({ sql: `UPDATE events SET product_id = 'prod_art_01', capacity = 30 WHERE id = 'ev_keroncong_beranda' AND product_id IS NULL`, args: [] });
  await db.execute({ sql: `UPDATE events SET product_id = 'prod_art_01', capacity = 24 WHERE id = 'ev_meja_rasa' AND product_id IS NULL`, args: [] });
  await db.execute({ sql: `UPDATE events SET product_id = 'prod_her_01', capacity = 25 WHERE id = 'ev_batik_motif' AND product_id IS NULL`, args: [] });

  // Seed 3 additional demo sessions specifically for the 3 flagship products if not present
  const flagshipSessions = [
    {
      id: 'ev_senses_djogja',
      slug: 'the-senses-of-djogja-demo',
      title: 'The Senses of Djogja (Demo)',
      category: 'Wellness',
      description: 'Sesi pagi Raga Teduh bersama pemandu olah napas di selasar Beranda, diiringi gamelan lembut dan sesi cicip jamu tradisional.',
      venue_id: 'beranda',
      starts_at: '2027-03-06T07:00:00+07:00',
      ends_at: '2027-03-06T08:30:00+07:00',
      publication_status: 'published',
      featured_slot: 1,
      cover_url: '/images/events/keroncong.svg',
      cover_alt: 'Suasana pagi Raga Teduh di Beranda Grand Hotel De Djokja',
      price_idr: 175000,
      admission_mode: 'walk_in',
      attendance_note: 'Demo · Termasuk matras dan jamu racikan.',
      product_id: 'prod_wel_01',
      capacity: 20,
    },
    {
      id: 'ev_salon_1911',
      slug: '1911-cultural-salon-demo',
      title: '1911 Cultural Salon (Demo)',
      category: 'Musik',
      description: 'Pagelaran salon intim 1911 dengan kurasi instrumen klasik, jamu sambutan, dan diskusi sejarah seni Yogyakarta.',
      venue_id: 'pendopo',
      starts_at: '2027-03-20T19:00:00+07:00',
      ends_at: '2027-03-20T21:00:00+07:00',
      publication_status: 'published',
      featured_slot: null,
      cover_url: '/images/events/meja-rasa.svg',
      cover_alt: '1911 Cultural Salon di Pendopo Grand Hotel De Djokja',
      price_idr: 250000,
      admission_mode: 'walk_in',
      attendance_note: 'Demo · Tempat duduk terbatas 24 kursi.',
      product_id: 'prod_art_01',
      capacity: 24,
    },
    {
      id: 'ev_sudirman_journey',
      slug: 'the-sudirman-heritage-journey-demo',
      title: 'The Sudirman Heritage Journey (Demo)',
      category: 'Budaya',
      description: 'Tur terpandu menyusuri arsip bersejarah kawasan Sudirman–Malioboro dan kriya arsitektur hotel, ditutup jeda minuman heritage.',
      venue_id: 'ruang-jamuan',
      starts_at: '2027-04-10T15:30:00+07:00',
      ends_at: '2027-04-10T17:15:00+07:00',
      publication_status: 'published',
      featured_slot: null,
      cover_url: '/images/events/keroncong.svg',
      cover_alt: 'Perjalanan arsip dan kriya The Sudirman Heritage Journey',
      price_idr: 150000,
      admission_mode: 'walk_in',
      attendance_note: 'Demo · Tersedia paket rombongan kampus & korporat.',
      product_id: 'prod_her_01',
      capacity: 25,
    },
  ];

  for (const s of flagshipSessions) {
    await db.execute({
      sql: `
        INSERT INTO events (
          id, slug, title, category, description, venue_id, starts_at, ends_at,
          publication_status, featured_slot, cover_url, cover_alt, price_idr,
          admission_mode, attendance_note, is_demo, version, created_at, updated_at, product_id, capacity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [
        s.id, s.slug, s.title, s.category, s.description, s.venue_id,
        s.starts_at, s.ends_at, s.publication_status, s.featured_slot,
        s.cover_url, s.cover_alt, s.price_idr, s.admission_mode,
        s.attendance_note, now, now, s.product_id, s.capacity,
      ],
    });
  }

  // 3. Seed Demo Customer for 1911 Circle
  await db.execute({
    sql: `
      INSERT INTO customers (id, email, name, phone, circle_tier, circle_status, consent_marketing, created_at)
      VALUES ('cust_demo_1', 'tamu.circle@djokja.id', 'Raden Ayu Larasati (Demo)', '+6281234567890', '1911 Circle Heritage', 'active', 1, ?)
      ON CONFLICT(id) DO NOTHING
    `,
    args: [now],
  });

  // 4. Seed Stories
  const stories = [
    {
      id: 'st_1',
      slug: 'menjaga-nyala-1911-di-malioboro',
      title: 'Menjaga Nyala 1911 di Jantung Malioboro',
      category: 'Heritage Story',
      excerpt: 'Menelusuri bagaimana arsitektur beranda dan pendopo kayu jati Grand Hotel De Djokja menjadi panggung hidup kebudayaan.',
      content: 'Sejak awal berdirinya pada 1911, kawasan ini menjadi titik temu para seniman, pelancong, dan pencinta kuliner Nusantara. Melalui program Djogja Living Culture 2027, ruang-ruang bersejarah tersebut tidak lagi sekadar dipandang, melainkan dialami secara langsung melalui tiga pilar: Raga Teduh, Nada Rupa & Cerita, serta Jejak Kriya.',
      cover_url: '/images/hero-dusk.png',
      author_name: 'Tim Kurasi Arsip GHdD',
      media_attribution: 'Arsip Visual Internal Grand Hotel De Djokja (Demo)',
      published_at: '2026-11-15T09:00:00+07:00',
    },
    {
      id: 'st_2',
      slug: 'profil-perajin-jamu-raga-teduh',
      title: 'Racikan Rempah & Raga Teduh: Profil Mitra Perajin Jamu',
      category: 'Profil Seniman & Mitra',
      excerpt: 'Mengenal lebih dekat peracik jamu tradisional yang menghadirkan keseimbangan rasa pada setiap sesi wellness pagi.',
      content: 'Setiap tetes kunyit asam dan beras kencur dalam program The Senses of Djogja diracik dari bahan segar petani lokal DIY. Pendekatan 80/10/10 memastikan tamu tidak hanya berolah napas, tetapi juga memahami filosofi tanaman obat Jawa.',
      cover_url: '/images/events/meja-rasa.svg',
      author_name: 'Kurator Wellness GHdD',
      media_attribution: 'Dokumentasi Mitra Komunitas (Demo)',
      published_at: '2026-11-20T10:00:00+07:00',
    },
  ];

  for (const st of stories) {
    await db.execute({
      sql: `
        INSERT INTO stories (id, slug, title, category, excerpt, content, cover_url, author_name, media_attribution, is_demo, published_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [st.id, st.slug, st.title, st.category, st.excerpt, st.content, st.cover_url, st.author_name, st.media_attribution, st.published_at],
    });
  }

  // 5. Seed 11 Reference Hotels from Profile HIPro_merged.pdf
  const hotels = [
    {
      id: 'ghdd',
      name: 'Grand Hotel De Djokja',
      alias: 'GHdD · Grand Inna Malioboro',
      city: 'Yogyakarta',
      category: 'Heritage City Hotel',
      positioning: 'Djogja Living Culture · Cultural & Wellness Heritage',
      room_count: 147,
      is_pilot: 1,
      gm_pic: 'GM Pilot GHdD',
      occupancy_pct: 35.2,
      budget_occupancy_pct: 39.3,
      adr_idr: 920000,
      revpar_idr: 323840,
      revenue_idr: 14200000000,
      budget_revenue_idr: 21500000000,
      gop_idr: -3940000000,
      ebitda_idr: null,
      data_coverage_pct: 78,
      diagnosis_status: 'In Progress',
      transformation_status: 'Draft',
      segment: 'Turnaround & Grow',
      segment_score_perf: 28,
      segment_score_pot: 84,
      segment_reason: 'Pilot · Occupancy 35,2% vs budget 39,3% (periode belum dikonfirmasi), GOP -Rp3,94M namun potensi budaya Malioboro tinggi.',
      data_status_label: 'Perlu validasi',
    },
    {
      id: 'merusaka',
      name: 'Merusaka Nusa Dua',
      alias: 'Merusaka',
      city: 'Bali (Nusa Dua)',
      category: 'Luxury Beach Resort',
      positioning: 'Upscale Resort & MICE Destination',
      room_count: 455,
      is_pilot: 0,
      gm_pic: 'GM Merusaka',
      occupancy_pct: 74.5,
      budget_occupancy_pct: 72.0,
      adr_idr: 2450000,
      revpar_idr: 1825250,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 60,
      diagnosis_status: 'In Progress',
      transformation_status: 'Draft',
      segment: 'Defend & Optimize',
      segment_score_perf: 82,
      segment_score_pot: 76,
      segment_reason: 'Demo · Performa okupansi kuat, fokus optimasi margin & F&B.',
      data_status_label: 'Demo',
    },
    {
      id: 'truntum-kuta',
      name: 'Truntum Kuta',
      alias: 'Grand Inna Kuta',
      city: 'Bali (Kuta)',
      category: 'Lifestyle Beachfront Hotel',
      positioning: 'Vibrant Coastal Heritage',
      room_count: 322,
      is_pilot: 0,
      gm_pic: 'PIC Truntum Kuta',
      occupancy_pct: 68.0,
      budget_occupancy_pct: 70.0,
      adr_idr: 1350000,
      revpar_idr: 918000,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 55,
      diagnosis_status: 'Not Started',
      transformation_status: 'Draft',
      segment: 'Accelerate & Scale',
      segment_score_perf: 64,
      segment_score_pot: 78,
      segment_reason: 'Demo · Potensi event tepi pantai dan repositioning pengalaman.',
      data_status_label: 'Demo',
    },
    {
      id: 'truntum-padang',
      name: 'Truntum Padang',
      alias: 'Grand Inna Padang',
      city: 'Padang',
      category: 'City & Convention Hotel',
      positioning: 'Minangkabau Hospitality Hub',
      room_count: 168,
      is_pilot: 0,
      gm_pic: 'PIC Truntum Padang',
      occupancy_pct: null,
      budget_occupancy_pct: null,
      adr_idr: null,
      revpar_idr: null,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 25,
      diagnosis_status: 'Data Missing',
      transformation_status: 'Draft',
      segment: null,
      segment_score_perf: null,
      segment_score_pot: null,
      segment_reason: 'Data P&L dan okupansi belum lengkap.',
      data_status_label: 'Belum tersedia',
    },
    {
      id: 'grand-inna-medan',
      name: 'Grand Inna Medan',
      alias: 'Dharma Deli',
      city: 'Medan',
      category: 'Heritage City Hotel',
      positioning: 'Historic Colonial Landmark Medan',
      room_count: 135,
      is_pilot: 0,
      gm_pic: 'PIC Medan',
      occupancy_pct: null,
      budget_occupancy_pct: null,
      adr_idr: null,
      revpar_idr: null,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 20,
      diagnosis_status: 'Data Missing',
      transformation_status: 'Draft',
      segment: null,
      segment_score_perf: null,
      segment_score_pot: null,
      segment_reason: 'Menunggu unggahan P&L dan profil pasar.',
      data_status_label: 'Belum tersedia',
    },
    {
      id: 'grand-inna-samudra',
      name: 'Grand Inna Samudra Beach',
      alias: 'SBH Pelabuhan Ratu',
      city: 'Sukabumi',
      category: 'Heritage Resort',
      positioning: 'Iconic Southern Coast Resort',
      room_count: 106,
      is_pilot: 0,
      gm_pic: 'PIC Samudra Beach',
      occupancy_pct: 41.0,
      budget_occupancy_pct: 50.0,
      adr_idr: 780000,
      revpar_idr: 319800,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 45,
      diagnosis_status: 'In Progress',
      transformation_status: 'Draft',
      segment: 'Stabilize & Review',
      segment_score_perf: 35,
      segment_score_pot: 48,
      segment_reason: 'Demo · Musiman akhir pekan tinggi, hari kerja rendah.',
      data_status_label: 'Demo',
    },
    {
      id: 'grand-inna-tunjungan',
      name: 'Grand Inna Tunjungan',
      alias: 'Tunjungan Surabaya',
      city: 'Surabaya',
      category: 'City Business Hotel',
      positioning: 'Central Business District Heritage',
      room_count: 120,
      is_pilot: 0,
      gm_pic: 'PIC Tunjungan',
      occupancy_pct: 62.0,
      budget_occupancy_pct: 65.0,
      adr_idr: 650000,
      revpar_idr: 403000,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 50,
      diagnosis_status: 'Not Started',
      transformation_status: 'Draft',
      segment: 'Stabilize & Review',
      segment_score_perf: 55,
      segment_score_pot: 52,
      segment_reason: 'Demo · Stabil pada segmen korporat.',
      data_status_label: 'Demo',
    },
    {
      id: 'khas-parapat',
      name: 'KHAS Parapat',
      alias: 'Parapat Lake Toba',
      city: 'Danau Toba',
      category: 'Lakeside Resort',
      positioning: 'Lake Toba Cultural Retreat',
      room_count: 95,
      is_pilot: 0,
      gm_pic: 'PIC Parapat',
      occupancy_pct: null,
      budget_occupancy_pct: null,
      adr_idr: null,
      revpar_idr: null,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 15,
      diagnosis_status: 'Data Missing',
      transformation_status: 'Draft',
      segment: null,
      segment_score_perf: null,
      segment_score_pot: null,
      segment_reason: 'Data belum tersedia.',
      data_status_label: 'Belum tersedia',
    },
    {
      id: 'inna-sindhu-beach',
      name: 'Inna Sindhu Beach',
      alias: 'Sindhu Sanur',
      city: 'Bali (Sanur)',
      category: 'Boutique Beach Hotel',
      positioning: 'Sanur Sunrise Heritage',
      room_count: 60,
      is_pilot: 0,
      gm_pic: 'PIC Sindhu',
      occupancy_pct: 66.0,
      budget_occupancy_pct: 64.0,
      adr_idr: 890000,
      revpar_idr: 587400,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 52,
      diagnosis_status: 'Not Started',
      transformation_status: 'Draft',
      segment: 'Accelerate & Scale',
      segment_score_perf: 68,
      segment_score_pot: 72,
      segment_reason: 'Demo · Potensi wellness & sunrise experience.',
      data_status_label: 'Demo',
    },
    {
      id: 'inna-tretes',
      name: 'Inna Tretes Hotel & Resort',
      alias: 'Tretes',
      city: 'Pasuruan',
      category: 'Highland Resort',
      positioning: 'Mountain Retreat & Outbound',
      room_count: 85,
      is_pilot: 0,
      gm_pic: 'PIC Tretes',
      occupancy_pct: null,
      budget_occupancy_pct: null,
      adr_idr: null,
      revpar_idr: null,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 20,
      diagnosis_status: 'Data Missing',
      transformation_status: 'Draft',
      segment: null,
      segment_score_perf: null,
      segment_score_pot: null,
      segment_reason: 'Data operasional belum diunggah.',
      data_status_label: 'Belum tersedia',
    },
    {
      id: 'inna-bali-heritage',
      name: 'Inna Bali Heritage Hotel',
      alias: 'Bali Hotel Denpasar',
      city: 'Bali (Denpasar)',
      category: 'Heritage City Hotel',
      positioning: '1927 Denpasar Heritage Landmark',
      room_count: 72,
      is_pilot: 0,
      gm_pic: 'PIC Bali Heritage',
      occupancy_pct: 48.0,
      budget_occupancy_pct: 55.0,
      adr_idr: 690000,
      revpar_idr: 331200,
      revenue_idr: null,
      budget_revenue_idr: null,
      gop_idr: null,
      ebitda_idr: null,
      data_coverage_pct: 48,
      diagnosis_status: 'In Progress',
      transformation_status: 'Draft',
      segment: 'Turnaround & Grow',
      segment_score_perf: 38,
      segment_score_pot: 74,
      segment_reason: 'Demo · Kandidat utama replikasi model Living Culture GHdD.',
      data_status_label: 'Demo',
    },
  ];

  for (const h of hotels) {
    await db.execute({
      sql: `
        INSERT INTO hotels (
          id, name, alias, city, category, positioning, room_count, is_pilot, gm_pic,
          occupancy_pct, budget_occupancy_pct, adr_idr, revpar_idr, revenue_idr, budget_revenue_idr,
          gop_idr, ebitda_idr, data_coverage_pct, diagnosis_status, transformation_status,
          segment, segment_score_perf, segment_score_pot, segment_reason, data_status_label
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [
        h.id, h.name, h.alias, h.city, h.category, h.positioning, h.room_count, h.is_pilot, h.gm_pic,
        h.occupancy_pct, h.budget_occupancy_pct, h.adr_idr, h.revpar_idr, h.revenue_idr, h.budget_revenue_idr,
        h.gop_idr, h.ebitda_idr, h.data_coverage_pct, h.diagnosis_status, h.transformation_status,
        h.segment, h.segment_score_perf, h.segment_score_pot, h.segment_reason, h.data_status_label,
      ],
    });
  }

  // 6. Seed 6-Dimension Diagnosis for GHdD Pilot (Section 5 table)
  const diagItems = [
    {
      id: 'diag_ghdd_1',
      hotel_id: 'ghdd',
      dimension: 'Financial Performance',
      question: 'Di pos mana aktual menyimpang dari budget dan berapa dampaknya pada GOP?',
      actual_value: 'GOP -Rp3,94 Miliar · Rasio biaya ~160% · Payroll 43%',
      benchmark_value: 'Budget GOP +Rp23,9 Miliar · Payroll 26%',
      gap_note: 'Periode belum dikonfirmasi; selisih GOP signifikan akibat realisasi F&B 67% & beban tetap.',
      finding: 'Realisasi F&B ~67% budget (loss ~Rp2,39 Miliar) dan payroll 43% menekan margin operasi.',
      hypothesis: 'Aktivasi pengalaman berbayar + F&B attachment meningkatkan kontribusi margin non-kamar.',
      claim_type: 'Perlu validasi',
      status: 'In Progress',
    },
    {
      id: 'diag_ghdd_2',
      hotel_id: 'ghdd',
      dimension: 'Market & Customer',
      question: 'Segmen mana yang membeli pengalaman dan dari kanal mana mereka datang?',
      actual_value: 'Domestik 87% (35.880 dari 41.139 kedatangan)',
      benchmark_value: 'Target mix pengalaman: Tamu menginap + Pengunjung Malioboro',
      gap_note: 'Definisi populasi kedatangan dan sumber kanal konversi perlu dikonfirmasi.',
      finding: 'Ketergantungan tinggi pada pasar domestik; potensi walk-in Malioboro belum tergarap optimal.',
      hypothesis: 'Pengunjung Malioboro & komunitas budaya mau membeli paket Salon/Wellness dengan harga Rp150rb–Rp250rb.',
      claim_type: 'Hipotesis',
      status: 'In Progress',
    },
    {
      id: 'diag_ghdd_3',
      hotel_id: 'ghdd',
      dimension: 'Commercial Performance',
      question: 'Apakah program menghasilkan penjualan F&B tambahan dan kontribusi positif?',
      actual_value: 'F&B avg check Rp335.725 · Covers 36.027 · Beverage ~18%',
      benchmark_value: 'Skenario peluang: 150 pengunjung × 60% × Rp150rb × 8 event/bln = Rp1,296 M/thn',
      gap_note: 'Perlu rekonsiliasi P&L vs POS dan bukti F&B attachment per peserta acara.',
      finding: 'Beverage share 18% masih berpeluang naik melalui kurasi jamu & minuman heritage saat event.',
      hypothesis: 'Setiap tiket Cultural Salon & Wellness menghasilkan minimal 60% F&B attachment.',
      claim_type: 'Asumsi',
      status: 'In Progress',
    },
    {
      id: 'diag_ghdd_4',
      hotel_id: 'ghdd',
      dimension: 'Asset Productivity',
      question: 'Kapan pool, courtyard atau ballroom paling jarang terpakai dan apakah slot tersebut layak dijual?',
      actual_value: 'Occupancy kamar 35,2% (Sep 2026: 57%); Beranda & Pendopo sering idle sore/pagi',
      benchmark_value: 'Feasibility 56% · Target utilisasi ruang publik ≥ 65%',
      gap_note: 'Catatan jam buka dan okupansi per jam untuk Beranda, Pendopo, dan Ruang Jamuan sedang dikumpulkan.',
      finding: 'Slot pagi (07.00–09.00) dan senja (17.00–20.00) di Beranda dan Pendopo belum termonetisasi.',
      hypothesis: 'Menjual slot idle Beranda & Pendopo lewat GHdD Experience menaikkan utilisasi aset tanpa CapEx besar.',
      claim_type: 'Hipotesis',
      status: 'In Progress',
    },
    {
      id: 'diag_ghdd_5',
      hotel_id: 'ghdd',
      dimension: 'Operational Efficiency',
      question: 'Bagaimana biaya energi berubah saat kamar terjual atau aktivitas berubah?',
      actual_value: 'Energi 9,7% · Rp207.000 per kamar terjual',
      benchmark_value: 'Rencana 8,7% · Rp110.000 per kamar terjual',
      gap_note: 'Periode meteran dan pembagi persentase belum dikonfirmasi.',
      finding: 'Biaya energi per kamar terjual hampir 2x rencana akibat beban dasar gedung saat okupansi rendah.',
      hypothesis: 'Klasterisasi event di ruang semi-terbuka (Beranda/Pendopo) menekan tambahan beban AC.',
      claim_type: 'Perlu validasi',
      status: 'Data Missing',
    },
    {
      id: 'diag_ghdd_6',
      hotel_id: 'ghdd',
      dimension: 'Organization & Capability',
      question: 'Apakah tim mempunyai PIC, kapasitas, dan SOP untuk menjalankan pengalaman secara konsisten?',
      actual_value: 'Tim Event & Admin aktif dengan Portal A (kelola acara & e-ticket)',
      benchmark_value: 'PIC tetap per pilar, checklist venue, SOP check-in QR',
      gap_note: 'SOP check-in QR dan koordinasi F&B perlu diuji pada sesi pilot pertama.',
      finding: 'Infrastruktur digital katalog & admin telah tersedia; perlu standarisasi serah-terima ke operasional.',
      hypothesis: 'SOP terpadu memangkas waktu persiapan ruang di bawah 45 menit per sesi.',
      claim_type: 'Hipotesis',
      status: 'In Progress',
    },
  ];

  for (const d of diagItems) {
    await db.execute({
      sql: `
        INSERT INTO diagnosis_items (id, hotel_id, dimension, question, actual_value, benchmark_value, gap_note, finding, hypothesis, claim_type, status, updated_by, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'staff_mgmt_ghdd', ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [d.id, d.hotel_id, d.dimension, d.question, d.actual_value, d.benchmark_value, d.gap_note, d.finding, d.hypothesis, d.claim_type, d.status, now],
    });
  }

  // 7. Seed Evidence Records for GHdD Pilot (Section 7 table)
  const evidences = [
    {
      id: 'evd_ghdd_1',
      hotel_id: 'ghdd',
      period: 'Periode belum dikonfirmasi (Baseline Brief)',
      category: 'Kamar',
      title: 'Occupancy Kamar vs Budget & Feasibility',
      metric_value: '35,2% (Budget 39,3% · Feasibility 56%)',
      unit: '%',
      source: 'Master Project Brief Bag. 10',
      pic: 'Management Analytics GHdD',
      claim_type: 'Perlu validasi',
      validation_status: 'Pending Review',
      notes: 'Simpan 56% sebagai benchmark rencana. Perlu rekonsiliasi dengan laporan PMS resmi.',
    },
    {
      id: 'evd_ghdd_2',
      hotel_id: 'ghdd',
      period: 'September 2026',
      category: 'Kamar',
      title: 'Occupancy September 2026',
      metric_value: '57%',
      unit: '%',
      source: 'Master Project Brief Bag. 10',
      pic: 'Management Analytics GHdD',
      claim_type: 'Perlu validasi',
      validation_status: 'Pending Review',
      notes: 'Validasi dengan laporan resmi bulanan September 2026.',
    },
    {
      id: 'evd_ghdd_3',
      hotel_id: 'ghdd',
      period: 'Periode belum dikonfirmasi',
      category: 'F&B',
      title: 'Realisasi F&B, Average Check & Covers',
      metric_value: '67% budget · Avg check Rp335.725 · Covers 36.027 · Loss Rp2,39 M',
      unit: 'IDR / %',
      source: 'Master Project Brief Bag. 10',
      pic: 'Management Analytics GHdD',
      claim_type: 'Perlu validasi',
      validation_status: 'Pending Review',
      notes: 'Periksa definisi beverage 18% dan rekonsiliasi P&L vs POS.',
    },
    {
      id: 'evd_ghdd_4',
      hotel_id: 'ghdd',
      period: 'Periode belum dikonfirmasi',
      category: 'Biaya & Laba',
      title: 'GOP, Rasio Biaya, Payroll & Energi',
      metric_value: 'GOP -Rp3,94 M (Budget +Rp23,9 M) · Biaya ~160% · Payroll 43% vs 26% · Energi Rp207rb vs Rp110rb',
      unit: 'IDR / %',
      source: 'Master Project Brief Bag. 10',
      pic: 'Management Analytics GHdD',
      claim_type: 'Perlu validasi',
      validation_status: 'Pending Review',
      notes: 'Pisahkan aktual, budget, dan rencana; konfirmasi penyebut persentase.',
    },
  ];

  for (const e of evidences) {
    await db.execute({
      sql: `
        INSERT INTO evidence_records (id, hotel_id, period, category, title, metric_value, unit, source, pic, claim_type, validation_status, notes, version, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [e.id, e.hotel_id, e.period, e.category, e.title, e.metric_value, e.unit, e.source, e.pic, e.claim_type, e.validation_status, e.notes, now],
    });
    await db.execute({
      sql: `
        INSERT INTO evidence_versions (id, evidence_id, version, metric_value, notes, changed_by, created_at)
        VALUES (?, ?, 1, ?, ?, 'system_seed', ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [`evdv_${e.id}_1`, e.id, e.metric_value, e.notes, now],
    });
  }

  // 8. Seed Interventions Library
  const interventions = [
    {
      id: 'int_1',
      code: 'INT-EXP-01',
      title: 'Aktivasi Ruang Heritage Berbasis 3 Pilar (Living Culture)',
      category: 'Inovasi Pengalaman & Monetisasi Aset',
      target_problem: 'Okupansi ruang publik (Beranda/Pendopo) rendah & pendapatan non-kamar tertinggal',
      asset_type: 'Pendopo / Courtyard / Beranda',
      risk_level: 'Rendah',
      fit_criteria: 'Hotel heritage dengan ruang terbuka/semi-terbuka dan akses pejalan kaki/wisatawan.',
      actions: 'Kemas 3 produk pengalaman berjadwal (Wellness, Salon Budaya, Heritage Journey) dengan pedoman 80/10/10 dan pemesanan digital.',
      investment_note: 'CapEx minimal (perlengkapan audio portabel, matras, properti jamu); fokus pada OpEx mitra seniman.',
      expected_kpis: 'Utilisasi slot ruang ≥65%, F&B attachment ≥60%, kontribusi margin positif per sesi.',
      replication_prereq: 'Tersedia PIC operasional, mitra komunitas lokal terkurasi, dan jadwal tetap mingguan.',
    },
    {
      id: 'int_2',
      code: 'INT-FNB-02',
      title: 'Bundling Jamuan Heritage & Beverage Attachment saat Event',
      category: 'F&B & Kontribusi Margin',
      target_problem: 'Realisasi F&B di bawah budget & share beverage rendah (18%)',
      asset_type: 'Ruang Jamuan / F&B Outlet',
      risk_level: 'Rendah',
      fit_criteria: 'Properti dengan fasilitas jamuan atau restoran yang terhubung ke area acara.',
      actions: 'Sertakan minuman heritage sambutan dan upsell paket kudapan/makan malam saat checkout pengalaman.',
      investment_note: 'Biaya bahan baku variabel langsung per peserta; tanpa renovasi dapur.',
      expected_kpis: 'Tambahan omzet F&B hingga Rp1,296 M/tahun (skenario 8 event/bln @150 pax, 60% pembeli, Rp150rb).',
      replication_prereq: 'Integrasi kode promo/voucher F&B pada e-ticket dan pencatatan POS terpisah.',
    },
    {
      id: 'int_3',
      code: 'INT-OPS-03',
      title: 'Klasterisasi Jadwal Ruang & Efisiensi Energi Berbasis Okupansi',
      category: 'Efisiensi Operasi & Energi',
      target_problem: 'Biaya energi per kamar terjual tinggi (Rp207rb vs rencana Rp110rb)',
      asset_type: 'Seluruh Gedung & Ballroom',
      risk_level: 'Sedang',
      fit_criteria: 'Hotel dengan fluktuasi okupansi harian dan beban dasar HVAC tinggi.',
      actions: 'Konsolidasi event harian ke zona ruang berventilasi alami (Beranda/Pendopo) dan matikan chiller zona kosong.',
      investment_note: 'SOP operasional & sub-meter sederhana.',
      expected_kpis: 'Penurunan rasio energi menuju 8,7% dan biaya energi/kamar terjual < Rp130rb.',
      replication_prereq: 'Pencatatan meteran harian dan koordinasi antara Front Office, Engineering, dan Event.',
    },
  ];

  for (const iv of interventions) {
    await db.execute({
      sql: `
        INSERT INTO interventions (id, code, title, category, target_problem, asset_type, risk_level, fit_criteria, actions, investment_note, expected_kpis, replication_prereq)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [iv.id, iv.code, iv.title, iv.category, iv.target_problem, iv.asset_type, iv.risk_level, iv.fit_criteria, iv.actions, iv.investment_note, iv.expected_kpis, iv.replication_prereq],
    });
  }

  // 9. Seed GHdD Transformation Plan, Asset Productivity, Business Cases, KPIs, Action Tasks, Replication Case
  await db.execute({
    sql: `
      INSERT INTO transformation_plans (id, hotel_id, title, background, validated_root_cause, positioning_target, status, version, pic, updated_at)
      VALUES (
        'plan_ghdd_1', 'ghdd',
        'Rencana Pilot GHdD Experience · Djogja Living Culture 2027',
        'GHdD mengalami tekanan GOP (-Rp3,94M pada baseline brief) dan rendahnya monetisasi ruang heritage di luar jam menginap.',
        'Ketergantungan tinggi pada penjualan kamar konvensional dengan okupansi 35,2% serta ruang Beranda/Pendopo yang belum terpaket sebagai produk pengalaman.',
        'Destinasi Living Culture utama di Malioboro dengan 3 produk unggulan (Wellness, Cultural Salon, Heritage Journey) dan F&B attachment terukur.',
        'Draft', 1, 'Management Analytics GHdD', ?
      ) ON CONFLICT(id) DO NOTHING
    `,
    args: [now],
  });

  const assets = [
    { id: 'ast_ghdd_1', hotel_id: 'ghdd', asset_name: 'Beranda Heritage', asset_type: 'Terrace / Courtyard', available_hours_month: 240, booked_hours_month: 68, revenue_idr: 18500000, direct_cost_idr: 6200000, fb_attachment_pct: 62, idle_window_note: 'Slot pagi 07.00–10.00 dan senja hari kerja masih tersedia.', data_label: 'Demo' },
    { id: 'ast_ghdd_2', hotel_id: 'ghdd', asset_name: 'Pendopo Joglo', asset_type: 'Ballroom / Cultural Hall', available_hours_month: 240, booked_hours_month: 92, revenue_idr: 42000000, direct_cost_idr: 14500000, fb_attachment_pct: 58, idle_window_note: 'Slot siang & Kamis malam berpotensi untuk Cultural Salon.', data_label: 'Demo' },
    { id: 'ast_ghdd_3', hotel_id: 'ghdd', asset_name: 'Ruang Jamuan', asset_type: 'F&B / Dining Hall', available_hours_month: 300, booked_hours_month: 135, revenue_idr: 64000000, direct_cost_idr: 29000000, fb_attachment_pct: 85, idle_window_note: 'Slot sore 15.00–17.30 ideal untuk Heritage Journey tea break.', data_label: 'Demo' },
  ];
  for (const a of assets) {
    await db.execute({
      sql: `
        INSERT INTO asset_productivity (id, hotel_id, asset_name, asset_type, available_hours_month, booked_hours_month, revenue_idr, direct_cost_idr, fb_attachment_pct, idle_window_note, data_label)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [a.id, a.hotel_id, a.asset_name, a.asset_type, a.available_hours_month, a.booked_hours_month, a.revenue_idr, a.direct_cost_idr, a.fb_attachment_pct, a.idle_window_note, a.data_label],
    });
  }

  const businessCases = [
    {
      id: 'bc_ghdd_base',
      hotel_id: 'ghdd',
      scenario_name: 'Base Case (Pilot 8 Event/Bulan)',
      capex_idr: 150000000,
      annual_revenue_proj_idr: 1296000000,
      annual_cost_proj_idr: 583200000,
      margin_pct: 55.0,
      payback_months: 2.5,
      roi_pct: 375.2,
      assumptions: '150 pengunjung × 60% pembeli F&B × Rp150.000 × 8 event/bln × 12 bln = Rp1,296 M/thn omzet tambahan sebelum koreksi kanibalisasi.',
      source_note: 'Master Project Brief Bagian 11 (Skenario Peluang F&B)',
      data_label: 'Proyeksi',
    },
    {
      id: 'bc_ghdd_downside',
      hotel_id: 'ghdd',
      scenario_name: 'Downside Case (Konservatif 50% Serapan)',
      capex_idr: 150000000,
      annual_revenue_proj_idr: 648000000,
      annual_cost_proj_idr: 356400000,
      margin_pct: 45.0,
      payback_months: 6.2,
      roi_pct: 94.4,
      assumptions: 'Asumsi konservatif 50% dari skenario base bila tingkat konversi walk-in Malioboro melambat.',
      source_note: 'Uji Sensitivitas Pilot GHdD',
      data_label: 'Asumsi',
    },
    {
      id: 'bc_ghdd_upside',
      hotel_id: 'ghdd',
      scenario_name: 'Upside Case (SOM Target 16.200 Peserta)',
      capex_idr: 220000000,
      annual_revenue_proj_idr: 4410000000,
      annual_cost_proj_idr: 1764000000,
      margin_pct: 60.0,
      payback_months: 1.0,
      roi_pct: 1102.7,
      assumptions: 'Pemodelan pasar SOM Rp4,41 M/tahun dengan ~16.200 peserta (disimpan terpisah dari realisasi pilot awal).',
      source_note: 'Master Project Brief Bagian 11 (TAM/SAM/SOM)',
      data_label: 'Proyeksi',
    },
  ];
  for (const bc of businessCases) {
    await db.execute({
      sql: `
        INSERT INTO business_cases (id, hotel_id, scenario_name, capex_idr, annual_revenue_proj_idr, annual_cost_proj_idr, margin_pct, payback_months, roi_pct, assumptions, source_note, data_label)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [bc.id, bc.hotel_id, bc.scenario_name, bc.capex_idr, bc.annual_revenue_proj_idr, bc.annual_cost_proj_idr, bc.margin_pct, bc.payback_months, bc.roi_pct, bc.assumptions, bc.source_note, bc.data_label],
    });
  }

  const kpis = [
    { id: 'kpi_ghdd_1', hotel_id: 'ghdd', level: 'Hotel', name: 'Occupancy Kamar', formula: 'Kamar terjual ÷ Kamar tersedia', unit: '%', direction: 'Naik', baseline: '35,2% (belum terkonfirmasi)', target: '56,0% (Feasibility)', actual: '57,0% (Sep 2026)', frequency: 'Bulanan', owner: 'GM / Management Analytics', status: 'At Risk' },
    { id: 'kpi_ghdd_2', hotel_id: 'ghdd', level: 'Inisiatif', name: 'F&B Attachment Rate', formula: 'Peserta hadir dgn transaksi F&B ÷ Total peserta hadir', unit: '%', direction: 'Naik', baseline: 'Belum tersedia', target: '60%', actual: null, frequency: 'Per Sesi', owner: 'F&B & Event PIC', status: 'Not Reported' },
    { id: 'kpi_ghdd_3', hotel_id: 'ghdd', level: 'Inisiatif', name: 'Utilisasi Beranda & Pendopo', formula: 'Jam booking sah ÷ Jam operasi tersedia', unit: '%', direction: 'Naik', baseline: '33,3% (Demo)', target: '65,0%', actual: '33,3%', frequency: 'Mingguan', owner: 'Operasi GHdD', status: 'At Risk' },
  ];
  for (const k of kpis) {
    await db.execute({
      sql: `
        INSERT INTO kpi_scorecards (id, hotel_id, level, name, formula, unit, direction, baseline, target, actual, frequency, owner, status, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [k.id, k.hotel_id, k.level, k.name, k.formula, k.unit, k.direction, k.baseline, k.target, k.actual, k.frequency, k.owner, k.status, now],
    });
  }

  const tasks = [
    { id: 'tsk_1', hotel_id: 'ghdd', title: 'Validasi data P&L, POS & meter energi baseline GHdD', pic: 'Management Analytics GHdD', priority: 'High', progress_pct: 60, start_date: '2026-12-01', due_date: '2026-12-15', milestone: 'M1 · Baseline Tervalidasi', risk_note: 'Periode data brief perlu rekonsiliasi.', status: 'In Progress' },
    { id: 'tsk_2', hotel_id: 'ghdd', title: 'Peluncuran uji coba 3 produk pengalaman (Salon, Wellness, Heritage)', pic: 'Tim Produk & Operasi GHdD', priority: 'High', progress_pct: 80, start_date: '2026-12-05', due_date: '2027-01-15', milestone: 'M2 · Sesi Pilot Berjalan', risk_note: 'Pastikan kesiapan mitra seniman & QR check-in.', status: 'In Progress' },
    { id: 'tsk_3', hotel_id: 'ghdd', title: 'Evaluasi F&B attachment & margin kontribusi kuartal 1', pic: 'Director Analytics & Finance', priority: 'Medium', progress_pct: 15, start_date: '2027-01-20', due_date: '2027-03-31', milestone: 'M3 · Keputusan Replikasi', risk_note: 'Menunggu minimal 8 sesi terlaksana.', status: 'Pending' },
  ];
  for (const t of tasks) {
    await db.execute({
      sql: `
        INSERT INTO action_tasks (id, hotel_id, title, pic, priority, progress_pct, start_date, due_date, milestone, risk_note, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `,
      args: [t.id, t.hotel_id, t.title, t.pic, t.priority, t.progress_pct, t.start_date, t.due_date, t.milestone, t.risk_note, t.status],
    });
  }

  await db.execute({
    sql: `
      INSERT INTO replication_cases (
        id, hotel_id, intervention_code, title, segment_fit, asset_fit,
        context_summary, actual_outcome, lessons_learned, prerequisites, adaptation_notes,
        status, approved_by, published_at
      ) VALUES (
        'rep_ghdd_1', 'ghdd', 'INT-EXP-01',
        'Model Aktivasi Heritage 80/10/10 · 1911 Cultural Salon (Kandidat Pilot)',
        'Turnaround & Grow / Accelerate & Scale',
        'Pendopo / Courtyard / Ruang Jamuan',
        'Properti heritage dengan okupansi kamar rendah memanfaatkan slot sore/pagi yang idle untuk pengalaman budaya & kuliner terpadu.',
        'Demo Awal: Kapasitas 24–30 kursi per sesi dengan sistem e-ticket QR & F&B bundling.',
        'Integrasi langsung antara katalog publik, kuota sesi, dan check-in QR mencegah oversell dan memudahkan pelacakan F&B attachment.',
        'Tersedia minimal 1 ruang berkarakter lokal, mitra komunitas tetap, dan PIC operasional F&B.',
        'Inna Bali Heritage Hotel & Grand Inna Medan dapat menyesuaikan narasi lokal (Bali 1927 / Deli 1909) tanpa mengubah alur pemesanan.',
        'Candidate', null, null
      ) ON CONFLICT(id) DO NOTHING
    `,
    args: [],
  });

  // Seed 4 community-led Nada, Rupa & Cerita series (48 editions in 2027) + business cases
  await seedNadaRupaCeritaProgram(db);
}
