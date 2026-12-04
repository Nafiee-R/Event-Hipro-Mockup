import { NextRequest, NextResponse } from 'next/server';
import { getSessionAdmin, hashPassword, logAudit } from '@/lib/auth';
import { ensureDbReady } from '@/lib/db';

export async function POST(req: NextRequest) {
  const staff = await getSessionAdmin();
  if (!staff || staff.role !== 'super_admin') {
    return NextResponse.json({ error: 'Hanya HIPRO Super Admin yang berwenang mengelola pengguna.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action, id, email, name, password, role, assignedHotelId, permissions, active } = body;
    const db = await ensureDbReady();

    if (action === 'update' && id) {
      await db.execute({
        sql: `UPDATE admins SET role = ?, assigned_hotel_id = ?, permissions = ?, active = ? WHERE id = ?`,
        args: [
          role || 'hotel_team',
          role === 'hotel_gm' || role === 'hotel_team' ? assignedHotelId || null : null,
          permissions || '',
          active !== undefined ? Number(active) : 1,
          id,
        ],
      });
      await logAudit({
        staff,
        hotelId: assignedHotelId || null,
        action: 'user.update',
        entityType: 'staff_user',
        entityId: id,
        details: `role=${role}, hotel=${assignedHotelId || 'all'}, active=${active}`,
      });
      return NextResponse.json({ success: true });
    }

    if (!email?.trim() || !name?.trim() || !password) {
      return NextResponse.json({ error: 'Email, nama, dan kata sandi wajib diisi.' }, { status: 400 });
    }

    const newId = 'staff_' + Date.now();
    const hash = await hashPassword(password);
    const nowIso = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO admins (id, email, password_hash, name, role, assigned_hotel_id, permissions, active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
      `,
      args: [
        newId,
        email.trim().toLowerCase(),
        hash,
        name.trim(),
        role || 'hotel_team',
        role === 'hotel_gm' || role === 'hotel_team' ? assignedHotelId || null : null,
        permissions || 'hotel.dept_update',
        nowIso,
      ],
    });

    await logAudit({
      staff,
      hotelId: assignedHotelId || null,
      action: 'user.create',
      entityType: 'staff_user',
      entityId: newId,
      details: `${email} (${role})`,
    });

    return NextResponse.json({ success: true, id: newId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Gagal menyimpan pengguna.' }, { status: 500 });
  }
}
