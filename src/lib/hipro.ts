import { ensureDbReady } from './db';
import { SessionData, canAccessHotel } from './auth';
import { Hotel } from './types';

export interface EventPerformanceRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  venue_name: string;
  starts_at: string;
  ends_at: string;
  publication_status: string;
  price_idr: number;
  capacity: number;
  core_pillar: string | null;
  sku: string | null;
  valid_bookings: number;
  registered_participants: number;
  checked_in_participants: number;
  net_ticket_revenue_idr: number;
  promo_bookings: number;
  hotel_id: string;
}

export async function getHotelsForStaff(staff: SessionData): Promise<Hotel[]> {
  const db = await ensureDbReady();
  if (staff.role === 'super_admin' || staff.role === 'hipro_management') {
    const res = await db.execute('SELECT * FROM hotels ORDER BY is_pilot DESC, name ASC');
    return res.rows.map(mapHotelRow);
  }
  if ((staff.role === 'hotel_gm' || staff.role === 'hotel_team') && staff.assigned_hotel_id) {
    const res = await db.execute({
      sql: 'SELECT * FROM hotels WHERE id = ? LIMIT 1',
      args: [staff.assigned_hotel_id],
    });
    return res.rows.map(mapHotelRow);
  }
  return [];
}

export async function getHotelByIdScoped(
  staff: SessionData,
  hotelId: string
): Promise<Hotel | null> {
  if (!canAccessHotel(staff, hotelId)) return null;
  const db = await ensureDbReady();
  const res = await db.execute({
    sql: 'SELECT * FROM hotels WHERE id = ? LIMIT 1',
    args: [hotelId],
  });
  if (res.rows.length === 0) return null;
  return mapHotelRow(res.rows[0]);
}

export async function getEventAnalyticsForStaff(
  staff: SessionData,
  filterHotelId?: string
): Promise<{
  events: EventPerformanceRow[];
  promos: { code: string; redemptions: number; revenue_idr: number }[];
  hotels: Hotel[];
}> {
  const db = await ensureDbReady();
  const hotels = await getHotelsForStaff(staff);

  // Determine which hotel scope applies
  const isPropertyScoped = staff.role === 'hotel_gm' || staff.role === 'hotel_team';
  const targetHotel = isPropertyScoped
    ? staff.assigned_hotel_id
    : filterHotelId && filterHotelId !== 'all'
      ? filterHotelId
      : null;

  // Currently all seeded events belong to GHdD ('ghdd') pilot property.
  // Properties other than 'ghdd' have 0 actual events (clear empty state).
  if (targetHotel && targetHotel !== 'ghdd') {
    return { events: [], promos: [], hotels };
  }

  if (isPropertyScoped && !staff.assigned_hotel_id) {
    return { events: [], promos: [], hotels };
  }

  const evRes = await db.execute(`
    SELECT
      e.id, e.slug, e.title, e.category, COALESCE(v.name, e.venue_id) as venue_name,
      e.starts_at, e.ends_at, e.publication_status, e.price_idr, COALESCE(e.capacity, 30) as capacity,
      ep.core_pillar, ep.sku
    FROM events e
    LEFT JOIN venues v ON e.venue_id = v.id
    LEFT JOIN experience_products ep ON e.product_id = ep.id
    WHERE e.deleted_at IS NULL
    ORDER BY datetime(e.starts_at) ASC
  `);

  const bkRes = await db.execute(`
    SELECT
      b.event_id,
      COUNT(b.id) as valid_bookings,
      COALESCE(SUM(b.quantity), 0) as registered_participants,
      COALESCE(SUM(b.total_idr), 0) as net_ticket_revenue_idr,
      SUM(CASE WHEN b.promo_code IS NOT NULL AND b.promo_code != '' THEN 1 ELSE 0 END) as promo_bookings
    FROM bookings b
    WHERE b.status = 'confirmed'
    GROUP BY b.event_id
  `);

  const tktRes = await db.execute(`
    SELECT event_id, COUNT(id) as checked_in
    FROM tickets
    WHERE status = 'used'
    GROUP BY event_id
  `);

  const promoRes = await db.execute(`
    SELECT promo_code as code, COUNT(id) as redemptions, COALESCE(SUM(total_idr), 0) as revenue_idr
    FROM bookings
    WHERE status = 'confirmed' AND promo_code IS NOT NULL AND promo_code != ''
    GROUP BY promo_code
  `);

  const bkMap = new Map((bkRes.rows as any[]).map((r) => [r.event_id, r]));
  const tktMap = new Map((tktRes.rows as any[]).map((r) => [r.event_id, Number(r.checked_in || 0)]));

  const events: EventPerformanceRow[] = (evRes.rows as any[]).map((e) => {
    const bk = bkMap.get(e.id);
    return {
      id: e.id,
      slug: e.slug,
      title: e.title,
      category: e.category,
      venue_name: e.venue_name,
      starts_at: e.starts_at,
      ends_at: e.ends_at,
      publication_status: e.publication_status,
      price_idr: Number(e.price_idr || 0),
      capacity: Number(e.capacity || 30),
      core_pillar: e.core_pillar || null,
      sku: e.sku || null,
      valid_bookings: Number(bk?.valid_bookings ?? 0),
      registered_participants: Number(bk?.registered_participants ?? 0),
      checked_in_participants: tktMap.get(e.id) ?? 0,
      net_ticket_revenue_idr: Number(bk?.net_ticket_revenue_idr ?? 0),
      promo_bookings: Number(bk?.promo_bookings ?? 0),
      hotel_id: 'ghdd',
    };
  });

  const promos = (promoRes.rows as any[]).map((p) => ({
    code: p.code,
    redemptions: Number(p.redemptions || 0),
    revenue_idr: Number(p.revenue_idr || 0),
  }));

  return { events, promos, hotels };
}

export async function getRecentBookingsForHotel(hotelId: string) {
  if (hotelId !== 'ghdd') return [];
  const db = await ensureDbReady();
  const res = await db.execute(`
    SELECT b.id, b.booking_code, b.guest_name, b.quantity, b.total_idr, b.status, b.promo_code, b.created_at,
           e.title as event_title
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    ORDER BY b.created_at DESC
    LIMIT 15
  `);
  return res.rows as any[];
}

export async function getAllStaffUsers() {
  const db = await ensureDbReady();
  const res = await db.execute(`
    SELECT a.id, a.email, a.name, a.role, a.assigned_hotel_id, a.permissions, a.active, a.created_at, h.name as assigned_hotel_name
    FROM admins a
    LEFT JOIN hotels h ON a.assigned_hotel_id = h.id
    ORDER BY a.created_at ASC
  `);
  return res.rows as any[];
}

export async function getAuditLogs(limit = 50) {
  const db = await ensureDbReady();
  const res = await db.execute({
    sql: 'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?',
    args: [limit],
  });
  return res.rows as any[];
}

function mapHotelRow(r: any): Hotel {
  return {
    id: r.id,
    name: r.name,
    alias: r.alias,
    city: r.city,
    category: r.category,
    positioning: r.positioning,
    room_count: Number(r.room_count ?? 0),
    is_pilot: Number(r.is_pilot ?? 0),
    gm_pic: r.gm_pic,
    occupancy_pct: r.occupancy_pct != null ? Number(r.occupancy_pct) : null,
    budget_occupancy_pct: r.budget_occupancy_pct != null ? Number(r.budget_occupancy_pct) : null,
    adr_idr: r.adr_idr != null ? Number(r.adr_idr) : null,
    revpar_idr: r.revpar_idr != null ? Number(r.revpar_idr) : null,
    revenue_idr: r.revenue_idr != null ? Number(r.revenue_idr) : null,
    budget_revenue_idr: r.budget_revenue_idr != null ? Number(r.budget_revenue_idr) : null,
    gop_idr: r.gop_idr != null ? Number(r.gop_idr) : null,
    ebitda_idr: r.ebitda_idr != null ? Number(r.ebitda_idr) : null,
    data_coverage_pct: Number(r.data_coverage_pct ?? 0),
    diagnosis_status: r.diagnosis_status || 'Not Started',
    transformation_status: r.transformation_status || 'Draft',
    segment: r.segment || null,
    segment_score_perf: r.segment_score_perf != null ? Number(r.segment_score_perf) : null,
    segment_score_pot: r.segment_score_pot != null ? Number(r.segment_score_pot) : null,
    segment_reason: r.segment_reason || null,
    data_status_label: r.data_status_label || 'Belum tersedia',
  };
}
