import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../../../lib/hiproPageGuard';
import { getHotelByIdScoped } from '../../../../../lib/hipro';
import { ensureDbReady } from '../../../../../lib/db';
import HotelSubNav from '../../../../../components/hipro/HotelSubNav';
import StatusBadge from '../../../../../components/hipro/StatusBadge';
import { formatPriceIDR } from '../../../../../lib/date';
import { Warehouse, Clock } from 'lucide-react';

export const revalidate = 0;

export default async function HotelAssetProductivityPage({ params }: { params: { id: string } }) {
  const staff = await requireHiproSession();
  const hotel = await getHotelByIdScoped(staff, params.id);
  if (!hotel) return <AccessDeniedView staff={staff} />;

  const db = await ensureDbReady();
  const res = await db.execute({
    sql: 'SELECT * FROM asset_productivity WHERE hotel_id = ? ORDER BY asset_name ASC',
    args: [hotel.id],
  });
  const assets = res.rows as any[];

  return (
    <HiproShell staff={staff}>
      <HotelSubNav hotelId={hotel.id} hotelName={hotel.name} isPilot={hotel.is_pilot === 1} />

      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Modul H · Asset Productivity &amp; Space Utilization
          </p>
          <p className="text-xs text-warmGray mt-1">
            Evaluasi jam operasional tersedia, jam terpakai, tingkat utilisasi, pendapatan per jam tersedia (RevPAH), biaya langsung, dan attachment F&amp;B.
          </p>
        </div>

        {assets.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#141D19] border border-[#24332C] text-center text-sm text-warmGray">
            Belum ada aset yang didaftarkan untuk properti ini. Modul bersifat konfigurabel agar setiap hotel dapat menambahkan aset komersialnya masing-masing.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {assets.map((a) => {
              const avail = Number(a.available_hours_month || 0);
              const booked = Number(a.booked_hours_month || 0);
              const utilPct = avail > 0 ? Math.round((booked / avail) * 100) : 0;
              const rev = Number(a.revenue_idr || 0);
              const cost = Number(a.direct_cost_idr || 0);
              const margin = rev - cost;
              const revPah = avail > 0 ? Math.round(rev / avail) : 0;

              return (
                <div key={a.id} className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-brass font-semibold">
                        {a.asset_type}
                      </span>
                      <h2 className="font-serif text-xl font-bold text-ivory flex items-center gap-2 mt-0.5">
                        <Warehouse className="w-4 h-4 text-brass" />
                        <span>{a.asset_name}</span>
                      </h2>
                    </div>
                    <StatusBadge label={a.data_label || 'Perlu validasi'} />
                  </div>

                  {/* Utilization Bar */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-warmGray">Utilisasi Bulanan ({booked} / {avail} jam)</span>
                      <span className="font-bold text-brass">{utilPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#0F1613] overflow-hidden">
                      <div className="h-full bg-brass rounded-full" style={{ width: `${Math.min(utilPct, 100)}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
                    <div className="p-2.5 rounded-xl bg-[#0F1613] border border-[#202E27]">
                      <p className="text-[10px] text-warmGray">Pendapatan</p>
                      <p className="font-semibold text-ivory mt-0.5">{formatPriceIDR(rev)}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0F1613] border border-[#202E27]">
                      <p className="text-[10px] text-warmGray">Margin Kontribusi</p>
                      <p className="font-semibold text-emerald-300 mt-0.5">{formatPriceIDR(margin)}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0F1613] border border-[#202E27]">
                      <p className="text-[10px] text-warmGray">Rev / Jam Tersedia</p>
                      <p className="font-semibold text-ivory mt-0.5">{formatPriceIDR(revPah)}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0F1613] border border-[#202E27]">
                      <p className="text-[10px] text-warmGray">F&amp;B Attachment</p>
                      <p className="font-semibold text-brass mt-0.5">
                        {a.fb_attachment_pct != null ? `${a.fb_attachment_pct}%` : 'N/A'}
                      </p>
                    </div>
                  </div>

                  {a.idle_window_note && (
                    <div className="flex items-start gap-2 text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                      <Clock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>Periode Idle / Potensi: {a.idle_window_note}</span>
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
