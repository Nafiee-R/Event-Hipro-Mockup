import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../lib/hiproPageGuard';
import { getHotelsForStaff } from '../../../lib/hipro';
import SegmentationClient from '../../../components/hipro/SegmentationClient';

export const revalidate = 0;

export default async function HiproSegmentationPage() {
  const staff = await requireHiproSession();
  if (staff.role !== 'super_admin' && staff.role !== 'hipro_management') {
    return (
      <AccessDeniedView
        staff={staff}
        message="Hanya HIPRO Management atau Super Admin yang dapat mengakses Matriks Segmentasi 2x2 Portofolio."
      />
    );
  }

  const hotels = await getHotelsForStaff(staff);

  return (
    <HiproShell staff={staff}>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Portal B · Modul E · Portfolio Segmentation
          </p>
          <h1 className="font-serif text-3xl font-bold text-ivory mt-1">
            Matriks Segmentasi 2x2 (11 Hotel HIPRO)
          </h1>
          <p className="text-xs text-warmGray mt-1">
            Pemetaan berdasarkan <strong>Current Hotel Performance</strong> vs <strong>Business &amp; Asset Potential</strong>. Hotel dengan kelengkapan data &lt; 40% otomatis tertahan agar tidak diklasifikasikan tanpa bukti.
          </p>
        </div>

        <SegmentationClient hotels={hotels} role={staff.role} />
      </div>
    </HiproShell>
  );
}
