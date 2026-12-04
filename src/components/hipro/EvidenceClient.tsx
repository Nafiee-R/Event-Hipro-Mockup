'use client';

import React, { useState } from 'react';
import StatusBadge from './StatusBadge';
import { EvidenceRecord, StaffRole } from '../../lib/types';
import { Plus, History } from 'lucide-react';

interface EvidenceClientProps {
  hotelId: string;
  role: StaffRole;
  initialRecords: EvidenceRecord[];
  initialVersions: any[];
}

export default function EvidenceClient({
  hotelId,
  role,
  initialRecords,
  initialVersions,
}: EvidenceClientProps) {
  const [records, setRecords] = useState<EvidenceRecord[]>(initialRecords);
  const [versions, setVersions] = useState<any[]>(initialVersions);
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState('Q4 2026');
  const [category, setCategory] = useState('Asset / F&B');
  const [metricValue, setMetricValue] = useState('');
  const [unit, setUnit] = useState('%');
  const [source, setSource] = useState('Laporan Operasional');
  const [notes, setNotes] = useState('');
  const [revisingId, setRevisingId] = useState<string | null>(null);
  const [revValue, setRevValue] = useState('');
  const [revNotes, setRevNotes] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const isDirector = role === 'hipro_management' || role === 'super_admin';

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/hipro/evidence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hotelId,
        title,
        period,
        category,
        metricValue,
        unit,
        source,
        notes,
        claimType: 'Perlu validasi',
      }),
    });
    if (res.ok) {
      window.location.reload();
    } else {
      const d = await res.json();
      setMsg(d.error || 'Gagal menambah bukti.');
    }
  };

  const handleRevise = async (id: string) => {
    setMsg(null);
    const res = await fetch('/api/hipro/evidence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        hotelId,
        metricValue: revValue,
        notes: revNotes,
      }),
    });
    if (res.ok) {
      window.location.reload();
    } else {
      const d = await res.json();
      setMsg(d.error || 'Gagal merevisi bukti.');
    }
  };

  const handleValidate = async (id: string, action: 'validate' | 'return') => {
    const res = await fetch('/api/hipro/evidence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, hotelId, action }),
    });
    if (res.ok) {
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
          {msg}
        </div>
      )}

      {/* Upload / Input Evidence Form */}
      <form
        onSubmit={handleCreate}
        className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-4"
      >
        <h2 className="font-serif text-xl font-semibold text-ivory flex items-center gap-2">
          <Plus className="w-4 h-4 text-brass" />
          <span>Unggah / Catat Bukti Baru</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul Bukti (cth: Okupansi Courtyard)"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
          <input
            type="text"
            required
            value={metricValue}
            onChange={(e) => setMetricValue(e.target.value)}
            placeholder="Nilai / Angka"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
          <input
            type="text"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="Periode"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Kategori"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Sumber Data (PMS/POS/P&L)"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs"
          >
            Simpan Bukti (v1)
          </button>
        </div>
      </form>

      {/* Evidence Records List with Version History */}
      <div className="space-y-4">
        {records.map((rec) => {
          const itemVersions = versions.filter((v) => v.evidence_id === rec.id);
          return (
            <div key={rec.id} className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-brass font-semibold">
                    {rec.category} · {rec.period} · v{rec.version}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-ivory">{rec.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={rec.claim_type} />
                  <StatusBadge label={rec.validation_status} />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#12100E] border border-[#2E251E] text-xs space-y-1">
                <p className="text-ivory font-semibold">Nilai Terkini: {rec.metric_value}</p>
                <p className="text-warmGray">Sumber: {rec.source} · PIC: {rec.pic}</p>
                {rec.notes && <p className="text-warmGray/80">Catatan: {rec.notes}</p>}
              </div>

              {/* Revision Controls */}
              {revisingId === rec.id ? (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <input
                    type="text"
                    value={revValue}
                    onChange={(e) => setRevValue(e.target.value)}
                    placeholder="Nilai revisi baru..."
                    className="px-3 py-1.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory flex-1 min-w-[180px]"
                  />
                  <input
                    type="text"
                    value={revNotes}
                    onChange={(e) => setRevNotes(e.target.value)}
                    placeholder="Alasan revisi..."
                    className="px-3 py-1.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory flex-1 min-w-[180px]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRevise(rec.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-brass text-ink font-bold text-xs"
                  >
                    Simpan Revisi (v{rec.version + 1})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevisingId(null)}
                    className="text-xs text-warmGray px-2"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRevisingId(rec.id);
                      setRevValue(rec.metric_value);
                      setRevNotes('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory font-semibold"
                  >
                    Revisi Nilai (Buat Versi Baru)
                  </button>
                  {isDirector && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleValidate(rec.id, 'validate')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
                      >
                        Validasi Bukti
                      </button>
                      <button
                        type="button"
                        onClick={() => handleValidate(rec.id, 'return')}
                        className="px-3 py-1.5 rounded-xl bg-amber-600/20 border border-amber-500/40 text-amber-300 text-xs font-semibold"
                      >
                        Minta Perbaikan
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Version History */}
              {itemVersions.length > 0 && (
                <div className="pt-2 border-t border-[#2E251E] text-[11px] text-warmGray/80 space-y-1">
                  <p className="font-semibold text-warmGray flex items-center gap-1">
                    <History className="w-3 h-3 text-brass" />
                    Histori Versi:
                  </p>
                  {itemVersions.map((v) => (
                    <p key={v.id} className="pl-4">
                      • <strong>v{v.version}</strong>: {v.metric_value} ({v.changed_by})
                    </p>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
