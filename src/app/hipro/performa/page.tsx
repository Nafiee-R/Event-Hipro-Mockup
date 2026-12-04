import React from 'react';
import { requireHiproSession, HiproShell } from '../../../lib/hiproPageGuard';
import { getEventAnalyticsForStaff } from '../../../lib/hipro';
import StatusBadge from '../../../components/hipro/StatusBadge';
import { formatPriceIDR } from '../../../lib/date';

export const revalidate = 0;

export default async function EventPerformancePage() {
  const staff = await requireHiproSession();
  const { events } = await getEventAnalyticsForStaff(staff);

  return (
    <HiproShell staff={staff}>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Funnel Sesi &amp; Kontribusi Event
          </p>
          <h1 className="font-serif text-3xl font-bold text-ivory mt-1">Performa Event &amp; Sesi</h1>
          <p className="text-xs text-warmGray mt-1">
            Bandingkan keterisian kapasitas, tingkat kehadiran (check-in), dan omzet tiket neto per sesi.
          </p>
        </div>

        {events.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#1C1815] border border-[#342C24] text-sm text-warmGray">
            Belum ada data event untuk properti yang ditugaskan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map((ev) => {
              const fillPct = ev.capacity > 0 ? Math.round((ev.registered_participants / ev.capacity) * 100) : 0;
              const attPct =
                ev.registered_participants > 0
                  ? Math.round((ev.checked_in_participants / ev.registered_participants) * 100)
                  : null;
              return (
                <div key={ev.id} className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono text-brass">
                        {ev.sku || ev.category} · {ev.venue_name}
                      </span>
                      <h2 className="font-serif text-xl font-bold text-ivory mt-0.5">{ev.title}</h2>
                    </div>
                    <StatusBadge label="Demo" />
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-warmGray">Keterisian (Peserta ÷ Kapasitas)</span>
                      <span className="text-ivory font-semibold">
                        {ev.registered_participants} / {ev.capacity} ({fillPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#12100E] rounded-full overflow-hidden">
                      <div className="h-full bg-brass rounded-full" style={{ width: `${Math.min(100, fillPct)}%` }} />
                    </div>

                    <div className="flex justify-between pt-1">
                      <span className="text-warmGray">Kehadiran (Check-in ÷ Terkonfirmasi)</span>
                      <span className="text-ivory font-semibold">
                        {attPct !== null ? `${ev.checked_in_participants} hadir (${attPct}%)` : 'Belum tersedia'}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-warmGray">Omzet Tiket Neto (Simulasi)</span>
                      <span className="text-brass font-bold">
                        Rp {Number(ev.net_ticket_revenue_idr || 0).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-warmGray">F&amp;B Attachment / Biaya Langsung</span>
                      <span className="text-warmGray">Data belum tersedia</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </HiproShell>
  );
}
