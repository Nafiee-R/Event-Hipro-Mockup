import React from 'react';
import { requireHiproSession, HiproShell } from '../../../lib/hiproPageGuard';
import { getEventAnalyticsForStaff } from '../../../lib/hipro';
import StatusBadge from '../../../components/hipro/StatusBadge';
import { formatPriceIDR } from '../../../lib/date';

export const revalidate = 0;

export default async function EventPromotionsPage() {
  const staff = await requireHiproSession();
  const { promos } = await getEventAnalyticsForStaff(staff);

  const programs = [
    {
      name: 'The 1911 Circle (CIRCLE1911)',
      status: 'Aktif (Demo)',
      partner: 'Anggota Terdaftar Portal A',
      desc: 'Diskon simulasi 10%, akses prioritas, dan pengumpulan stamp Heritage Passport.',
      code: 'CIRCLE1911',
    },
    {
      name: 'Himbara Experience Partnership (HIMBARA-DEMO)',
      status: 'Calon Mitra (Simulasi)',
      partner: 'Mandiri, BNI, BRI, BTN',
      desc: 'Kandidat program kartu, cashback, dan paket korporat. Aktif setelah perjanjian terverifikasi.',
      code: 'HIMBARA-DEMO',
    },
    {
      name: 'Bring Your Circle & Corporate/University',
      status: 'Aktif (Demo)',
      partner: 'Komunitas, Kampus, Sekolah',
      desc: 'Kode referral BRINGCIRCLE (10%) & inquiry institusi melalui /group-booking dengan kode referensi PIC.',
      code: 'BRINGCIRCLE',
    },
    {
      name: 'Creator Affiliate Programme',
      status: 'Aktif (Demo)',
      partner: 'Kreator Lifestyle, Wellness & Budaya',
      desc: 'Kode unik CREATOR-JOGJA (10%) untuk pelacakan konversi penjualan bersih per kreator.',
      code: 'CREATOR-JOGJA',
    },
    {
      name: 'Experience Series Pass & Personalized CRM',
      status: 'Simulasi',
      partner: 'Segmentasi Minat & Kunjungan Berulang',
      desc: 'Bundel prabayar kuartalan dan segmentasi audiens berdasarkan riwayat pembelian pengalaman.',
      code: '-',
    },
  ];

  return (
    <HiproShell staff={staff}>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Atribusi Kode Promo &amp; Kemitraan
          </p>
          <h1 className="font-serif text-3xl font-bold text-ivory mt-1">Promosi &amp; Kemitraan Event</h1>
          <p className="text-xs text-warmGray mt-1">
            Pembanding baseline belum tersedia — pemesanan di bawah dicatat sebagai hasil teratribusi promo (dampak tambahan belum terukur).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {programs.map((p) => {
            const stat = promos.find((x) => x.code === p.code);
            return (
              <div key={p.name} className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-brass font-bold">{p.code}</span>
                  <StatusBadge label={p.status} />
                </div>
                <h2 className="font-serif text-xl font-bold text-ivory">{p.name}</h2>
                <p className="text-xs text-warmGray">{p.partner}</p>
                <p className="text-xs text-warmGray/80 leading-relaxed">{p.desc}</p>
                <div className="pt-3 border-t border-[#2E251E] text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-warmGray">Transaksi Teratribusi</span>
                    <span className="text-ivory font-semibold">{stat ? `${stat.redemptions} booking` : '0 booking'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-warmGray">Omzet Teratribusi</span>
                    <span className="text-brass font-semibold">{stat ? formatPriceIDR(stat.revenue_idr) : 'Rp 0'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </HiproShell>
  );
}
