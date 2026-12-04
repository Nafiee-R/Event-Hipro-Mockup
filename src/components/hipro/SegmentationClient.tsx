'use client';

import React, { useState } from 'react';
import { Hotel, StaffRole } from '../../lib/types';

const QUADRANTS = [
  { name: 'Turnaround & Grow', desc: 'Performa rendah, potensi pasar/aset tinggi' },
  { name: 'Accelerate & Scale', desc: 'Performa & potensi sama-sama tinggi' },
  { name: 'Stabilize & Review', desc: 'Performa menengah, butuh konsolidasi' },
  { name: 'Defend & Optimize', desc: 'Performa kuat, fokus optimasi margin' },
];

export default function SegmentationClient({
  hotels: initialHotels,
  role,
}: {
  hotels: Hotel[];
  role: StaffRole;
}) {
  const [hotels, setHotels] = useState(initialHotels);
  const [selectedHotelId, setSelectedHotelId] = useState('ghdd');
  const [segment, setSegment] = useState('Turnaround & Grow');
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const isDirector = role === 'hipro_management' || role === 'super_admin';
  const unclassified = hotels.filter((h) => !h.segment);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/hipro/segmentation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hotelId: selectedHotelId, segment, segmentReason: reason }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg('Keputusan segmentasi berhasil disimpan & diaudit.');
      setHotels((prev) =>
        prev.map((h) =>
          h.id === selectedHotelId ? { ...h, segment, segment_reason: reason } : h
        )
      );
      setReason('');
    } else {
      setMsg(data.error || 'Gagal menyimpan.');
    }
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="p-3 rounded-xl bg-brass/15 border border-brass/30 text-brass text-xs font-semibold">
          {msg}
        </div>
      )}

      {/* 2x2 Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUADRANTS.map((q) => {
          const members = hotels.filter((h) => h.segment === q.name);
          return (
            <div key={q.name} className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-3">
              <div>
                <h2 className="font-serif text-xl font-bold text-brass">{q.name}</h2>
                <p className="text-xs text-warmGray">{q.desc}</p>
              </div>
              {members.length === 0 ? (
                <p className="text-xs text-warmGray/60 italic">Belum ada properti di kuadran ini.</p>
              ) : (
                <div className="space-y-2">
                  {members.map((m) => (
                    <div key={m.id} className="p-3 rounded-xl bg-[#12100E] border border-[#2E251E] text-xs">
                      <div className="flex justify-between font-semibold text-ivory">
                        <span>{m.name} {m.is_pilot === 1 ? '(Pilot)' : ''}</span>
                        <span className="text-brass">{m.data_coverage_pct}% cov</span>
                      </div>
                      <p className="text-warmGray/80 mt-1">{m.segment_reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Unclassified Properties */}
      <div className="p-5 rounded-2xl bg-[#181411] border border-amber-500/30 space-y-3">
        <h3 className="font-serif text-lg font-bold text-amber-300">
          Belum Diklasifikasikan ({unclassified.length} Properti)
        </h3>
        <p className="text-xs text-warmGray">
          Properti dengan cakupan data di bawah ambang (&lt;40%) tidak diberi segmen otomatis.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {unclassified.map((u) => (
            <div key={u.id} className="p-3 rounded-xl bg-[#12100E] border border-[#2E251E] text-xs">
              <p className="font-semibold text-ivory">{u.name}</p>
              <p className="text-warmGray mt-0.5">Cakupan: {u.data_coverage_pct}%</p>
              <p className="text-amber-300/80 mt-1">{u.segment_reason}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Director Decision Form */}
      {isDirector && (
        <form onSubmit={handleSave} className="p-5 rounded-2xl bg-[#1C1815] border border-brass/25 space-y-4">
          <h3 className="font-serif text-xl font-semibold text-ivory">
            Keputusan Segmentasi (Director Analytics)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={selectedHotelId}
              onChange={(e) => setSelectedHotelId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
            >
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.data_coverage_pct}% cov)
                </option>
              ))}
            </select>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
            >
              {QUADRANTS.map((q) => (
                <option key={q.name} value={q.name}>{q.name}</option>
              ))}
            </select>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Alasan klasifikasi..."
              className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs">
            Tetapkan Segmen
          </button>
        </form>
      )}
    </div>
  );
}
