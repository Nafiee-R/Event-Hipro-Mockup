import React from 'react';
import { requireHiproSession, HiproShell } from '../../../lib/hiproPageGuard';
import { getEventAnalyticsForStaff } from '../../../lib/hipro';
import EventEvaluationClient from '../../../components/hipro/EventEvaluationClient';
import EventScenarioCalculator from '../../../components/hipro/EventScenarioCalculator';

export const revalidate = 0;

export default async function EventEvaluationPage() {
  const staff = await requireHiproSession();
  const { events } = await getEventAnalyticsForStaff(staff);

  return (
    <HiproShell staff={staff}>
      <div className="space-y-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Review &amp; Keputusan Program Event
          </p>
          <h1 className="font-serif text-3xl font-bold text-ivory mt-1">
            Evaluasi &amp; Tindak Lanjut Event
          </h1>
          <p className="text-xs text-warmGray mt-1">
            Catat keputusan Ulangi, Sesuaikan, atau Hentikan konsep event berdasarkan hasil sesi (mode simulasi lokal).
          </p>
        </div>

        <EventScenarioCalculator />

        {events.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#1C1815] border border-[#342C24] text-sm text-warmGray">
            Belum ada data event untuk dievaluasi pada lokasi ini.
          </div>
        ) : (
          <EventEvaluationClient events={events} />
        )}
      </div>
    </HiproShell>
  );
}
