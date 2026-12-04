'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Ticket } from 'lucide-react';
import { formatPriceIDR } from '../lib/date';

export default function MyBookingsClient() {
  const [code, setCode] = useState('');
  const [booking, setBooking] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    setBooking(null);
    try {
      const res = await fetch(`/api/bookings?code=${encodeURIComponent(code.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Pesanan tidak ditemukan.');
      } else {
        setBooking(data.booking);
      }
    } catch {
      setError('Gagal mencari pesanan.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;
    if (!window.confirm(`Batalkan pesanan ${booking.booking_code} (Simulasi)?`)) return;
    const res = await fetch(`/api/bookings/${booking.booking_code}/cancel`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      setBooking({ ...booking, status: 'canceled', payment_status: 'refunded' });
    } else {
      setError(data.error || 'Gagal membatalkan.');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <form onSubmit={handleLookup} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-warmGray/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Masukkan Kode Booking (cth: GHDD-A06BF4)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#1C1815] border border-[#342C24] text-sm text-ivory"
          />
        </div>
        <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-brass text-ink font-bold text-xs">
          {loading ? 'Mencari...' : 'Cari Pesanan'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
          {error}
        </div>
      )}

      {!booking && !error && (
        <div className="p-8 rounded-2xl bg-[#1C1815] border border-[#342C24] text-center space-y-3">
          <Ticket className="w-8 h-8 text-brass/60 mx-auto" />
          <p className="text-sm text-warmGray">
            Masukkan kode booking Anda untuk melihat e-ticket atau mengelola pembatalan simulasi.
          </p>
          <Link href="/agenda" className="inline-flex px-5 py-2 rounded-full bg-brass text-ink font-semibold text-xs">
            Jelajahi Kalender 2027
          </Link>
        </div>
      )}

      {booking && (
        <div className="p-6 rounded-2xl bg-[#1C1815] border border-brass/30 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-mono text-brass">{booking.booking_code}</span>
              <h2 className="font-serif text-2xl font-bold text-ivory">{booking.event_title}</h2>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${booking.status === 'canceled' ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
              {booking.status === 'canceled' ? 'Dibatalkan (Simulasi)' : booking.status}
            </span>
          </div>
          <p className="text-xs text-warmGray">
            Pemesan: <strong className="text-ivory">{booking.guest_name}</strong> ({booking.quantity} peserta) · Total:{' '}
            <strong className="text-brass">{formatPriceIDR(booking.total_idr)}</strong>
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/booking/${booking.event_slug}?code=${booking.booking_code}`}
              className="px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs"
            >
              Buka E-Ticket
            </Link>
            {booking.status !== 'canceled' && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 font-semibold text-xs"
              >
                Batalkan Pesanan (Simulasi)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
