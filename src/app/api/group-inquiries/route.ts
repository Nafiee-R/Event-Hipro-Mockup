import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbReady } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      groupType,
      organizationName,
      participantCount,
      preferredDate,
      contactName,
      contactEmail,
      contactPhone,
      notes,
      consent,
    } = body;

    if (
      !groupType ||
      !organizationName?.trim() ||
      !participantCount ||
      !preferredDate ||
      !contactName?.trim() ||
      !contactEmail?.trim() ||
      !contactPhone?.trim() ||
      !consent
    ) {
      return NextResponse.json(
        { error: 'Harap lengkapi seluruh kolom wajib dan persetujuan kontak.' },
        { status: 400 }
      );
    }

    const db = await ensureDbReady();
    const id = 'inq_' + Date.now() + '_' + crypto.randomBytes(2).toString('hex');
    const refCode = 'INQ-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const nowIso = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO group_inquiries (
          id, ref_code, group_type, organization_name, participant_count,
          preferred_date, contact_name, contact_email, contact_phone, notes, consent, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'received', ?)
      `,
      args: [
        id,
        refCode,
        groupType,
        organizationName.trim(),
        Number(participantCount),
        preferredDate,
        contactName.trim(),
        contactEmail.trim(),
        contactPhone.trim(),
        notes?.trim() || null,
        nowIso,
      ],
    });

    return NextResponse.json({
      success: true,
      refCode,
      note: 'Inquiry tercatat. Jadwal dan kapasitas belum terkunci sampai konfirmasi tim GHdD.',
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal mengirim inquiry.' }, { status: 500 });
  }
}
