'use client';

import React, { useState } from 'react';
import { Users, CheckCircle2, MessageSquare } from 'lucide-react';

export default function GroupBookingClient() {
  const [groupType, setGroupType] = useState('Kampus / Universitas');
  const [organizationName, setOrganizationName] = useState('');
  const [participantCount, setParticipantCount] = useState(25);
  const [preferredDate, setPreferredDate] = useState('2027-04-10');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ refCode: string; note: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/group-inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupType,
          organizationName,
          participantCount,
          preferredDate,
          contactName,
          contactEmail,
          contactPhone,
          notes,
          consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengirim inquiry.');
      } else {
        setResult({ refCode: data.refCode, note: data.note });
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-2xl p-8 rounded-2xl bg-[#1C1815] border border-emerald-500/30 space-y-4">
        <div className="inline-flex items-center gap-2 text-emerald-400 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5" />
          <span>Inquiry Grup Berhasil Dicatat</span>
        </div>
        <h2 className="font-serif text-3xl font-bold text-ivory">
          Referensi: <span className="font-mono text-brass">{result.refCode}</span>
        </h2>
        <p className="text-sm text-warmGray leading-relaxed">{result.note}</p>
        <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E] text-xs text-warmGray">
          Status saluran WhatsApp: <strong>Simulasi / Demo</strong> (menunggu verifikasi nomor resmi hotel).
        </div>
        <button
          type="button"
          onClick={() => setResult(null)}
          className="px-5 py-2.5 rounded-full bg-brass text-ink font-semibold text-xs"
        >
          Buat Inquiry Lain
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl p-6 sm:p-8 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-5"
    >
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-warmGray mb-1.5">Jenis Grup *</label>
          <select
            value={groupType}
            onChange={(e) => setGroupType(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
          >
            <option>Kampus / Universitas</option>
            <option>Sekolah</option>
            <option>Perusahaan / Korporat</option>
            <option>Komunitas</option>
            <option>Acara Privat</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-warmGray mb-1.5">
            Nama Institusi / Komunitas *
          </label>
          <input
            type="text"
            required
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
            placeholder="cth: Universitas Gadjah Mada / PT ..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-warmGray mb-1.5">
            Perkiraan Jumlah Peserta *
          </label>
          <input
            type="number"
            min={5}
            max={500}
            required
            value={participantCount}
            onChange={(e) => setParticipantCount(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-warmGray mb-1.5">
            Tanggal Usulan *
          </label>
          <input
            type="date"
            required
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-warmGray mb-1.5">Nama PIC *</label>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-warmGray mb-1.5">Email PIC *</label>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-warmGray mb-1.5">Telepon / WA *</label>
          <input
            type="tel"
            required
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-warmGray mb-1.5">
          Kebutuhan Khusus (Paket F&amp;B, Ruang, Kurasi Materi)
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Sebutkan kebutuhan jamuan, durasi, atau fokus pilar..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-warmGray cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 accent-brass"
        />
        <span>
          Saya menyetujui tim Hotel Indonesia Properti menghubungi saya terkait inquiry ini. Pengiriman inquiry belum mengunci jadwal atau kapasitas.
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brass hover:bg-brass-light text-ink font-bold text-sm min-h-[44px]"
        >
          <Users className="w-4 h-4" />
          <span>{loading ? 'Mengirim...' : 'Kirim Inquiry Rombongan'}</span>
        </button>

        <a
          href="https://wa.me/6281234567890?text=Halo%20Tim%20Hotel%20Indonesia%20Properti%2C%20saya%20ingin%20bertanya%20tentang%20paket%20rombongan%20Experience."
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#12100E] hover:bg-[#26201B] border border-emerald-500/40 text-emerald-300 font-semibold text-sm min-h-[44px]"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Hubungi via WhatsApp (Demo)</span>
        </a>
      </div>
    </form>
  );
}
