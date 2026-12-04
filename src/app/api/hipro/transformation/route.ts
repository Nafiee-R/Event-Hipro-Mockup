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
      title,
      background,
      validatedRootCause,
      positioningTarget,
      reviewerComment,
      action,
    } = body;

    if (!hotelId || !canAccessHotel(staff, hotelId)) {
      return NextResponse.json({ error: 'Akses ditolak untuk properti ini.' }, { status: 403 });
    }

    const db = await ensureDbReady();
    const nowIso = new Date().toISOString();

    const directorActions = ['under_review', 'approve', 'return_draft', 'evaluate'];
    if (directorActions.includes(action)) {
      if (staff.role !== 'hipro_management' && staff.role !== 'super_admin') {
        return NextResponse.json(
          { error: 'Hanya HIPRO Management atau Super Admin yang dapat menyetujui atau mengevaluasi rencana.' },
          { status: 403 }
        );
      }
      const statusMap: Record<string, string> = {
        under_review: 'Under Review',
        approve: 'Approved',
        return_draft: 'Draft',
        evaluate: 'Evaluated',
      };
      const nextStatus = statusMap[action];
      await db.execute({
        sql: `UPDATE transformation_plans SET status = ?, reviewer_comment = ?, updated_at = ? WHERE id = ? AND hotel_id = ?`,
        args: [nextStatus, reviewerComment || null, nowIso, id, hotelId],
      });
      await db.execute({
        sql: `UPDATE hotels SET transformation_status = ? WHERE id = ?`,
        args: [nextStatus, hotelId],
      });
      await logAudit({
        staff,
        hotelId,
        action: `plan.${action}`,
        entityType: 'transformation_plan',
        entityId: id,
        details: reviewerComment || nextStatus,
      });
      return NextResponse.json({ success: true, status: nextStatus });
    }

    const mgmtStatusMap: Record<string, string> = {
      submit: 'Submitted',
      in_progress: 'In Progress',
      complete: 'Completed',
      save_draft: 'Draft',
    };
    const nextStatus = mgmtStatusMap[action || 'save_draft'] || 'Draft';

    if (id) {
      await db.execute({
        sql: `
          UPDATE transformation_plans
          SET title = COALESCE(?, title), background = COALESCE(?, background), validated_root_cause = COALESCE(?, validated_root_cause), positioning_target = COALESCE(?, positioning_target), status = ?, updated_at = ?
          WHERE id = ? AND hotel_id = ?
        `,
        args: [
          title || null,
          background || null,
          validatedRootCause || null,
          positioningTarget || null,
          nextStatus,
          nowIso,
          id,
          hotelId,
        ],
      });
      await db.execute({
        sql: `UPDATE hotels SET transformation_status = ? WHERE id = ?`,
        args: [nextStatus, hotelId],
      });
      await logAudit({
        staff,
        hotelId,
        action: `plan.${action || 'update'}`,
        entityType: 'transformation_plan',
        entityId: id,
        details: nextStatus,
      });
      return NextResponse.json({ success: true, id, status: nextStatus });
    }

    return NextResponse.json({ error: 'ID rencana wajib disertakan.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal memperbarui rencana transformasi.' }, { status: 500 });
  }
}
