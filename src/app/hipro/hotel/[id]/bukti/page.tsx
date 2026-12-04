import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../../../lib/hiproPageGuard';
import { getHotelByIdScoped } from '../../../../../lib/hipro';
import { ensureDbReady } from '../../../../../lib/db';
import HotelSubNav from '../../../../../components/hipro/HotelSubNav';
import EvidenceClient from '../../../../../components/hipro/EvidenceClient';
import { EvidenceRecord } from '../../../../../lib/types';

export const revalidate = 0;

export default async function HotelEvidencePage({ params }: { params: { id: string } }) {
  const staff = await requireHiproSession();
  const hotel = await getHotelByIdScoped(staff, params.id);
  if (!hotel) return <AccessDeniedView staff={staff} />;

  const db = await ensureDbReady();
  const [recRes, verRes] = await Promise.all([
    db.execute({
      sql: 'SELECT * FROM evidence_records WHERE hotel_id = ? ORDER BY updated_at DESC',
      args: [hotel.id],
    }),
    db.execute({
      sql: `
        SELECT v.*, r.title as evidence_title
        FROM evidence_versions v
        JOIN evidence_records r ON v.evidence_id = r.id
        WHERE r.hotel_id = ?
        ORDER BY v.created_at DESC
        LIMIT 30
      `,
      args: [hotel.id],
    }),
  ]);

  return (
    <HiproShell staff={staff}>
      <HotelSubNav hotelId={hotel.id} hotelName={hotel.name} isPilot={hotel.is_pilot === 1} />
      <div className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Modul D · Evidence &amp; Data Register
          </p>
          <p className="text-xs text-warmGray mt-1">
            Repositori bukti operasional dan keuangan dengan riwayat revisi versi dan alur validasi HIPRO Management.
          </p>
        </div>

        <EvidenceClient
          hotelId={hotel.id}
          role={staff.role}
          initialRecords={recRes.rows as unknown as EvidenceRecord[]}
          initialVersions={verRes.rows as any[]}
        />
      </div>
    </HiproShell>
  );
}
