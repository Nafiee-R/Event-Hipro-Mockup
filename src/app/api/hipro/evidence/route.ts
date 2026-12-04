import { NextRequest, NextResponse } from 'next/server';
import { getSessionAdmin, canAccessHotel, logAudit } from '@/lib/auth';
import { ensureDbReady } from '@/lib/db';

export async function POST(req: NextRequest) {
  const staff = await getSessionAdmin();
  if (!staff) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const {
      id,
      hotelId,
      period,
      category,
      title,
      metricValue,
      unit,
      source,
      claimType,
      notes,
      fileUrl,
      action,
    } = body;

    if (!hotelId || !canAccessHotel(staff, hotelId)) {
      return NextResponse.json({ error: 'Akses ditolak untuk properti ini.' }, { status: 403 });
    }

    const db = await ensureDbReady();
    const nowIso = new Date().toISOString();

    if (action === 'validate' || action === 'return') {
      if (staff.role !== 'hipro_management' && staff.role !== 'super_admin') {
        return NextResponse.json({ error: 'Hanya HIPRO Management atau Super Admin yang dapat memvalidasi bukti.' }, { status: 403 });
      }
      const nextValStatus = action === 'validate' ? 'Validated' : 'Returned';
      const nextClaimType = action === 'validate' ? 'Aktual terverifikasi' : 'Perlu validasi';
      await db.execute({
        sql: `UPDATE evidence_records SET validation_status = ?, claim_type = ?, notes = COALESCE(?, notes), updated_at = ? WHERE id = ? AND hotel_id = ?`,
        args: [nextValStatus, nextClaimType, notes || null, nowIso, id, hotelId],
      });
      await logAudit({
        staff,
        hotelId,
        action: `evidence.${action}`,
        entityType: 'evidence_record',
        entityId: id,
        details: notes || nextValStatus,
      });
      return NextResponse.json({ success: true, validation_status: nextValStatus });
    }

    // Revision of existing evidence keeps version history in evidence_versions!
    if (id) {
      const existingRes = await db.execute({
        sql: 'SELECT * FROM evidence_records WHERE id = ? AND hotel_id = ? LIMIT 1',
        args: [id, hotelId],
      });
      if (existingRes.rows.length === 0) {
        return NextResponse.json({ error: 'Bukti tidak ditemukan.' }, { status: 404 });
      }
      const existing = existingRes.rows[0] as any;
      const nextVersion = Number(existing.version || 1) + 1;

      await db.execute({
        sql: `
          UPDATE evidence_records
          SET metric_value = ?, notes = ?, claim_type = ?, validation_status = 'Pending Review', version = ?, file_url = COALESCE(?, file_url), updated_at = ?
          WHERE id = ? AND hotel_id = ?
        `,
        args: [
          metricValue || existing.metric_value,
          notes ?? existing.notes,
          claimType || existing.claim_type,
          nextVersion,
          fileUrl || null,
          nowIso,
          id,
          hotelId,
        ],
      });

      await db.execute({
        sql: `
          INSERT INTO evidence_versions (id, evidence_id, version, metric_value, notes, changed_by, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          `evdv_${id}_${nextVersion}_${Date.now()}`,
          id,
          nextVersion,
          metricValue || existing.metric_value,
          notes ?? existing.notes,
          staff.email,
          nowIso,
        ],
      });

      await logAudit({
        staff,
        hotelId,
        action: 'evidence.revise',
        entityType: 'evidence_record',
        entityId: id,
        details: `v${nextVersion}: ${metricValue}`,
      });
      return NextResponse.json({ success: true, id, version: nextVersion });
    }

    // Create new evidence record
    if (!title?.trim() || !metricValue?.trim()) {
      return NextResponse.json({ error: 'Judul dan nilai metrik wajib diisi.' }, { status: 400 });
    }
    const newId = 'evd_' + Date.now();
    await db.execute({
      sql: `
        INSERT INTO evidence_records (id, hotel_id, period, category, title, metric_value, unit, source, pic, claim_type, validation_status, notes, version, file_url, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Review', ?, 1, ?, ?)
      `,
      args: [
        newId,
        hotelId,
        period || 'Periode belum dikonfirmasi',
        category || 'Operasional',
        title.trim(),
        metricValue.trim(),
        unit || '-',
        source || 'Input Internal',
        staff.name,
        claimType || 'Perlu validasi',
        notes || null,
        fileUrl || null,
        nowIso,
      ],
    });
    await db.execute({
      sql: `INSERT INTO evidence_versions (id, evidence_id, version, metric_value, notes, changed_by, created_at) VALUES (?, ?, 1, ?, ?, ?, ?)`,
      args: [`evdv_${newId}_1`, newId, metricValue.trim(), notes || null, staff.email, nowIso],
    });
    await logAudit({
      staff,
      hotelId,
      action: 'evidence.create',
      entityType: 'evidence_record',
      entityId: newId,
      details: title,
    });
    return NextResponse.json({ success: true, id: newId, version: 1 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal menyimpan bukti.' }, { status: 500 });
  }
}
