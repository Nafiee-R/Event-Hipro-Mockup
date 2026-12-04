import { NextRequest, NextResponse } from 'next/server';
import { getSessionAdmin, logAudit } from '@/lib/auth';
import { ensureDbReady } from '@/lib/db';

export async function POST(req: NextRequest) {
  const staff = await getSessionAdmin();
  if (!staff) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (staff.role !== 'hipro_management' && staff.role !== 'super_admin') {
    return NextResponse.json(
      { error: 'Hanya HIPRO Management atau Super Admin yang dapat menetapkan segmen hotel.' },
      { status: 403 }
    );
  }

  try {
    const { hotelId, segment, segmentReason } = await req.json();
    if (!hotelId || !segmentReason?.trim()) {
      return NextResponse.json({ error: 'Hotel dan alasan klasifikasi wajib diisi.' }, { status: 400 });
    }

    const db = await ensureDbReady();
    const hRes = await db.execute({ sql: 'SELECT data_coverage_pct FROM hotels WHERE id = ?', args: [hotelId] });
    if (hRes.rows.length === 0) {
      return NextResponse.json({ error: 'Hotel tidak ditemukan.' }, { status: 404 });
    }

    const coverage = Number((hRes.rows[0] as any).data_coverage_pct ?? 0);
    if (coverage < 40 && segment) {
      return NextResponse.json(
        { error: `Cakupan data baru ${coverage}% (< 40%). Hotel dengan data tidak lengkap harus tetap "Belum diklasifikasikan".` },
        { status: 400 }
      );
    }

    await db.execute({
      sql: 'UPDATE hotels SET segment = ?, segment_reason = ? WHERE id = ?',
      args: [segment || null, segmentReason.trim(), hotelId],
    });

    await logAudit({
      staff,
      hotelId,
      action: 'segmentation.decide',
      entityType: 'hotel',
      entityId: hotelId,
      details: `${segment || 'Belum diklasifikasikan'} — ${segmentReason}`,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal menyimpan segmentasi.' }, { status: 500 });
  }
}
