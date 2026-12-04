import React from 'react';
import Link from 'next/link';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../../lib/hiproPageGuard';
import { getHotelByIdScoped, getEventAnalyticsForStaff } from '../../../../lib/hipro';
import HotelSubNav from '../../../../components/hipro/HotelSubNav';
import StatusBadge from '../../../../components/hipro/StatusBadge';
import { formatPriceIDR } from '../../../../lib/date';
import { ArrowRight, MapPin, BedDouble, UserCheck, AlertCircle } from 'lucide-react';

export const revalidate = 0;

function formatBillionIDR(amount: number | null | undefined) {
  if (amount == null) return 'Data Belum Tersedia';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(2)} Miliar`;
  }
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

export default async function HotelProfilePage({ params }: { params: { id: string } }) {
  const staff = await requireHiproSession();
  const hotel = await getHotelByIdScoped(staff, params.id);

  if (!hotel) {
    return <AccessDeniedView staff={staff} />;
  }

  const { events } = await getEventAnalyticsForStaff(staff, hotel.id);
  const totalBookings = events.reduce((a, e) => a + e.valid_bookings, 0);
  const totalRevenue = events.reduce((a, e) => a + e.net_ticket_revenue_idr, 0);

  return (
    <HiproShell staff={staff}>
      <HotelSubNav hotelId={hotel.id} hotelName={hotel.name} isPilot={hotel.is_pilot === 1} />

      <div className="space-y-6">
        {/* Property Identity & Status */}
        <div className="p-6 rounded-2xl bg-[#141D19] border border-[#24332C] space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-brass font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>{hotel.city} · {hotel.category}</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-ivory">Profil Properti &amp; Baseline Kinerja</h2>
              <p className="text-sm text-warmGray max-w-3xl">{hotel.positioning}</p>
            </div>
            <StatusBadge label={hotel.data_status_label || 'Belum tersedia'} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-[#202E27] text-xs">
            <div>
              <p className="text-warmGray flex items-center gap-1"><BedDouble className="w-3.5 h-3.5 text-brass" /> Inventori Kamar</p>
              <p className="font-semibold text-ivory text-base mt-1">{hotel.room_count || 'Belum tersedia'}</p>
            </div>
            <div>
              <p className="text-warmGray flex items-center gap-1"><UserCheck className="w-3.5 h-3.5 text-brass" /> GM / PIC Properti</p>
              <p className="font-semibold text-ivory text-base mt-1">{hotel.gm_pic || 'Belum ditunjuk'}</p>
            </div>
            <div>
              <p className="text-warmGray">Status Diagnosis</p>
              <p className="font-semibold text-ivory text-base mt-1">{hotel.diagnosis_status}</p>
            </div>
            <div>
              <p className="text-warmGray">Status Transformasi</p>
              <p className="font-semibold text-brass text-base mt-1">{hotel.transformation_status}</p>
            </div>
          </div>
        </div>

        {/* Financial & Operational Baseline */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-[#141D19] border border-[#24332C]">
            <p className="text-xs text-warmGray">Okupansi Aktual vs Budget</p>
            <p className="font-serif text-2xl font-bold text-ivory mt-1">
              {hotel.occupancy_pct != null ? `${hotel.occupancy_pct}%` : 'Belum tersedia'}
            </p>
            <p className="text-[11px] text-warmGray mt-1">
              {hotel.budget_occupancy_pct != null ? `Budget: ${hotel.budget_occupancy_pct}%` : 'Belum ada data budget'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#141D19] border border-[#24332C]">
            <p className="text-xs text-warmGray">ADR &amp; RevPAR</p>
            <p className="font-serif text-2xl font-bold text-ivory mt-1">
              {hotel.adr_idr != null ? formatPriceIDR(hotel.adr_idr) : 'Belum tersedia'}
            </p>
            <p className="text-[11px] text-warmGray mt-1">
              {hotel.revpar_idr != null ? `RevPAR: ${formatPriceIDR(hotel.revpar_idr)}` : 'RevPAR belum tersedia'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#141D19] border border-[#24332C]">
            <p className="text-xs text-warmGray">GOP (Gross Operating Profit)</p>
            <p className={`font-serif text-2xl font-bold mt-1 ${hotel.gop_idr != null && hotel.gop_idr < 0 ? 'text-rose-300' : 'text-ivory'}`}>
              {formatBillionIDR(hotel.gop_idr)}
            </p>
            <p className="text-[11px] text-warmGray mt-1">
              {hotel.is_pilot === 1 ? 'Budget: +Rp 23.90 M (Perlu rekonsiliasi)' : 'Menunggu laporan resmi'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#141D19] border border-[#24332C]">
            <p className="text-xs text-warmGray">Kelengkapan Data (Coverage)</p>
            <p className="font-serif text-2xl font-bold text-brass mt-1">{hotel.data_coverage_pct}%</p>
            <p className="text-[11px] text-warmGray mt-1">
              Segmen: {hotel.segment || 'Belum diklasifikasikan'}
            </p>
          </div>
        </div>

        {/* Pilot Experience Summary OR Non-Pilot Empty State */}
        {hotel.is_pilot === 1 ? (
          <div className="p-5 rounded-2xl bg-[#141D19] border border-brass/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-brass font-semibold">Pilot GHdD Experience</p>
              <p className="text-sm text-ivory mt-1">
                {events.length} program pengalaman aktif · {totalBookings} transaksi simulasi · Omzet tiket {formatPriceIDR(totalRevenue)}
              </p>
            </div>
            <Link
              href="/hipro/performa"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brass text-ink text-xs font-bold whitespace-nowrap w-fit"
            >
              <span>Detail Performa Experience</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-warmGray space-y-1">
              <p className="font-semibold text-ivory">Properti Non-Pilot — Data Aktual Belum Tersedia</p>
              <p>
                Sesuai prinsip HIPRO (*Standardize the Methodology, Customize the Solution*), properti ini belum diasumsikan memiliki masalah atau solusi yang sama dengan GHdD. Silakan mulai dari{' '}
                <Link href={`/hipro/hotel/${hotel.id}/diagnosis`} className="text-brass underline">
                  Diagnosis 6 Dimensi
                </Link>{' '}
                dan{' '}
                <Link href={`/hipro/hotel/${hotel.id}/bukti`} className="text-brass underline">
                  Bukti &amp; Data Register
                </Link>.
              </p>
            </div>
          </div>
        )}
      </div>
    </HiproShell>
  );
}
