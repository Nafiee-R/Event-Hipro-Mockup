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
      dimension,
      question,
      actualValue,
      benchmarkValue,
      gapNote,
      finding,
      hypothesis,
      claimType,
      status,
      reviewerComment,
      action,
    } = body;

    if (!hotelId || !canAccessHotel(staff, hotelId)) {
      return NextResponse.json({ error: 'Akses ditolak untuk properti ini.' }, { status: 403 });
    }

    const db = await ensureDbReady();
    const nowIso = new Date().toISOString();

    // Only HIPRO Management or Super Admin can validate or return with reviewer status
    if (action === 'validate' || action === 'return') {
      if (staff.role !== 'hipro_management' && staff.role !== 'super_admin') {
        return NextResponse.json(
          { error: 'Hanya HIPRO Management atau Super Admin yang dapat memvalidasi atau mengembalikan diagnosis.' },
          { status: 403 }
        );
      }
      const nextStatus = action === 'validate' ? 'Validated' : 'In Progress';
      const nextClaimType = action === 'validate' ? 'Aktual terverifikasi' : claimType || 'Perlu validasi';
      await db.execute({
        sql: `UPDATE diagnosis_items SET status = ?, claim_type = ?, reviewer_comment = ?, updated_by = ?, updated_at = ? WHERE id = ? AND hotel_id = ?`,
        args: [nextStatus, nextClaimType, reviewerComment || null, staff.adminId, nowIso, id, hotelId],
      });
      await logAudit({
        staff,
        hotelId,
        action: `diagnosis.${action}`,
        entityType: 'diagnosis_item',
        entityId: id,
        details: reviewerComment || nextStatus,
      });
      return NextResponse.json({ success: true, status: nextStatus });
    }

    // Management or Admin creates/updates diagnosis item
    const nextStatus = action === 'submit' ? 'Pending Review' : status || 'In Progress';
    if (id) {
      await db.execute({
        sql: `
          UPDATE diagnosis_items
          SET actual_value = ?, benchmark_value = ?, gap_note = ?, finding = ?, hypothesis = ?, claim_type = ?, status = ?, updated_by = ?, updated_at = ?
          WHERE id = ? AND hotel_id = ?
        `,
        args: [
          actualValue ?? null,
          benchmarkValue ?? null,
          gapNote ?? null,
          finding ?? null,
          hypothesis ?? null,
          claimType || 'Hipotesis',
          nextStatus,
          staff.adminId,
          nowIso,
          id,
          hotelId,
        ],
      });
      if (action === 'submit') {
        await db.execute({
          sql: `UPDATE hotels SET diagnosis_status = 'Pending Review' WHERE id = ?`,
          args: [hotelId],
        });
      }
      await logAudit({
        staff,
        hotelId,
        action: action === 'submit' ? 'diagnosis.submit' : 'diagnosis.update',
        entityType: 'diagnosis_item',
        entityId: id,
        details: `${dimension}: ${claimType || 'Hipotesis'}`,
      });
      return NextResponse.json({ success: true, id, status: nextStatus });
    }

    const newId = 'diag_' + Date.now();
    await db.execute({
      sql: `
        INSERT INTO diagnosis_items (id, hotel_id, dimension, question, actual_value, benchmark_value, gap_note, finding, hypothesis, claim_type, status, updated_by, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        newId,
        hotelId,
        dimension || 'Asset Productivity',
        question || 'Hipotesis baru',
        actualValue || null,
        benchmarkValue || null,
        gapNote || null,
        finding || null,
        hypothesis || null,
        claimType || 'Hipotesis',
        nextStatus,
        staff.adminId,
        nowIso,
      ],
    });
    await logAudit({
      staff,
      hotelId,
      action: 'diagnosis.create',
      entityType: 'diagnosis_item',
      entityId: newId,
      details: dimension,
    });
    return NextResponse.json({ success: true, id: newId, status: nextStatus });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal menyimpan diagnosis.' }, { status: 500 });
  }
}
