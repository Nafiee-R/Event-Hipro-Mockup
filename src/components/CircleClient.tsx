'use client';

import React, { useState } from 'react';
import { Award, CheckCircle2, Clock, Sparkles, LogOut } from 'lucide-react';
import { Customer } from '../lib/types';

interface LedgerItem {
  id: string;
  description: string;
  stamps_delta: number;
  created_at: string;
}

interface CircleClientProps {
  initialCustomer: Customer | null;
  ledger: LedgerItem[];
  totalStamps: number;
}

export default function CircleClient({
  initialCustomer,
  ledger,
  totalStamps,
}: CircleClientProps) {
  const [customer, setCustomer] = useState<Customer | null>(initialCustomer);
  const [email, setEmail] = useState('tamu.circle@djokja.id');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/customer/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal masuk.');
      } else {
        setCustomer(data.customer);
        window.location.reload();
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await fetch('/api/customer/auth', { method: 'DELETE' });
    setCustomer(null);
    window.location.reload();
  };

  const benefits = [
    {
      title: 'Akses Prioritas & Diskon 10% (CIRCLE1911)',
      status: 'Aktif (Demo)',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      desc: 'Berlaku untuk pemesanan simulasi 1911 Cultural Salon, Raga Teduh, dan Heritage Journey.',
    },
    {
      title: 'Manfaat Ulang Tahun & Welcome Jamu',
      status: 'Aktif (Demo)',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      desc: 'Sajian jamu sambutan khusus saat hadir di sesi budaya bulan ulang tahun.',
    },
    {
      title: 'Kemitraan Kartu Himbara (Mandiri, BNI, BRI, BTN)',
      status: 'Usulan',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      desc: 'Kandidat program cashback & akses korporat. Aktivasi hanya setelah perjanjian terverifikasi.',
    },
    {
      title: 'Experience Series Pass (Paket 3 Sesi Kuartalan)',
      status: 'Simulasi',
      badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      desc: 'Bundel prabayar untuk mengikuti 3 pengalaman lintas pilar dalam satu kuartal dengan harga hemat.',
    },
    {
      title: 'Bring Your Circle & Creator Affiliate (BRINGCIRCLE / CREATOR-JOGJA)',
      status: 'Aktif (Demo)',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      desc: 'Kode rujukan komunitas dan kreator lifestyle/budaya dengan potongan simulasi 10% saat checkout.',
    },
    {
      title: 'Musim Perdana 2026 Early Bird',
      status: 'Kedaluwarsa',
      badgeClass: 'bg-white/10 text-warmGray border-white/15',
      desc: 'Periode penawaran prapeluncuran telah berakhir.',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Member Card / Sign-in */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#1C1815] border border-brass/30 space-y-5">
          {customer ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Keanggotaan {customer.circle_status === 'active' ? 'Aktif' : customer.circle_status}
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-ivory mt-2">{customer.name}</h2>
                  <p className="text-xs text-warmGray">{customer.email}</p>
                  <p className="text-xs text-brass mt-1 font-semibold">{customer.circle_tier}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="p-2 rounded-xl bg-[#12100E] border border-[#342C24] text-warmGray hover:text-rose-300"
                  title="Keluar Akun Tamu"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              {/* Heritage Passport */}
              <div className="p-5 rounded-xl bg-[#12100E] border border-brass/25">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brass">
                    Heritage Passport
                  </span>
                  <span className="text-sm font-bold text-ivory">{totalStamps} / 5 Stamp</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <div
                      key={idx}
                      className={`aspect-square rounded-xl border flex items-center justify-center ${
                        idx <= totalStamps
                          ? 'bg-brass/20 border-brass text-brass'
                          : 'bg-[#181411] border-[#342C24] text-warmGray/30'
                      }`}
                    >
                      <Award className="w-5 h-5" />
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-warmGray/80 mt-3">
                  Stamp hanya bertambah setelah check-in tiket yang sah (1 tiket = 1 stamp).
                </p>
              </div>
            </>
          ) : (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-ivory">Masuk / Daftar 1911 Circle</h2>
                <p className="text-xs text-warmGray mt-1">
                  Akun pelanggan terpisah dari portal staf internal. Gunakan email demo <code>tamu.circle@djokja.id</code> atau daftar baru.
                </p>
              </div>
              {error && <p className="text-xs text-rose-300">{error}</p>}
              <div>
                <label className="block text-xs font-semibold text-warmGray mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-warmGray mb-1">Nama (untuk pendaftar baru)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-brass hover:bg-brass-light text-ink font-bold text-sm min-h-[44px]"
              >
                {loading ? 'Memproses...' : 'Masuk ke 1911 Circle'}
              </button>
            </form>
          )}
        </div>

        {/* Benefits & Ledger */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-ivory">Daftar Manfaat &amp; Kemitraan</h3>
            <div className="space-y-3">
              {benefits.map((b) => (
                <div
                  key={b.title}
                  className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-ivory text-sm">{b.title}</p>
                    <p className="text-xs text-warmGray mt-1">{b.desc}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap w-fit ${b.badgeClass}`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {customer && (
            <div className="p-6 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-3">
              <h3 className="font-serif text-xl font-semibold text-ivory">Riwayat Stamp Passport</h3>
              {ledger.length === 0 ? (
                <p className="text-xs text-warmGray">
                  Belum ada stamp tercatat. Lakukan pemesanan &amp; check-in e-ticket untuk mendapatkan stamp pertama Anda.
                </p>
              ) : (
                <div className="space-y-2">
                  {ledger.map((l) => (
                    <div key={l.id} className="p-3 rounded-xl bg-[#12100E] border border-[#2E251E] flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-ivory">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        {l.description}
                      </span>
                      <span className="text-brass font-bold">+{l.stamps_delta} Stamp</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
