'use client';

import React, { useState } from 'react';
import StatusBadge from './StatusBadge';
import { StaffRole } from '../../lib/types';

export default function ReplicationClient({
  cases: initialCases,
  role,
}: {
  cases: any[];
  role: StaffRole;
}) {
  const [cases, setCases] = useState(initialCases);
  const [msg, setMsg] = useState<string | null>(null);
  const isDirector = role === 'hipro_management' || role === 'super_admin';

  const handlePublish = async (c: any) => {
    setMsg(null);
    const res = await fetch('/api/hipro/replication', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: c.id, hotelId: c.hotel_id, action: 'publish' }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Studi kasus "${c.title}" berhasil diterbitkan untuk jaringan hotel!`);
      setCases((prev) => prev.map((x) => (x.id === c.id ? { ...x, status: 'Published' } : x)));
    } else {
      setMsg(data.error || 'Gagal menerbitkan.');
    }
  };

  return (
    <div className="space-y-5">
      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-semibold">
          {msg}
        </div>
      )}

      {cases.map((c) => (
        <div key={c.id} className="p-6 rounded-2xl bg-[#1C1815] border border-brass/25 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-mono text-brass">
                {c.intervention_code} · Sumber: {c.hotel_name} ({c.hotel_city})
              </span>
              <h2 className="font-serif text-2xl font-bold text-ivory mt-0.5">{c.title}</h2>
            </div>
            <StatusBadge label={c.status} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E] space-y-2">
              <p><strong className="text-brass">Konteks:</strong> <span className="text-warmGray">{c.context_summary}</span></p>
              <p><strong className="text-brass">Hasil Aktual / Demo:</strong> <span className="text-ivory">{c.actual_outcome}</span></p>
              <p><strong className="text-brass">Pelajaran:</strong> <span className="text-warmGray">{c.lessons_learned}</span></p>
            </div>
            <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E] space-y-2">
              <p><strong className="text-brass">Kecocokan Segmen &amp; Aset:</strong> <span className="text-warmGray">{c.segment_fit} · {c.asset_fit}</span></p>
              <p><strong className="text-brass">Syarat Replikasi:</strong> <span className="text-warmGray">{c.prerequisites}</span></p>
              <p><strong className="text-brass">Penyesuaian Lokal:</strong> <span className="text-warmGray">{c.adaptation_notes}</span></p>
            </div>
          </div>

          {isDirector && c.status !== 'Published' && (
            <button
              type="button"
              onClick={() => handlePublish(c)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
            >
              Setujui &amp; Terbitkan Studi Kasus Replikasi (Director)
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
