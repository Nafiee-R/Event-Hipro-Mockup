import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../../../lib/hiproPageGuard';
import { getHotelByIdScoped } from '../../../../../lib/hipro';
import { ensureDbReady } from '../../../../../lib/db';
import HotelSubNav from '../../../../../components/hipro/HotelSubNav';
import TransformationClient from '../../../../../components/hipro/TransformationClient';
import { TransformationPlan } from '../../../../../lib/types';

export const revalidate = 0;

export default async function HotelTransformationPage({ params }: { params: { id: string } }) {
  const staff = await requireHiproSession();
  const hotel = await getHotelByIdScoped(staff, params.id);
  if (!hotel) return <AccessDeniedView staff={staff} />;

  const db = await ensureDbReady();
  const res = await db.execute({
    sql: 'SELECT * FROM transformation_plans WHERE hotel_id = ? ORDER BY updated_at DESC',
    args: [hotel.id],
  });

  return (
    <HiproShell staff={staff}>
      <HotelSubNav hotelId={hotel.id} hotelName={hotel.name} isPilot={hotel.is_pilot === 1} />
      <div className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Modul G · Transformation Workspace &amp; Approval Workflow
          </p>
          <p className="text-xs text-warmGray mt-1">
            Alur persetujuan 7 tahap: Draft → Submitted → Under Review → Approved → In Progress → Completed → Evaluated.
          </p>
        </div>

        <TransformationClient
          hotelId={hotel.id}
          role={staff.role}
          initialPlans={res.rows as unknown as TransformationPlan[]}
        />
      </div>
    </HiproShell>
  );
}
