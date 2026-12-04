import { NextRequest, NextResponse } from 'next/server';
import { getSessionAdmin, canAccessHotel } from '@/lib/auth';
import { getEventAnalyticsForStaff } from '@/lib/hipro';

export async function GET(req: NextRequest) {
  const staff = await getSessionAdmin();
  if (!staff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const hotelId = searchParams.get('hotelId') || undefined;

  if (hotelId && hotelId !== 'all' && !canAccessHotel(staff, hotelId)) {
    return NextResponse.json({ error: 'Akses ekspor ditolak untuk properti ini.' }, { status: 403 });
  }

  const { events } = await getEventAnalyticsForStaff(staff, hotelId);

  const meta = [
    `# Laporan Event HIPRO`,
    `# Role: ${staff.role}`,
    `# Scope Hotel: ${hotelId || (staff.role === 'hotel_gm' || staff.role === 'hotel_team' ? staff.assigned_hotel_id : 'all')}`,
    `# Sumber: Database Event Existing + Transaksi Simulasi Demo`,
  ];

  const header = [
    'Event ID',
    'Judul Event',
    'Pilar / Kategori',
    'Lokasi / Ruang',
    'Tanggal Mulai (WIB)',
    'Status Publikasi',
    'Kapasitas',
    'Peserta Terdaftar',
    'Peserta Hadir (Check-In)',
    'Omzet Tiket Neto Simulasi (IDR)',
    'F&B Attachment',
    'Status Data',
  ].join(',');

  const rows = events.map((ev) =>
    [
      ev.id,
      `"${ev.title}"`,
      `"${ev.core_pillar || ev.category}"`,
      `"${ev.venue_name}"`,
      `"${ev.starts_at}"`,
      `"${ev.publication_status}"`,
      ev.capacity,
      ev.registered_participants,
      ev.checked_in_participants,
      ev.net_ticket_revenue_idr,
      '"Data belum tersedia"',
      '"Simulasi Demo"',
    ].join(',')
  );

  const csv = [...meta, header, ...rows].join('\n');

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="hipro-event-report-${hotelId || 'all'}.csv"`,
    },
  });
}
