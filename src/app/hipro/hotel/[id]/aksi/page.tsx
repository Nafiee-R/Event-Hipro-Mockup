import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../../../lib/hiproPageGuard';
import { getHotelByIdScoped } from '../../../../../lib/hipro';
import { ensureDbReady } from '../../../../../lib/db';
import HotelSubNav from '../../../../../components/hipro/HotelSubNav';
import { ListChecks, Calendar, AlertCircle } from 'lucide-react';

export const revalidate = 0;

export default async function HotelActionPlanPage({ params }: { params: { id: string } }) {
  const staff = await requireHiproSession();
  const hotel = await getHotelByIdScoped(staff, params.id);
  if (!hotel) return <AccessDeniedView staff={staff} />;

  const db = await ensureDbReady();
  const res = await db.execute({
    sql: 'SELECT * FROM action_tasks WHERE hotel_id = ? ORDER BY start_date ASC',
    args: [hotel.id],
  });
  const tasks = res.rows as any[];

  return (
    <HiproShell staff={staff}>
      <HotelSubNav hotelId={hotel.id} hotelName={hotel.name} isPilot={hotel.is_pilot === 1} />

      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Modul K · Action Plan &amp; Implementation Monitoring (Gantt View)
          </p>
          <p className="text-xs text-warmGray mt-1">
            Pemantauan item aksi, PIC, lini masa, milestone, progres persentase, serta mitigasi risiko pelaksanaan.
          </p>
        </div>

        {tasks.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#141D19] border border-[#24332C] text-center text-sm text-warmGray">
            Belum ada action plan yang dibuat untuk properti ini.
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((t) => {
              const pct = Number(t.progress_pct || 0);
              return (
                <div key={t.id} className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brass/15 text-brass border border-brass/30">
                          {t.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#0F1613] text-ivory border border-[#2A3B33]">
                          {t.status}
                        </span>
                      </div>
                      <h2 className="font-serif text-lg font-bold text-ivory flex items-center gap-2 mt-1.5">
                        <ListChecks className="w-4 h-4 text-brass flex-shrink-0" />
                        <span>{t.title}</span>
                      </h2>
                    </div>
                    <div className="text-xs text-warmGray flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brass" />
                      <span>{t.start_date} → {t.due_date}</span>
                    </div>
                  </div>

                  {/* Gantt Progress Bar */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-warmGray">PIC: <strong className="text-ivory">{t.pic}</strong> · Milestone: {t.milestone}</span>
                      <span className="font-bold text-brass">{pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#0F1613] overflow-hidden">
                      <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                  </div>

                  {t.risk_note && (
                    <div className="flex items-start gap-2 text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>Risiko: {t.risk_note}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </HiproShell>
  );
}
