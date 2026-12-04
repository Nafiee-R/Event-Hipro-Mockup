import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireHiproSession, HiproShell } from '../../lib/hiproPageGuard';
import { getHotelsForStaff, getEventAnalyticsForStaff } from '../../lib/hipro';
import StatusBadge from '../../components/hipro/StatusBadge';
import {
  Building2,
  AlertTriangle,
  TrendingDown,
  ArrowRight,
  Download,
  ShieldCheck,
  Grid2x2,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import { formatPriceIDR } from '../../lib/date';

export const revalidate = 0;

function formatBillionIDR(amount: number | null | undefined) {
  if (amount == null) return 'Data Belum Tersedia';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(2)} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(0)} Jt`;
  }
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

export default async function HiproPortfolioDashboardPage({
  searchParams,
}: {
  searchParams: { segment?: string; status?: string };
}) {
  const staff = await requireHiproSession();

  // Hotel Department Team cannot access confidential portfolio-wide financials
  if (staff.role === 'hotel_team') {
    if (staff.assigned_hotel_id) {
      redirect(`/hipro/hotel/${staff.assigned_hotel_id}/aksi`);
    }
    return (
      <HiproShell staff={staff}>
        <div className="max-w-lg mx-auto mt-16 p-8 rounded-2xl bg-[#141D19] border border-amber-500/30 text-center space-y-3">
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-ivory">Belum Ada Penugasan Properti</h1>
          <p className="text-sm text-warmGray">
            Akun Hotel Department Team Anda belum ditugaskan ke properti mana pun. Hubungi HIPRO Super Admin.
          </p>
        </div>
      </HiproShell>
    );
  }

  if (staff.role === 'hotel_gm' && !staff.assigned_hotel_id) {
    return (
      <HiproShell staff={staff}>
        <div className="max-w-lg mx-auto mt-16 p-8 rounded-2xl bg-[#141D19] border border-amber-500/30 text-center space-y-3">
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-ivory">Belum Ada Penugasan Properti</h1>
          <p className="text-sm text-warmGray">
            Akun Hotel General Manager Anda belum ditugaskan ke hotel mana pun. Hubungi HIPRO Super Admin.
          </p>
        </div>
      </HiproShell>
    );
  }

  const [hotels, eventAnalytics] = await Promise.all([
    getHotelsForStaff(staff),
    getEventAnalyticsForStaff(staff, staff.role === 'hotel_gm' ? staff.assigned_hotel_id || undefined : 'all'),
  ]);

  let filteredHotels = hotels;
  if (searchParams?.segment && searchParams.segment !== 'all') {
    filteredHotels = filteredHotels.filter((h) => (h.segment || 'Belum diklasifikasikan') === searchParams.segment);
  }
  if (searchParams?.status && searchParams.status !== 'all') {
    filteredHotels = filteredHotels.filter((h) => h.transformation_status === searchParams.status);
  }

  const pilotHotel = hotels.find((h) => h.is_pilot === 1 || h.id === 'ghdd');
  const hotelsWithData = hotels.filter((h) => h.occupancy_pct != null);
  const avgOccupancy =
    hotelsWithData.length > 0
      ? hotelsWithData.reduce((acc, h) => acc + (h.occupancy_pct || 0), 0) / hotelsWithData.length
      : null;

  const validatedCount = hotels.filter((h) => h.diagnosis_status === 'Validated').length;
  const activeTransformCount = hotels.filter((h) =>
    ['Approved', 'In Progress', 'Completed', 'Evaluated'].includes(h.transformation_status)
  ).length;

  const simTicketRevenue = eventAnalytics.events.reduce((acc, e) => acc + e.net_ticket_revenue_idr, 0);
  const simBookings = eventAnalytics.events.reduce((acc, e) => acc + e.valid_bookings, 0);

  return (
    <HiproShell staff={staff}>
      <div className="space-y-8">
        {/* Enterprise Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-brass font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Portal B · HIPRO Transformation Hub</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-1">
              {staff.role === 'hotel_gm'
                ? `Executive Dashboard · ${hotels[0]?.name || 'Properti Saya'}`
                : 'Portfolio Transformation Dashboard (11 Hotel)'}
            </h1>
            <p className="text-xs sm:text-sm text-warmGray mt-1">
              Filosofi Inti: <span className="text-ivory font-semibold">Standardize the Methodology, Customize the Solution.</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/hipro/hotel"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16211C] hover:bg-[#1E2D26] border border-[#2A3B33] text-ivory text-xs font-semibold"
            >
              <Building2 className="w-4 h-4 text-brass" />
              <span>Direktori 11 Hotel</span>
            </Link>
            <a
              href={`/api/hipro/export${staff.role === 'hotel_gm' && staff.assigned_hotel_id ? `?hotelId=${staff.assigned_hotel_id}` : ''}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brass hover:bg-brass-light text-ink text-xs font-bold"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor Laporan (CSV)</span>
            </a>
          </div>
        </div>

        {/* Top KPI Scorecard (Portfolio Level) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C]">
            <p className="text-[11px] uppercase tracking-wider text-warmGray font-semibold">Cakupan Portofolio</p>
            <p className="font-serif text-3xl font-bold text-ivory mt-1">{hotels.length} Properti</p>
            <p className="text-xs text-warmGray mt-2">
              {pilotHotel ? `1 Pilot Aktif (${pilotHotel.name})` : 'Scoped Property'} · {hotelsWithData.length} dengan data awal
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-wider text-warmGray font-semibold">Okupansi (Data Tersedia)</p>
              <StatusBadge label="Perlu validasi" />
            </div>
            <p className="font-serif text-3xl font-bold text-brass mt-1">
              {avgOccupancy != null ? `${avgOccupancy.toFixed(1)}%` : 'Belum tersedia'}
            </p>
            <p className="text-xs text-warmGray mt-2">
              {pilotHotel?.budget_occupancy_pct != null
                ? `Pilot GHdD vs Budget ${pilotHotel.budget_occupancy_pct}% (Feasibility 56%)`
                : 'Menunggu input baseline resmi'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-wider text-warmGray font-semibold">GOP Pilot GHdD</p>
              <StatusBadge label="Perlu validasi" />
            </div>
            <p className="font-serif text-3xl font-bold text-rose-300 mt-1">
              {pilotHotel ? formatBillionIDR(pilotHotel.gop_idr) : 'Belum tersedia'}
            </p>
            <p className="text-xs text-warmGray mt-2">
              vs Budget +Rp 23.90 M · 10 properti lain belum tersedia
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C]">
            <p className="text-[11px] uppercase tracking-wider text-warmGray font-semibold">Progres Transformasi</p>
            <p className="font-serif text-3xl font-bold text-emerald-300 mt-1">
              {activeTransformCount} / {hotels.length}
            </p>
            <p className="text-xs text-warmGray mt-2">
              {validatedCount} diagnosis tervalidasi · {simBookings} booking pilot ({formatPriceIDR(simTicketRevenue)})
            </p>
          </div>
        </div>

        {/* GHdD Pilot Preliminary Business Diagnosis Attention Banner */}
        {pilotHotel && (
          <div className="p-6 rounded-2xl bg-[#16211C] border border-amber-500/35 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <TrendingDown className="w-5 h-5 text-amber-400 flex-shrink-0" />
                <div>
                  <h2 className="font-serif text-xl font-bold text-ivory">
                    Pilot Case Alert: Grand Hotel de Djokja (GHdD) — Preliminary Immersion Baseline
                  </h2>
                  <p className="text-xs text-warmGray">
                    Angka di bawah berasal dari coaching &amp; business immersion sebelumnya. Wajib direkonsiliasi dengan catatan resmi hotel sebelum keputusan final.
                  </p>
                </div>
              </div>
              <Link
                href="/hipro/hotel/ghdd/diagnosis"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brass text-ink text-xs font-bold whitespace-nowrap w-fit"
              >
                <span>Buka Diagnosis GHdD</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#0F1613] border border-[#24332C]">
                <p className="text-warmGray">Okupansi vs Budget</p>
                <p className="font-semibold text-ivory mt-0.5">35.2% vs 39.3% <span className="text-amber-300">(Plan 56%)</span></p>
              </div>
              <div className="p-3 rounded-xl bg-[#0F1613] border border-[#24332C]">
                <p className="text-warmGray">Kinerja F&amp;B</p>
                <p className="font-semibold text-ivory mt-0.5">~67% Budget · <span className="text-rose-300">Rugi ~Rp 2.39 M</span></p>
              </div>
              <div className="p-3 rounded-xl bg-[#0F1613] border border-[#24332C]">
                <p className="text-warmGray">Rasio Biaya &amp; Payroll</p>
                <p className="font-semibold text-ivory mt-0.5">Cost ~160% · Payroll <span className="text-rose-300">43% vs 26%</span></p>
              </div>
              <div className="p-3 rounded-xl bg-[#0F1613] border border-[#24332C]">
                <p className="text-warmGray">Energi per Kamar Terjual</p>
                <p className="font-semibold text-ivory mt-0.5">~Rp 207rb vs Rp 110rb <span className="text-amber-300">(9.7%)</span></p>
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar + 11-Hotel Comparison Table */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-ivory">
                Performa &amp; Status Transformasi Portofolio
              </h2>
              <p className="text-xs text-warmGray">
                Menampilkan data riil yang tersedia. Properti tanpa data resmi ditandai secara eksplisit sebagai &ldquo;Belum tersedia&rdquo;.
              </p>
            </div>

            {staff.role !== 'hotel_gm' && (
              <form method="GET" className="flex flex-wrap items-center gap-2">
                <select
                  name="segment"
                  defaultValue={searchParams?.segment || 'all'}
                  className="px-3 py-2 rounded-xl bg-[#141D19] border border-[#24332C] text-xs text-ivory"
                >
                  <option value="all">Semua Segmen</option>
                  <option value="Turnaround & Grow">Turnaround &amp; Grow</option>
                  <option value="Accelerate & Scale">Accelerate &amp; Scale</option>
                  <option value="Stabilize & Review">Stabilize &amp; Review</option>
                  <option value="Defend & Optimize">Defend &amp; Optimize</option>
                  <option value="Belum diklasifikasikan">Belum diklasifikasikan</option>
                </select>
                <select
                  name="status"
                  defaultValue={searchParams?.status || 'all'}
                  className="px-3 py-2 rounded-xl bg-[#141D19] border border-[#24332C] text-xs text-ivory"
                >
                  <option value="all">Semua Status Transformasi</option>
                  <option value="Draft">Draft</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Evaluated">Evaluated</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs">
                  Filter
                </button>
              </form>
            )}
          </div>

          <div className="rounded-2xl bg-[#141D19] border border-[#24332C] overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#24332C] text-warmGray uppercase tracking-wider text-[10px]">
                  <th className="p-3.5">Properti &amp; Kota</th>
                  <th className="p-3.5">Kamar</th>
                  <th className="p-3.5">Okupansi</th>
                  <th className="p-3.5">GOP</th>
                  <th className="p-3.5">Segmen 2x2</th>
                  <th className="p-3.5">Diagnosis</th>
                  <th className="p-3.5">Transformasi</th>
                  <th className="p-3.5">Status Data</th>
                  <th className="p-3.5 text-right">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#202E27]">
                {filteredHotels.map((h) => (
                  <tr key={h.id} className="hover:bg-[#18241E] transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ivory">{h.name}</span>
                        {h.is_pilot === 1 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brass text-ink">
                            PILOT
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-warmGray/80">{h.city} · {h.category}</p>
                    </td>
                    <td className="p-3.5 text-ivory">{h.room_count || '—'}</td>
                    <td className="p-3.5">
                      {h.occupancy_pct != null ? (
                        <span className="font-semibold text-ivory">
                          {h.occupancy_pct}%{' '}
                          {h.budget_occupancy_pct != null && (
                            <span className="text-warmGray font-normal">/ {h.budget_occupancy_pct}%</span>
                          )}
                        </span>
                      ) : (
                        <span className="text-warmGray/60">Belum tersedia</span>
                      )}
                    </td>
                    <td className="p-3.5">
                      {h.gop_idr != null ? (
                        <span className={h.gop_idr < 0 ? 'text-rose-300 font-semibold' : 'text-emerald-300 font-semibold'}>
                          {formatBillionIDR(h.gop_idr)}
                        </span>
                      ) : (
                        <span className="text-warmGray/60">Belum tersedia</span>
                      )}
                    </td>
                    <td className="p-3.5 text-warmGray">{h.segment || 'Belum diklasifikasikan'}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#0F1613] border border-[#2A3B33] text-ivory">
                        {h.diagnosis_status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brass/15 border border-brass/30 text-brass">
                        {h.transformation_status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <StatusBadge label={h.data_status_label || 'Belum tersedia'} />
                    </td>
                    <td className="p-3.5 text-right">
                      <Link
                        href={`/hipro/hotel/${h.id}/transformasi`}
                        className="inline-flex items-center gap-1 text-brass hover:underline font-semibold"
                      >
                        <span>Buka</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Strategic Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/hipro/segmentasi"
            className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] hover:border-brass/40 transition-all space-y-2"
          >
            <Grid2x2 className="w-5 h-5 text-brass" />
            <h3 className="font-serif text-lg font-bold text-ivory">Matriks Segmentasi 2x2</h3>
            <p className="text-xs text-warmGray">
              Evaluasi posisi Current Performance vs Business &amp; Asset Potential dengan proteksi kelengkapan data.
            </p>
          </Link>

          <Link
            href="/hipro/intervensi"
            className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] hover:border-brass/40 transition-all space-y-2"
          >
            <Compass className="w-5 h-5 text-emerald-300" />
            <h3 className="font-serif text-lg font-bold text-ivory">Pustaka Intervensi (13 Kategori)</h3>
            <p className="text-xs text-warmGray">
              Rekomendasi intervensi berbasis diagnosis masalah, kebutuhan CapEx, risiko, dan KPI target.
            </p>
          </Link>

          <Link
            href="/hipro/replikasi"
            className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] hover:border-brass/40 transition-all space-y-2"
          >
            <CheckCircle2 className="w-5 h-5 text-amber-300" />
            <h3 className="font-serif text-lg font-bold text-ivory">Knowledge &amp; Replication Library</h3>
            <p className="text-xs text-warmGray">
              Pelajari studi kasus pilot GHdD: elemen yang distandardisasi vs elemen yang wajib dikustomisasi.
            </p>
          </Link>
        </div>
      </div>
    </HiproShell>
  );
}
