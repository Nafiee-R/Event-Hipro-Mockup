import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../../../lib/hiproPageGuard';
import { getHotelByIdScoped } from '../../../../../lib/hipro';
import { ensureDbReady } from '../../../../../lib/db';
import HotelSubNav from '../../../../../components/hipro/HotelSubNav';
import StatusBadge from '../../../../../components/hipro/StatusBadge';
import EventScenarioCalculator from '../../../../../components/hipro/EventScenarioCalculator';
import { AlertTriangle, Calculator } from 'lucide-react';

export const revalidate = 0;

function formatBillion(val: number) {
  return `Rp ${(Number(val || 0) / 1_000_000_000).toFixed(2)} M`;
}

export default async function HotelBusinessCasePage({ params }: { params: { id: string } }) {
  const staff = await requireHiproSession();
  if (staff.role === 'hotel_team') {
    return (
      <AccessDeniedView
        staff={staff}
        message="Informasi finansial sensitif pada Financial Business Case hanya tersedia untuk Hotel GM, HIPRO Management, dan Super Admin."
      />
    );
  }

  const hotel = await getHotelByIdScoped(staff, params.id);
  if (!hotel) return <AccessDeniedView staff={staff} />;

  const db = await ensureDbReady();
  const res = await db.execute({
    sql: 'SELECT * FROM business_cases WHERE hotel_id = ? ORDER BY annual_revenue_proj_idr DESC',
    args: [hotel.id],
  });
  const cases = res.rows as any[];

  return (
    <HiproShell staff={staff}>
      <HotelSubNav hotelId={hotel.id} hotelName={hotel.name} isPilot={hotel.is_pilot === 1} />

      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Modul I · Financial &amp; Business Case Evaluation
          </p>
          <p className="text-xs text-warmGray mt-1">
            Memisahkan secara tegas antara <strong>Proyeksi / Asumsi Model</strong> dengan <strong>Hasil Aktual Terealisasi</strong>.
          </p>
        </div>

        {/* GHdD Market Sizing & F&B Illustration Explicit Disclaimer */}
        {hotel.is_pilot === 1 && (
          <div className="p-5 rounded-2xl bg-[#16211C] border border-amber-500/35 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-ivory">
                  Pemisahan Asumsi Riset Pasar &amp; Ilustrasi Konsep (Bukan Realisasi Penjualan)
                </p>
                <p className="text-warmGray">
                  Model awal mengestimasi <strong className="text-ivory">TAM Rp 23.4 T</strong>, <strong className="text-ivory">SAM Rp 1.1 T</strong>, dan <strong className="text-ivory">SOM Rp 4.41 M/tahun (~16.200 peserta)</strong>. Ilustrasi F&amp;B sebesar <strong className="text-brass">~Rp 1.3 M/tahun</strong> berasal dari asumsi 150 pengunjung × 60% konversi F&amp;B × Rp 150.000 × 8 event/bulan — wajib diuji melalui pilot aktual.
                </p>
              </div>
            </div>
          </div>
        )}

        {cases.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#141D19] border border-[#24332C] text-center text-sm text-warmGray">
            Belum ada skenario business case untuk properti ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {cases.map((c) => (
              <div key={c.id} className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-xl font-bold text-ivory flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-brass" />
                    <span>{c.scenario_name}</span>
                  </h2>
                  <StatusBadge label={c.data_label || 'Proyeksi'} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#0F1613] border border-[#202E27]">
                    <p className="text-[10px] text-warmGray">Proyeksi Pendapatan/Thn</p>
                    <p className="font-bold text-ivory text-sm mt-0.5">{formatBillion(c.annual_revenue_proj_idr)}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0F1613] border border-[#202E27]">
                    <p className="text-[10px] text-warmGray">Proyeksi Biaya/Thn</p>
                    <p className="font-bold text-rose-300 text-sm mt-0.5">{formatBillion(c.annual_cost_proj_idr)}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0F1613] border border-[#202E27]">
                    <p className="text-[10px] text-warmGray">CapEx &amp; Payback</p>
                    <p className="font-semibold text-ivory mt-0.5">{formatBillion(c.capex_idr)} ({c.payback_months} bln)</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0F1613] border border-[#202E27]">
                    <p className="text-[10px] text-warmGray">Margin &amp; ROI</p>
                    <p className="font-semibold text-emerald-300 mt-0.5">{c.margin_pct}% · ROI {c.roi_pct}%</p>
                  </div>
                </div>

                <div className="text-[11px] text-warmGray space-y-1 pt-2 border-t border-[#202E27]">
                  <p><strong className="text-ivory">Asumsi:</strong> {c.assumptions}</p>
                  <p><strong className="text-ivory">Sumber:</strong> {c.source_note}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Interactive Sensitivity Calculator */}
        <EventScenarioCalculator />
      </div>
    </HiproShell>
  );
}
