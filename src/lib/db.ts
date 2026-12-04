import { createClient, Client } from '@libsql/client';
import path from 'path';
import fs from 'fs';
import { seedInitialData } from './seedData';
import { seedHiproAndExperienceData } from './hiproSeed';

let client: Client | null = null;
let isInitialized = false;
let initPromise: Promise<Client> | null = null;

/**
 * Returns configuration details for the database connection.
 */
export function getDbConfig() {
  const rawUrl =
    process.env.TURSO_DATABASE_URL ||
    process.env.DATABASE_URL ||
    process.env.TURSO_DB_URL ||
    process.env.LIBSQL_URL ||
    '';

  const rawToken =
    process.env.TURSO_AUTH_TOKEN ||
    process.env.DATABASE_AUTH_TOKEN ||
    process.env.TURSO_DB_AUTH_TOKEN ||
    process.env.LIBSQL_AUTH_TOKEN ||
    process.env.TURSO_TOKEN ||
    '';

  const url = rawUrl.trim().replace(/^['"]|['"]$/g, '');
  const authToken = rawToken.trim().replace(/^['"]|['"]$/g, '');

  const isTurso =
    url.startsWith('libsql:') ||
    url.startsWith('https:') ||
    url.startsWith('http:') ||
    url.includes('.turso.io');

  return { url, authToken, isTurso };
}

/**
 * Instantiates or returns the singleton libSQL Client.
 */
export function getDb(): Client {
  if (!client) {
    const { url, authToken, isTurso } = getDbConfig();

    if (isTurso) {
      client = createClient({
        url,
        authToken: authToken || undefined,
      });
    } else if (url && url.startsWith('file:')) {
      client = createClient({ url });
    } else {
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        try {
          fs.mkdirSync(dataDir, { recursive: true });
        } catch {
          // ignore on read-only fs
        }
      }
      const dbPath = path.join(dataDir, 'events.db');
      client = createClient({
        url: `file:${dbPath.replace(/\\/g, '/')}`,
      });
    }
  }
  return client;
}

async function safeAddColumn(db: Client, table: string, columnDef: string) {
  try {
    await db.execute(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`);
  } catch (err: any) {
    const msg = String(err?.message || '').toLowerCase();
    if (!msg.includes('duplicate column') && !msg.includes('already exists')) {
      console.warn(`[DB] safeAddColumn warning on ${table}.${columnDef}:`, msg);
    }
  }
}

/**
 * Executes additive DDL schema statements to create/extend all Portal A & Portal B tables.
 */
export async function initDb(): Promise<void> {
  const db = getDb();

  // --- EXISTING TABLES ---
  await db.execute(`
    CREATE TABLE IF NOT EXISTS venues (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      photos TEXT NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      venue_id TEXT NOT NULL,
      starts_at TEXT NOT NULL,
      ends_at TEXT NOT NULL,
      publication_status TEXT NOT NULL DEFAULT 'draft',
      deleted_at TEXT,
      featured_slot INTEGER,
      cover_url TEXT,
      cover_alt TEXT,
      price_idr INTEGER NOT NULL DEFAULT 0,
      admission_mode TEXT NOT NULL DEFAULT 'walk_in',
      registration_url TEXT,
      attendance_note TEXT,
      is_demo INTEGER NOT NULL DEFAULT 1,
      version INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (venue_id) REFERENCES venues(id)
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS performers (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      name TEXT NOT NULL,
      bio TEXT NOT NULL,
      portrait_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS event_galleries (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      image_url TEXT NOT NULL,
      alt_text TEXT,
      caption TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS schedule_changes (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      old_starts_at TEXT NOT NULL,
      old_ends_at TEXT NOT NULL,
      new_starts_at TEXT NOT NULL,
      new_ends_at TEXT NOT NULL,
      reason TEXT NOT NULL,
      admin_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // --- ADDITIVE COLUMNS ON EXISTING TABLES ---
  await safeAddColumn(db, 'admins', `role TEXT NOT NULL DEFAULT 'admin'`);
  await safeAddColumn(db, 'admins', `assigned_hotel_id TEXT`);
  await safeAddColumn(db, 'admins', `permissions TEXT DEFAULT 'experience.manage'`);
  await safeAddColumn(db, 'admins', `active INTEGER NOT NULL DEFAULT 1`);

  await safeAddColumn(db, 'events', `product_id TEXT`);
  await safeAddColumn(db, 'events', `capacity INTEGER NOT NULL DEFAULT 30`);

  // --- PORTAL A: GHdD EXPERIENCE TABLES ---
  await db.execute(`
    CREATE TABLE IF NOT EXISTS experience_products (
      id TEXT PRIMARY KEY,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      core_pillar TEXT NOT NULL,
      description TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 90,
      inclusions TEXT NOT NULL,
      terms TEXT NOT NULL,
      commercial_focus TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS experience_elements (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      pillar TEXT NOT NULL,
      role TEXT NOT NULL,
      description TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (product_id) REFERENCES experience_products(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      circle_tier TEXT NOT NULL DEFAULT '1911 Circle Member',
      circle_status TEXT NOT NULL DEFAULT 'active',
      consent_marketing INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      booking_code TEXT UNIQUE NOT NULL,
      event_id TEXT NOT NULL,
      customer_id TEXT,
      guest_name TEXT NOT NULL,
      guest_email TEXT NOT NULL,
      guest_phone TEXT,
      quantity INTEGER NOT NULL,
      unit_price_idr INTEGER NOT NULL,
      discount_idr INTEGER NOT NULL DEFAULT 0,
      promo_code TEXT,
      total_idr INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'hold',
      payment_status TEXT NOT NULL DEFAULT 'pending',
      idempotency_key TEXT UNIQUE,
      hold_expires_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (event_id) REFERENCES events(id)
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS payment_attempts (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL,
      idempotency_key TEXT UNIQUE NOT NULL,
      amount_idr INTEGER NOT NULL,
      method TEXT NOT NULL DEFAULT 'demo_simulation',
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL,
      event_id TEXT NOT NULL,
      ticket_code TEXT UNIQUE NOT NULL,
      qr_token TEXT UNIQUE NOT NULL,
      attendee_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'valid',
      checked_in_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id)
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS loyalty_ledger (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      ticket_id TEXT UNIQUE,
      event_id TEXT,
      entry_type TEXT NOT NULL,
      stamps_delta INTEGER NOT NULL DEFAULT 1,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS group_inquiries (
      id TEXT PRIMARY KEY,
      ref_code TEXT UNIQUE NOT NULL,
      group_type TEXT NOT NULL,
      organization_name TEXT NOT NULL,
      participant_count INTEGER NOT NULL,
      preferred_date TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      notes TEXT,
      consent INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'received',
      created_at TEXT NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS stories (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      cover_url TEXT NOT NULL,
      author_name TEXT NOT NULL,
      media_attribution TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 1,
      published_at TEXT NOT NULL
    );
  `);

  // --- PORTAL B: HIPRO TRANSFORMATION HUB TABLES ---
  await db.execute(`
    CREATE TABLE IF NOT EXISTS hotels (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      alias TEXT,
      city TEXT NOT NULL,
      category TEXT NOT NULL,
      positioning TEXT NOT NULL,
      room_count INTEGER NOT NULL DEFAULT 0,
      is_pilot INTEGER NOT NULL DEFAULT 0,
      gm_pic TEXT,
      occupancy_pct REAL,
      budget_occupancy_pct REAL,
      adr_idr INTEGER,
      revpar_idr INTEGER,
      revenue_idr INTEGER,
      budget_revenue_idr INTEGER,
      gop_idr INTEGER,
      ebitda_idr INTEGER,
      data_coverage_pct INTEGER NOT NULL DEFAULT 0,
      diagnosis_status TEXT NOT NULL DEFAULT 'Not Started',
      transformation_status TEXT NOT NULL DEFAULT 'Draft',
      segment TEXT,
      segment_score_perf REAL,
      segment_score_pot REAL,
      segment_reason TEXT,
      data_status_label TEXT NOT NULL DEFAULT 'Belum tersedia'
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS diagnosis_items (
      id TEXT PRIMARY KEY,
      hotel_id TEXT NOT NULL,
      dimension TEXT NOT NULL,
      question TEXT NOT NULL,
      actual_value TEXT,
      benchmark_value TEXT,
      gap_note TEXT,
      finding TEXT,
      hypothesis TEXT,
      claim_type TEXT NOT NULL DEFAULT 'Hipotesis',
      status TEXT NOT NULL DEFAULT 'In Progress',
      reviewer_comment TEXT,
      updated_by TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS evidence_records (
      id TEXT PRIMARY KEY,
      hotel_id TEXT NOT NULL,
      period TEXT NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      metric_value TEXT NOT NULL,
      unit TEXT NOT NULL,
      source TEXT NOT NULL,
      pic TEXT NOT NULL,
      claim_type TEXT NOT NULL DEFAULT 'Perlu validasi',
      validation_status TEXT NOT NULL DEFAULT 'Pending Review',
      notes TEXT,
      version INTEGER NOT NULL DEFAULT 1,
      file_url TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS evidence_versions (
      id TEXT PRIMARY KEY,
      evidence_id TEXT NOT NULL,
      version INTEGER NOT NULL,
      metric_value TEXT NOT NULL,
      notes TEXT,
      changed_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (evidence_id) REFERENCES evidence_records(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS interventions (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      target_problem TEXT NOT NULL,
      asset_type TEXT NOT NULL,
      risk_level TEXT NOT NULL,
      fit_criteria TEXT NOT NULL,
      actions TEXT NOT NULL,
      investment_note TEXT NOT NULL,
      expected_kpis TEXT NOT NULL,
      replication_prereq TEXT NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS transformation_plans (
      id TEXT PRIMARY KEY,
      hotel_id TEXT NOT NULL,
      title TEXT NOT NULL,
      background TEXT NOT NULL,
      validated_root_cause TEXT NOT NULL,
      positioning_target TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Draft',
      version INTEGER NOT NULL DEFAULT 1,
      pic TEXT NOT NULL,
      reviewer_comment TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS asset_productivity (
      id TEXT PRIMARY KEY,
      hotel_id TEXT NOT NULL,
      asset_name TEXT NOT NULL,
      asset_type TEXT NOT NULL,
      available_hours_month INTEGER NOT NULL,
      booked_hours_month INTEGER NOT NULL,
      revenue_idr INTEGER NOT NULL DEFAULT 0,
      direct_cost_idr INTEGER NOT NULL DEFAULT 0,
      fb_attachment_pct REAL,
      idle_window_note TEXT,
      data_label TEXT NOT NULL DEFAULT 'Perlu validasi',
      FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS business_cases (
      id TEXT PRIMARY KEY,
      hotel_id TEXT NOT NULL,
      scenario_name TEXT NOT NULL,
      capex_idr INTEGER NOT NULL,
      annual_revenue_proj_idr INTEGER NOT NULL,
      annual_cost_proj_idr INTEGER NOT NULL,
      margin_pct REAL NOT NULL,
      payback_months REAL NOT NULL,
      roi_pct REAL NOT NULL,
      assumptions TEXT NOT NULL,
      source_note TEXT NOT NULL,
      data_label TEXT NOT NULL DEFAULT 'Proyeksi',
      FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS kpi_scorecards (
      id TEXT PRIMARY KEY,
      hotel_id TEXT NOT NULL,
      level TEXT NOT NULL,
      name TEXT NOT NULL,
      formula TEXT NOT NULL,
      unit TEXT NOT NULL,
      direction TEXT NOT NULL,
      baseline TEXT NOT NULL,
      target TEXT NOT NULL,
      actual TEXT,
      frequency TEXT NOT NULL,
      owner TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Not Reported',
      updated_at TEXT NOT NULL,
      FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS action_tasks (
      id TEXT PRIMARY KEY,
      hotel_id TEXT NOT NULL,
      title TEXT NOT NULL,
      pic TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'High',
      progress_pct INTEGER NOT NULL DEFAULT 0,
      start_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      milestone TEXT NOT NULL,
      risk_note TEXT,
      status TEXT NOT NULL DEFAULT 'In Progress',
      FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS replication_cases (
      id TEXT PRIMARY KEY,
      hotel_id TEXT NOT NULL,
      intervention_code TEXT NOT NULL,
      title TEXT NOT NULL,
      segment_fit TEXT NOT NULL,
      asset_fit TEXT NOT NULL,
      context_summary TEXT NOT NULL,
      actual_outcome TEXT NOT NULL,
      lessons_learned TEXT NOT NULL,
      prerequisites TEXT NOT NULL,
      adaptation_notes TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Candidate',
      approved_by TEXT,
      published_at TEXT,
      FOREIGN KEY (hotel_id) REFERENCES hotels(id)
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT NOT NULL,
      actor_email TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      hotel_id TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      details TEXT,
      created_at TEXT NOT NULL
    );
  `);
}

/**
 * Ensures tables exist and initial prototype data is seeded if empty.
 */
export async function ensureDbReady(): Promise<Client> {
  const db = getDb();

  if (isInitialized) {
    return db;
  }

  if (!initPromise) {
    initPromise = (async () => {
      try {
        await initDb();

        const venueCheck = await db.execute('SELECT COUNT(*) as count FROM venues');
        const count = Number(venueCheck.rows[0]?.count ?? 0);
        if (count === 0) {
          console.log('[DB] Seeding initial venues, admin and prototype events...');
          await seedInitialData(db);
        }

        // Seed additive Portal A & Portal B data idempotently
        await seedHiproAndExperienceData(db);

        isInitialized = true;
      } catch (err) {
        console.error('[DB] Error during ensureDbReady:', err);
        initPromise = null;
        throw err;
      }
      return db;
    })();
  }

  return initPromise;
}
