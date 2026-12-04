import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbReady } from '@/lib/db';

interface Params {
  params: { code: string };
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const code = params.code.trim().toUpperCase();
    const body = await req.json().catch(() => ({}));
    const idempotencyKey = body.idempotencyKey || `pay_${code}`;

    const db = await ensureDbReady();
    const nowIso = new Date().toISOString();

    const bRes = await db.execute({
      sql: 'SELECT * FROM bookings WHERE booking_code = ? LIMIT 1',
      args: [code],
    });
    if (bRes.rows.length === 0) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }

    const booking = bRes.rows[0] as any;

    // Idempotent check: if already confirmed, return existing tickets without issuing duplicates!
    if (booking.status === 'confirmed') {
      const tRes = await db.execute({
        sql: 'SELECT * FROM tickets WHERE booking_id = ? ORDER BY created_at ASC',
        args: [booking.id],
      });
      return NextResponse.json({ booking, tickets: tRes.rows, idempotent: true });
    }

    // Check hold expiration
    if (booking.hold_expires_at && booking.hold_expires_at < nowIso) {
      await db.execute({
        sql: `UPDATE bookings SET status = 'expired', updated_at = ? WHERE id = ?`,
        args: [nowIso, booking.id],
      });
      return NextResponse.json(
        { error: 'Waktu tahan slot (hold) telah kedaluwarsa. Silakan buat pemesanan baru.' },
        { status: 409 }
      );
    }

    // Record simulated payment attempt idempotently
    const payAttemptId = 'pay_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex');
    await db.execute({
      sql: `
        INSERT INTO payment_attempts (id, booking_id, idempotency_key, amount_idr, method, status, created_at)
        VALUES (?, ?, ?, ?, 'demo_simulation', 'simulated_paid', ?)
        ON CONFLICT(idempotency_key) DO NOTHING
      `,
      args: [payAttemptId, booking.id, idempotencyKey, Number(booking.total_idr || 0), nowIso],
    });

    // Confirm booking
    await db.execute({
      sql: `UPDATE bookings SET status = 'confirmed', payment_status = 'simulated_paid', updated_at = ? WHERE id = ?`,
      args: [nowIso, booking.id],
    });

    // Issue tickets once per participant (QR token is random, NO PII in payload!)
    const existingTickets = await db.execute({
      sql: 'SELECT * FROM tickets WHERE booking_id = ?',
      args: [booking.id],
    });

    if (existingTickets.rows.length === 0) {
      const qty = Number(booking.quantity || 1);
      for (let i = 0; i < qty; i++) {
        const ticketId = 'tkt_' + Date.now() + '_' + i + '_' + crypto.randomBytes(2).toString('hex');
        const ticketCode = `TKT-${code.replace('GHDD-', '')}-${i + 1}`;
        const qrToken = crypto.randomBytes(16).toString('hex'); // Opaque random token, free of PII
        const attendeeName = qty === 1 ? booking.guest_name : `${booking.guest_name} (Peserta ${i + 1})`;
        await db.execute({
          sql: `
            INSERT INTO tickets (id, booking_id, event_id, ticket_code, qr_token, attendee_name, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 'valid', ?)
          `,
          args: [ticketId, booking.id, booking.event_id, ticketCode, qrToken, attendeeName, nowIso],
        });
      }
    }

    const updatedBookingRes = await db.execute({
      sql: 'SELECT * FROM bookings WHERE id = ?',
      args: [booking.id],
    });
    const finalTicketsRes = await db.execute({
      sql: 'SELECT * FROM tickets WHERE booking_id = ? ORDER BY created_at ASC',
      args: [booking.id],
    });

    return NextResponse.json({
      success: true,
      booking: updatedBookingRes.rows[0],
      tickets: finalTicketsRes.rows,
    });
  } catch (err: any) {
    console.error('[API /api/bookings/[code]/pay] Error:', err);
    return NextResponse.json({ error: err.message || 'Gagal memproses simulasi pembayaran.' }, { status: 500 });
  }
}
