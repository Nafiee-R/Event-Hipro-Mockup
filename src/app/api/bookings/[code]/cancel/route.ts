import { NextRequest, NextResponse } from 'next/server';
import { ensureDbReady } from '@/lib/db';

interface Params {
  params: { code: string };
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const code = params.code.trim().toUpperCase();
    const db = await ensureDbReady();
    const nowIso = new Date().toISOString();

    const res = await db.execute({
      sql: 'SELECT * FROM bookings WHERE booking_code = ? LIMIT 1',
      args: [code],
    });

    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }

    const booking = res.rows[0] as any;
    if (booking.status === 'canceled') {
      return NextResponse.json({ error: 'Pesanan sudah dibatalkan sebelumnya.' }, { status: 409 });
    }

    await db.execute({
      sql: `UPDATE bookings SET status = 'canceled', payment_status = 'refunded', updated_at = ? WHERE id = ?`,
      args: [nowIso, booking.id],
    });

    await db.execute({
      sql: `UPDATE tickets SET status = 'canceled' WHERE booking_id = ?`,
      args: [booking.id],
    });

    const updatedRes = await db.execute({
      sql: 'SELECT * FROM bookings WHERE id = ?',
      args: [booking.id],
    });

    return NextResponse.json({
      success: true,
      message: 'Pesanan dibatalkan (Simulasi). Kapasitas sesi telah dikembalikan.',
      booking: updatedRes.rows[0],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal membatalkan pesanan.' }, { status: 500 });
  }
}
