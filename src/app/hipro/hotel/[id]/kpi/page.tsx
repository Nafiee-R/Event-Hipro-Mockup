import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../../../lib/hiproPageGuard';
import { getHotelByIdScoped } from '../../../../../lib/hipro';
import { ensureDbReady } from '../../../../../lib/db';
import HotelSubNav from '../../../../../components/hipro/HotelSubNav';
import { Target } from 'lucide-react';

export const revalidate = 0;

export default async function HotelKpiScorecardPage({ params }: { params: { id: string } }) {
  const staff = await requireHiproSession();
  const hotel = await getHotelByIdScoped(staff, params.id);
  if (!hotel) return <AccessDeniedView staff={staff} />;

  const db = await ensureDbReady();
  const res = await db.execute({
    sql: 'SELECT * FROM kpi_scorecards WHERE hotel_id = ? ORDER BY level ASC, name ASC',
    args: [hotel.id],
  });
  const kpis = res.rows as any[];

  const statusColor = (status: string) => {
    if (status === 'On Track') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    if (status === 'At Risk') return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    if (status === 'Off Track') return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    return 'bg-white/10 text-warmGray border-white/15';
  };

  return (
    <HiproShell staff={staff}>
      <HotelSubNav hotelId={hotel.id} hotelName={hotel.name} isPilot={hotel.is_pilot === 1} />

      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Modul J · 3-Level KPI &amp; Performance Scorecard
          </p>
          <p className="text-xs text-warmGray mt-1">
            Pemantauan KPI pada 3 tingkatan: Portofolio, Properti/Hotel, dan Inisiatif/Departemen.
          </p>
        </div>

        {kpis.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#141D19] border border-[#24332C] text-center text-sm text-warmGray">
            Belum ada KPI yang ditugaskan untuk properti ini.
          </div>
        ) : (
          <div className="rounded-2xl bg-[#141D19] border border-[#24332C] overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#24332C] text-warmGray uppercase tracking-wider text-[10px]">
                  <th className="p-3.5">Level &amp; Nama KPI</th>
                  <th className="p-3.5">Formula</th>
                  <th className="p-3.5">Baseline</th>
                  <th className="p-3.5">Target</th>
                  <th className="p-3.5">Aktual</th>
                  <th className="p-3.5">Frekuensi &amp; PIC</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#202E27]">
                {kpis.map((k) => (
                  <tr key={k.id} className="hover:bg-[#18241E]">
                    <td className="p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-brass font-semibold">
                        {k.level}
                      </span>
                      <p className="font-semibold text-ivory flex items-center gap-1.5 mt-0.5">
                        <Target className="w-3.5 h-3.5 text-brass flex-shrink-0" />
                        <span>{k.name}</span>
                      </p>
                    </td>
                    <td className="p-3.5 text-warmGray max-w-xs">{k.formula} ({k.unit})</td>
                    <td className="p-3.5 text-ivory">{k.baseline}</td>
                    <td className="p-3.5 text-brass font-semibold">{k.target}</td>
                    <td className="p-3.5 text-ivory font-semibold">{k.actual || 'Not Reported'}</td>
                    <td className="p-3.5 text-warmGray">
                      {k.frequency} · {k.owner}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statusColor(k.status)}`}>
                        {k.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </HiproShell>
  );
}
