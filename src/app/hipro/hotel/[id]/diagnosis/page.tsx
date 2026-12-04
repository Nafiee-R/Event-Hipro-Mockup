import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../../../lib/hiproPageGuard';
import { getHotelByIdScoped } from '../../../../../lib/hipro';
import { ensureDbReady } from '../../../../../lib/db';
import HotelSubNav from '../../../../../components/hipro/HotelSubNav';
import DiagnosisClient from '../../../../../components/hipro/DiagnosisClient';
import { DiagnosisItem } from '../../../../../lib/types';

export const revalidate = 0;

export default async function HotelDiagnosisPage({ params }: { params: { id: string } }) {
  const staff = await requireHiproSession();
  const hotel = await getHotelByIdScoped(staff, params.id);
  if (!hotel) return <AccessDeniedView staff={staff} />;

  const db = await ensureDbReady();
  const res = await db.execute({
    sql: 'SELECT * FROM diagnosis_items WHERE hotel_id = ? ORDER BY dimension ASC, id ASC',
    args: [hotel.id],
  });

  const items = res.rows as unknown as DiagnosisItem[];

  return (
    <HiproShell staff={staff}>
      <HotelSubNav hotelId={hotel.id} hotelName={hotel.name} isPilot={hotel.is_pilot === 1} />
      <div className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Modul C · Standardized 6-Dimension Diagnosis
          </p>
          <p className="text-xs text-warmGray mt-1">
            Membedakan secara eksplisit antara <strong>Aktual terverifikasi</strong>, <strong>Perlu validasi</strong>, <strong>Asumsi</strong>, dan <strong>Hipotesis</strong>. Hipotesis tidak otomatis menjadi akar masalah sebelum divalidasi.
          </p>
        </div>

        <DiagnosisClient hotelId={hotel.id} role={staff.role} initialItems={items} />
      </div>
    </HiproShell>
  );
}
