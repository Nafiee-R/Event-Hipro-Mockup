'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Ticket as TicketIcon,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  ArrowLeft,
  ShieldCheck,
  Clock,
  MapPin,
} from 'lucide-react';
import { Event, Booking, Ticket } from '../lib/types';
import { formatDateID, formatTimeRangeWIB, formatPriceIDR } from '../lib/date';

interface BookingFlowClientProps {
  event: Event;
  initialCode?: string;
  defaultCustomerName?: string;
  defaultCustomerEmail?: string;
}

export default function BookingFlowClient({
  event,
  initialCode,
  defaultCustomerName = '',
  defaultCustomerEmail = '',
}: BookingFlowClientProps) {
  const capacity = Number(event.capacity ?? 30);
  const booked = Number(event.booked_count ?? 0);
  const remaining = Math.max(0, capacity - booked);

  const [quantity, setQuantity] = useState(1);
  const [guestName, setGuestName] = useState(defaultCustomerName);
  const [guestEmail, setGuestEmail] = useState(defaultCustomerEmail);
  const [guestPhone, setGuestPhone] = useState('');
  const [promoCode, setPromoCode] = useState('');

  const [booking, setBooking] = useState<Booking | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkinMsg, setCheckinMsg] = useState<string | null>(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [copiedTicket, setCopiedTicket] = useState(false);

  useEffect(() => {
    if (initialCode) {
      fetch(`/api/bookings?code=${encodeURIComponent(initialCode)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.booking) {
            setBooking(data.booking);
            setTickets(data.booking.tickets || []);
          }
        })
        .catch(() => {});
    }
  }, [initialCode]);

  const handleHoldSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          quantity,
          guestName,
          guestEmail,
          guestPhone,
          promoCode,
          idempotencyKey: `hold_${event.id}_${guestEmail}_${Date.now()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menahan slot pemesanan.');
      } else {
        setBooking(data.booking);
        window.history.replaceState(null, '', `?code=${data.booking.booking_code}`);
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePay = async () => {
    if (!booking) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${booking.booking_code}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idempotencyKey: `pay_${booking.booking_code}` }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Simulasi pembayaran gagal.');
      } else {
        setBooking(data.booking);
        setTickets(data.tickets || []);
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!booking) return;
    if (!window.confirm(`Batalkan pesanan ${booking.booking_code} (Simulasi)? Kapasitas akan dikembalikan.`)) {
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${booking.booking_code}/cancel`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal membatalkan pesanan.');
      } else {
        setBooking(data.booking);
        setTickets((prev) => prev.map((t) => ({ ...t, status: 'canceled' })));
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyDetails = () => {
    if (!booking) return;
    const text = `Tiket ${event.title} | Kode: ${booking.booking_code} | Peserta: ${booking.quantity} | Total: ${formatPriceIDR(booking.total_idr)} (Simulasi)`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2500);
    });
  };

  const handleDemoCheckin = async (ticketCode: string) => {
    setCheckinMsg(null);
    setError(null);
    try {
      const res = await fetch('/api/tickets/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Check-in ditolak.');
      } else {
        setCheckinMsg(
          `${data.message}${data.stampAwarded ? ' · +1 Stamp Heritage Passport dicatat!' : ''}`
        );
        setTickets((prev) =>
          prev.map((t) =>
            t.ticket_code === ticketCode
              ? { ...t, status: 'used', checked_in_at: data.ticket.checked_in_at }
              : t
          )
        );
      }
    } catch (err: any) {
      setError(err.message || 'Gagal check-in.');
    }
  };

  const estSubtotal = Number(event.price_idr || 0) * quantity;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left: Summary Card */}
      <div className="lg:col-span-5 space-y-4">
        <div className="p-6 rounded-2xl bg-[#1C1815] border border-brass/25 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Mode Simulasi (Demo)
            </span>
            {event.product && (
              <span className="text-xs font-mono text-brass">{event.product.sku}</span>
            )}
          </div>

          <h2 className="font-serif text-2xl font-bold text-ivory">{event.title}</h2>
          <div className="space-y-2 text-xs text-warmGray">
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brass" />
              <span>
                {formatDateID(event.starts_at, true)} · {formatTimeRangeWIB(event.starts_at, event.ends_at)}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brass" />
              <span>{event.venue_name || event.venue_id}</span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#2E251E] space-y-2 text-sm">
            <div className="flex justify-between text-warmGray">
              <span>Tarif per peserta</span>
              <span className="text-ivory font-semibold">{formatPriceIDR(event.price_idr)}</span>
            </div>
            <div className="flex justify-between text-warmGray">
              <span>Kapasitas tersisa</span>
              <span className="text-ivory font-semibold">
                {remaining} / {capacity} kursi
              </span>
            </div>
            {!booking && (
              <div className="flex justify-between text-brass font-bold pt-2 border-t border-[#2E251E]">
                <span>Estimasi Subtotal ({quantity} kursi)</span>
                <span>{formatPriceIDR(estSubtotal)}</span>
              </div>
            )}
          </div>
        </div>

        <Link
          href={`/acara/${event.slug}`}
          className="inline-flex items-center gap-2 text-xs text-warmGray hover:text-brass transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke detail pengalaman</span>
        </Link>
      </div>

      {/* Right: Interactive Flow */}
      <div className="lg:col-span-7">
        {error && (
          <div className="mb-4 p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-sm flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {checkinMsg && (
          <div className="mb-4 p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-sm flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{checkinMsg}</span>
          </div>
        )}

        {/* STEP 1: Select Quantity & Guest Details */}
        {!booking && (
          <form
            onSubmit={handleHoldSubmit}
            className="p-6 sm:p-8 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-5"
          >
            <div>
              <h3 className="font-serif text-2xl font-semibold text-ivory">1. Data Peserta &amp; Kuota</h3>
              <p className="text-xs text-warmGray mt-1">
                Slot akan ditahan sementara selama 15 menit setelah Anda menekan lanjut.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warmGray mb-1.5">
                  Jumlah Peserta
                </label>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  disabled={remaining === 0}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory focus:outline-none focus:border-brass"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n} disabled={n > remaining}>
                      {n} Peserta {n > remaining ? '(Melebihi sisa)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-warmGray mb-1.5">
                  Kode Promo (Opsional)
                </label>
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="cth: CIRCLE1911 atau HIMBARA-DEMO"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory placeholder:text-warmGray/40 focus:outline-none focus:border-brass"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-warmGray mb-1.5">
                Nama Lengkap Pemesan *
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Nama sesuai identitas"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory focus:outline-none focus:border-brass"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warmGray mb-1.5">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory focus:outline-none focus:border-brass"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-warmGray mb-1.5">
                  Nomor WhatsApp / Telepon
                </label>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+628..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory focus:outline-none focus:border-brass"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || remaining === 0}
              className="w-full py-3.5 px-6 rounded-xl bg-brass hover:bg-brass-light disabled:opacity-50 text-ink font-bold text-sm transition-colors min-h-[44px]"
            >
              {remaining === 0
                ? 'Kapasitas Penuh'
                : loading
                  ? 'Memeriksa kapasitas & menahan slot...'
                  : 'Lanjut ke Simulasi Pembayaran'}
            </button>
          </form>
        )}

        {/* STEP 2: Hold Created -> Simulation Payment */}
        {booking && booking.status === 'hold' && (
          <div className="p-6 sm:p-8 rounded-2xl bg-[#1C1815] border border-brass/30 space-y-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-mono text-brass">KODE BOOKING: {booking.booking_code}</span>
                <h3 className="font-serif text-2xl font-semibold text-ivory mt-1">
                  2. Simulasi Pembayaran (Demo)
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Slot Ditahan
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E] space-y-2 text-sm">
              <div className="flex justify-between text-warmGray">
                <span>Pemesan</span>
                <span className="text-ivory">{booking.guest_name} ({booking.quantity} kursi)</span>
              </div>
              <div className="flex justify-between text-warmGray">
                <span>Harga Satuan</span>
                <span className="text-ivory">{formatPriceIDR(booking.unit_price_idr)}</span>
              </div>
              {booking.discount_idr > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Diskon Promo ({booking.promo_code})</span>
                  <span>-{formatPriceIDR(booking.discount_idr)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-brass pt-2 border-t border-[#2E251E]">
                <span>Total Bayar (Simulasi)</span>
                <span>{formatPriceIDR(booking.total_idr)}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-warmGray mb-1.5">
                Metode Pembayaran (Simulasi)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['QRIS', 'Virtual Account', 'Kartu', 'E-Wallet'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                      paymentMethod === m
                        ? 'bg-brass text-ink border-brass font-bold'
                        : 'bg-[#12100E] text-warmGray border-[#3D332A] hover:text-ivory'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 leading-relaxed">
              <strong>Status Integrasi ({paymentMethod}):</strong> Pembayaran berjalan menggunakan adapter simulasi demo. Tidak ada penagihan nyata yang dilakukan.
            </div>

            <button
              type="button"
              onClick={handleSimulatePay}
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-brass hover:bg-brass-light text-ink font-bold text-sm transition-colors min-h-[44px]"
            >
              {loading ? 'Menerbitkan e-ticket...' : 'Konfirmasi Pembayaran Simulasi & Terbitkan E-Ticket'}
            </button>
          </div>
        )}

        {/* STEP 4: Canceled State */}
        {booking && booking.status === 'canceled' && (
          <div className="p-6 sm:p-8 rounded-2xl bg-[#1C1815] border border-rose-500/30 space-y-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              Dibatalkan (Simulasi)
            </span>
            <h3 className="font-serif text-2xl font-bold text-ivory">
              Pesanan {booking.booking_code} Dibatalkan
            </h3>
            <p className="text-xs text-warmGray">
              Kapasitas kursi untuk sesi ini telah dikembalikan. Pembatalan ini berjalan dalam mode simulasi demo.
            </p>
            <Link href="/agenda" className="inline-flex px-5 py-2.5 rounded-full bg-brass text-ink font-bold text-xs">
              Lihat Kalender 2027
            </Link>
          </div>
        )}

        {/* STEP 3: Confirmed -> E-Tickets & Check-in Demo */}
        {booking && booking.status === 'confirmed' && (
          <div className="p-6 sm:p-8 rounded-2xl bg-[#1C1815] border border-emerald-500/30 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Pembayaran simulasi berhasil ({paymentMethod}) · Simulasi</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ivory">
                  E-Ticket Anda Siap
                </h3>
                <p className="text-xs font-mono text-brass mt-0.5">
                  Kode Pesanan: {booking.booking_code} · Total: {formatPriceIDR(booking.total_idr)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyDetails}
                  className="px-3.5 py-2 rounded-xl bg-[#12100E] border border-[#342C24] text-xs text-ivory hover:border-brass"
                >
                  {copiedTicket ? 'Tersalin ✓' : 'Salin Detail'}
                </button>
                <button
                  type="button"
                  onClick={handleCancelBooking}
                  disabled={loading}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200 hover:bg-rose-500/25"
                >
                  Batalkan (Simulasi)
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#12100E] border border-[#2E251E] text-[11px] text-warmGray flex flex-wrap justify-between gap-2">
              <span>Rencana Reminder (Simulasi): Email H-3 · WhatsApp H-1</span>
              <span>QR bersifat contoh demo (non-produksi)</span>
            </div>

            <div className="space-y-4">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-5 rounded-2xl bg-[#12100E] border border-[#342C24] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl bg-ivory text-ink flex flex-col items-center justify-center flex-shrink-0 p-1.5">
                      <QrCode className="w-10 h-10" />
                      <span className="text-[8px] font-mono font-bold truncate max-w-full">
                        {t.qr_token.slice(0, 8)}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brass">{t.ticket_code}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            t.status === 'used'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-brass/20 text-brass border border-brass/30'
                          }`}
                        >
                          {t.status === 'used' ? 'Sudah Check-In' : 'Aktif'}
                        </span>
                      </div>
                      <p className="font-serif text-lg font-semibold text-ivory mt-1">
                        {t.attendee_name}
                      </p>
                      <p className="text-[11px] text-warmGray/70 font-mono mt-0.5">
                        QR Token (tanpa PII): {t.qr_token.slice(0, 16)}…
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDemoCheckin(t.ticket_code)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors min-h-[40px] ${
                      t.status === 'used'
                        ? 'bg-white/5 text-warmGray border border-white/10 hover:bg-rose-500/15 hover:text-rose-200'
                        : 'bg-[#C86428] hover:bg-[#DC7030] text-white'
                    }`}
                  >
                    {t.status === 'used' ? 'Uji Check-in Ulang (Tolak)' : 'Simulasi Check-in'}
                  </button>
                </div>
              ))}
            </div>

            {tickets.some((t) => t.status === 'used') && (
              <div className="p-5 rounded-2xl bg-[#12100E] border border-brass/25 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-brass">
                  Follow-up &amp; Umpan Balik Pengalaman (Simulasi)
                </p>
                {feedbackSent ? (
                  <p className="text-xs text-emerald-300">
                    Terima kasih atas penilaian {feedbackRating}/5 Anda! Kunjungi{' '}
                    <Link href="/1911-circle" className="underline text-brass font-semibold">
                      1911 Circle &amp; Heritage Passport
                    </Link>{' '}
                    untuk melihat stamp kehadiran Anda.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-warmGray">
                      <span>Penilaian sesi:</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setFeedbackRating(n)}
                          className={`w-7 h-7 rounded-lg font-bold ${
                            feedbackRating >= n ? 'bg-brass text-ink' : 'bg-[#1C1815] text-warmGray'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={feedbackNote}
                        onChange={(e) => setFeedbackNote(e.target.value)}
                        placeholder="Bagikan kesan Anda setelah mengikuti sesi..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[#1C1815] border border-[#342C24] text-xs text-ivory"
                      />
                      <button
                        type="button"
                        onClick={() => setFeedbackSent(true)}
                        className="px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs"
                      >
                        Kirim
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
