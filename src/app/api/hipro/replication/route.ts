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
      interventionCode,
      title,
      segmentFit,
      assetFit,
      contextSummary,
      actualOutcome,
      lessonsLearned,
      prerequisites,
      adaptationNotes,
      action,
    } = body;

    const db = await ensureDbReady();
    const nowIso = new Date().toISOString();

    if (action === 'publish') {
      if (staff.role !== 'hipro_management' && staff.role !== 'super_admin') {
        return NextResponse.json(
          { error: 'Hanya HIPRO Management atau Super Admin yang dapat menerbitkan studi kasus replikasi.' },
          { status: 403 }
        );
      }
      await db.execute({
        sql: `UPDATE replication_cases SET status = 'Published', approved_by = ?, published_at = ? WHERE id = ?`,
        args: [staff.name, nowIso, id],
      });
      await logAudit({
        staff,
        hotelId: hotelId || null,
        action: 'replication.publish',
        entityType: 'replication_case',
        entityId: id,
        details: 'Published replication case',
      });
      return NextResponse.json({ success: true, status: 'Published' });
    }

    if (!hotelId || !canAccessHotel(staff, hotelId)) {
      return NextResponse.json({ error: 'Akses ditolak untuk properti ini.' }, { status: 403 });
    }

    const newId = 'rep_' + Date.now();
    await db.execute({
      sql: `
        INSERT INTO replication_cases (
          id, hotel_id, intervention_code, title, segment_fit, asset_fit,
          context_summary, actual_outcome, lessons_learned, prerequisites, adaptation_notes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Candidate')
      `,
      args: [
        newId,
        hotelId,
        interventionCode || 'INT-EXP-01',
        title,
        segmentFit || 'Turnaround & Grow',
        assetFit || 'Pendopo / Courtyard',
        contextSummary || '',
        actualOutcome || '',
        lessonsLearned || '',
        prerequisites || '',
        adaptationNotes || '',
      ],
    });

    await logAudit({
      staff,
      hotelId,
      action: 'replication.create_candidate',
      entityType: 'replication_case',
      entityId: newId,
      details: title,
    });

    return NextResponse.json({ success: true, id: newId, status: 'Candidate' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal menyimpan studi kasus.' }, { status: 500 });
  }
}
