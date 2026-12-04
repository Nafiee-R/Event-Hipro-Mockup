import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbReady } from '@/lib/db';
import { getSessionCustomer } from '@/lib/auth';

const PROMO_RULES: Record<string, { discountPct: number; label: string }> = {
  CIRCLE1911: { discountPct: 10, label: '1911 Circle Member (Simulasi 10%)' },
  'HIMBARA-DEMO': { discountPct: 15, label: 'Usulan Kemitraan Himbara (Demo 15%)' },
  BRINGCIRCLE: { discountPct: 10, label: 'Bring Your Circle Referral (Simulasi 10%)' },
  'CREATOR-JOGJA': { discountPct: 10, label: 'Creator Affiliate Programme (Simulasi 10%)' },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      eventId,
      quantity = 1,
      guestName,
      guestEmail,
      guestPhone,
      promoCode,
      idempotencyKey,
    } = body;

    const qty = Number(quantity);
    if (!eventId || !guestName?.trim() || !guestEmail?.trim() || !Number.isInteger(qty) || qty < 1 || qty > 10) {
      return NextResponse.json(
        { error: 'Data pemesanan tidak lengkap atau jumlah peserta tidak valid (1–10).' },
        { status: 400 }
      );
    }

    const db = await ensureDbReady();
    const now = new Date();
    const nowIso = now.toISOString();

    // Idempotency check: return existing booking if key already used
    if (idempotencyKey) {
      const existingRes = await db.execute({
        sql: 'SELECT * FROM bookings WHERE idempotency_key = ? LIMIT 1',
        args: [String(idempotencyKey)],
      });
      if (existingRes.rows.length > 0) {
        return NextResponse.json({ booking: existingRes.rows[0], idempotent: true });
      }
    }

    // Fetch event & verify published
    const evRes = await db.execute({
      sql: `SELECT e.*, v.name as venue_name FROM events e LEFT JOIN venues v ON e.venue_id = v.id WHERE e.id = ? AND e.publication_status = 'published' AND e.deleted_at IS NULL LIMIT 1`,
      args: [eventId],
    });
    if (evRes.rows.length === 0) {
      return NextResponse.json({ error: 'Sesi pengalaman tidak ditemukan atau belum diterbitkan.' }, { status: 404 });
    }
    const ev = evRes.rows[0] as any;
    const capacity = Number(ev.capacity ?? 30);

    // Expire old holds first
    await db.execute({
      sql: `UPDATE bookings SET status = 'expired', updated_at = ? WHERE event_id = ? AND status = 'hold' AND hold_expires_at < ?`,
      args: [nowIso, eventId, nowIso],
    });

    // Check remaining capacity atomically
    const countRes = await db.execute({
      sql: `SELECT COALESCE(SUM(quantity), 0) as booked FROM bookings WHERE event_id = ? AND status IN ('confirmed', 'hold')`,
      args: [eventId],
    });
    const booked = Number(countRes.rows[0]?.booked ?? 0);
    const remaining = Math.max(0, capacity - booked);

    if (qty > remaining) {
      return NextResponse.json(
        {
          error:
            remaining === 0
              ? 'Kapasitas sesi ini sudah penuh.'
              : `Sisa kapasitas hanya ${remaining} kursi.`,
          remaining,
        },
        { status: 409 }
      );
    }

    const unitPrice = Number(ev.price_idr || 0);
    const subtotal = unitPrice * qty;
    const normalizedPromo = promoCode ? String(promoCode).trim().toUpperCase() : '';
    const promoRule = normalizedPromo ? PROMO_RULES[normalizedPromo] : undefined;
    const discountIdr = promoRule ? Math.round((subtotal * promoRule.discountPct) / 100) : 0;
    const totalIdr = Math.max(0, subtotal - discountIdr);

    const customer = await getSessionCustomer();
    const bookingId = 'bk_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex');
    const bookingCode = 'GHDD-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const holdExpiresAt = new Date(now.getTime() + 15 * 60 * 1000).toISOString();
    const finalIdemKey = idempotencyKey || `idem_${bookingId}`;

    await db.execute({
      sql: `
        INSERT INTO bookings (
          id, booking_code, event_id, customer_id, guest_name, guest_email, guest_phone,
          quantity, unit_price_idr, discount_idr, promo_code, total_idr,
          status, payment_status, idempotency_key, hold_expires_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'hold', 'pending', ?, ?, ?, ?)
      `,
      args: [
        bookingId,
        bookingCode,
        eventId,
        customer?.id || null,
        guestName.trim(),
        guestEmail.trim().toLowerCase(),
        guestPhone?.trim() || null,
        qty,
        unitPrice,
        discountIdr,
        promoRule ? normalizedPromo : null,
        totalIdr,
        finalIdemKey,
        holdExpiresAt,
        nowIso,
        nowIso,
      ],
    });

    const createdRes = await db.execute({ sql: 'SELECT * FROM bookings WHERE id = ?', args: [bookingId] });
    return NextResponse.json({
      booking: createdRes.rows[0],
      promoApplied: promoRule ? promoRule.label : null,
      remainingAfterHold: remaining - qty,
    });
  } catch (err: any) {
    console.error('[API /api/bookings] Error:', err);
    return NextResponse.json({ error: err.message || 'Gagal memproses pemesanan.' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code')?.trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: 'Kode booking wajib disertakan.' }, { status: 400 });
    }

    const db = await ensureDbReady();
    const res = await db.execute({
      sql: `
        SELECT b.*, e.title as event_title, e.starts_at as event_starts_at, e.ends_at as event_ends_at, e.slug as event_slug, v.name as venue_name
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        LEFT JOIN venues v ON e.venue_id = v.id
        WHERE b.booking_code = ? LIMIT 1
      `,
      args: [code],
    });

    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }

    const booking = res.rows[0] as any;
    const tRes = await db.execute({
      sql: 'SELECT * FROM tickets WHERE booking_id = ? ORDER BY created_at ASC',
      args: [booking.id],
    });

    return NextResponse.json({
      booking: {
        ...booking,
        tickets: tRes.rows,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal membaca pesanan.' }, { status: 500 });
  }
}
