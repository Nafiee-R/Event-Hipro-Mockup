import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbReady } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { ticketCode, qrToken } = body;

    if (!ticketCode && !qrToken) {
      return NextResponse.json({ error: 'Kode tiket atau token QR wajib diisi.' }, { status: 400 });
    }

    const db = await ensureDbReady();
    const res = await db.execute({
      sql: `
        SELECT t.*, b.customer_id, b.guest_email, b.booking_code, e.title as event_title
        FROM tickets t
        JOIN bookings b ON t.booking_id = b.id
        JOIN events e ON t.event_id = e.id
        WHERE (t.ticket_code = ? OR t.qr_token = ?)
        LIMIT 1
      `,
      args: [ticketCode ? String(ticketCode).trim().toUpperCase() : '', qrToken ? String(qrToken).trim() : ''],
    });

    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Tiket tidak ditemukan.' }, { status: 404 });
    }

    const ticket = res.rows[0] as any;
    if (ticket.status === 'used') {
      return NextResponse.json(
        {
          error: `Tiket ${ticket.ticket_code} sudah digunakan sebelumnya pada ${ticket.checked_in_at}.`,
          alreadyUsed: true,
          ticket,
        },
        { status: 409 }
      );
    }

    if (ticket.status === 'canceled') {
      return NextResponse.json({ error: 'Tiket telah dibatalkan.' }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    await db.execute({
      sql: `UPDATE tickets SET status = 'used', checked_in_at = ? WHERE id = ? AND status = 'valid'`,
      args: [nowIso, ticket.id],
    });

    // Award 1 Heritage Passport stamp if customer_id or matching customer email exists (max 1 per ticket via UNIQUE ticket_id)
    let customerId = ticket.customer_id;
    if (!customerId && ticket.guest_email) {
      const cRes = await db.execute({
        sql: 'SELECT id FROM customers WHERE email = ? LIMIT 1',
        args: [String(ticket.guest_email).toLowerCase()],
      });
      if (cRes.rows.length > 0) {
        customerId = (cRes.rows[0] as any).id;
      }
    }

    let stampAwarded = false;
    if (customerId) {
      try {
        const ledgerId = 'ldg_' + Date.now() + '_' + crypto.randomBytes(2).toString('hex');
        await db.execute({
          sql: `
            INSERT INTO loyalty_ledger (id, customer_id, ticket_id, event_id, entry_type, stamps_delta, description, created_at)
            VALUES (?, ?, ?, ?, 'passport_stamp', 1, ?, ?)
          `,
          args: [
            ledgerId,
            customerId,
            ticket.id,
            ticket.event_id,
            `Stamp kehadiran: ${ticket.event_title} (${ticket.ticket_code})`,
            nowIso,
          ],
        });
        stampAwarded = true;
      } catch {
        // UNIQUE(ticket_id) prevents double stamp
      }
    }

    return NextResponse.json({
      success: true,
      message: `Check-in berhasil untuk ${ticket.attendee_name}.`,
      stampAwarded,
      ticket: { ...ticket, status: 'used', checked_in_at: nowIso },
    });
  } catch (err: any) {
    console.error('[API /api/tickets/checkin] Error:', err);
    return NextResponse.json({ error: err.message || 'Gagal memproses check-in.' }, { status: 500 });
  }
}
