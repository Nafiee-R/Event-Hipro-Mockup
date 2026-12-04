'use client';

import React, { useState } from 'react';
import { EventPerformanceRow } from '../../lib/hipro';
import StatusBadge from './StatusBadge';

export default function EventEvaluationClient({ events }: { events: EventPerformanceRow[] }) {
  const [decisions, setDecisions] = useState<
    Record<string, { decision: 'Ulangi' | 'Sesuaikan' | 'Hentikan'; note: string }>
  >({});
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = (eventId: string, title: string) => {
    setSavedMsg(`Keputusan evaluasi simulasi untuk "${title}" dicatat pada sesi ini.`);
  };

  return (
    <div className="space-y-4">
      {savedMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-semibold">
          {savedMsg}
        </div>
      )}

      {events.map((ev) => {
        const current = decisions[ev.id] || {
          decision: 'Ulangi',
          note: 'Pertahankan format 80/10/10; uji jam sesi dan paket F&B pendamping.',
        };
        return (
          <div key={ev.id} className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-mono text-brass">
                  {ev.sku || ev.category} · {ev.venue_name}
                </span>
                <h2 className="font-serif text-xl font-bold text-ivory">{ev.title}</h2>
              </div>
              <StatusBadge label="Simulasi" />
            </div>

            <p className="text-xs text-warmGray">
              Booking terkonfirmasi: <strong className="text-ivory">{ev.valid_bookings}</strong> · Peserta:{' '}
              <strong className="text-ivory">{ev.registered_participants}/{ev.capacity}</strong> · Hadir:{' '}
              <strong className="text-ivory">{ev.checked_in_participants}</strong>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
              <select
                value={current.decision}
                onChange={(e) =>
                  setDecisions((prev) => ({
                    ...prev,
                    [ev.id]: { ...current, decision: e.target.value as any },
                  }))
                }
                className="md:col-span-3 px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
              >
                <option value="Ulangi">Keputusan: Ulangi</option>
                <option value="Sesuaikan">Keputusan: Sesuaikan</option>
                <option value="Hentikan">Keputusan: Hentikan</option>
              </select>

              <input
                type="text"
                value={current.note}
                onChange={(e) =>
                  setDecisions((prev) => ({
                    ...prev,
                    [ev.id]: { ...current, note: e.target.value },
                  }))
                }
                placeholder="Tindak lanjut (mis. pindah jam sesi atau ubah paket)..."
                className="md:col-span-7 px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
              />

              <button
                type="button"
                onClick={() => handleSave(ev.id, ev.title)}
                className="md:col-span-2 px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs"
              >
                Simpan Review
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
