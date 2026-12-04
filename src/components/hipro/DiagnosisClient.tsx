'use client';

import React, { useState } from 'react';
import StatusBadge from './StatusBadge';
import { DiagnosisItem, StaffRole } from '../../lib/types';

interface DiagnosisClientProps {
  hotelId: string;
  role: StaffRole;
  initialItems: DiagnosisItem[];
}

export default function DiagnosisClient({ hotelId, role, initialItems }: DiagnosisClientProps) {
  const [items, setItems] = useState<DiagnosisItem[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [hypothesis, setHypothesis] = useState('');
  const [finding, setFinding] = useState('');
  const [claimType, setClaimType] = useState('Hipotesis');
  const [reviewerComment, setReviewerComment] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const isDirector = role === 'hipro_management' || role === 'super_admin';

  const startEdit = (item: DiagnosisItem) => {
    setEditingId(item.id);
    setHypothesis(item.hypothesis || '');
    setFinding(item.finding || '');
    setClaimType(item.claim_type || 'Hipotesis');
    setReviewerComment(item.reviewer_comment || '');
  };

  const handleAction = async (item: DiagnosisItem, action: 'save' | 'submit' | 'validate' | 'return') => {
    setMsg(null);
    const res = await fetch('/api/hipro/diagnosis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: item.id,
        hotelId,
        dimension: item.dimension,
        actualValue: item.actual_value,
        benchmarkValue: item.benchmark_value,
        gapNote: item.gap_note,
        finding: editingId === item.id ? finding : item.finding,
        hypothesis: editingId === item.id ? hypothesis : item.hypothesis,
        claimType: editingId === item.id ? claimType : item.claim_type,
        reviewerComment: editingId === item.id ? reviewerComment : item.reviewer_comment,
        action,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Berhasil memperbarui ${item.dimension} → status: ${data.status}`);
      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? {
                ...x,
                status: data.status,
                finding: editingId === item.id ? finding : x.finding,
                hypothesis: editingId === item.id ? hypothesis : x.hypothesis,
                claim_type: (editingId === item.id ? claimType : x.claim_type) as any,
                reviewer_comment: editingId === item.id ? reviewerComment : x.reviewer_comment,
              }
            : x
        )
      );
      setEditingId(null);
    } else {
      setMsg(data.error || 'Gagal menyimpan.');
    }
  };

  return (
    <div className="space-y-4">
      {msg && (
        <div className="p-3 rounded-xl bg-brass/15 border border-brass/30 text-brass text-xs font-semibold">
          {msg}
        </div>
      )}

      {items.map((item) => (
        <div key={item.id} className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-brass font-semibold">
                {item.dimension}
              </span>
              <h3 className="font-serif text-lg font-bold text-ivory mt-0.5">{item.question}</h3>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge label={item.claim_type} />
              <StatusBadge label={item.status} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-[#12100E] p-4 rounded-xl border border-[#2E251E]">
            <div>
              <p className="text-warmGray/70 font-semibold">Data Aktual</p>
              <p className="text-ivory mt-0.5">{item.actual_value || 'Belum tersedia'}</p>
            </div>
            <div>
              <p className="text-warmGray/70 font-semibold">Benchmark / Target</p>
              <p className="text-ivory mt-0.5">{item.benchmark_value || 'Belum tersedia'}</p>
            </div>
            <div>
              <p className="text-warmGray/70 font-semibold">Temuan</p>
              <p className="text-warmGray mt-0.5">{item.finding || '-'}</p>
            </div>
            <div>
              <p className="text-warmGray/70 font-semibold">Hipotesis</p>
              <p className="text-warmGray mt-0.5">{item.hypothesis || '-'}</p>
            </div>
          </div>

          {item.reviewer_comment && (
            <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-lg">
              Catatan Reviewer: {item.reviewer_comment}
            </p>
          )}

          {editingId === item.id ? (
            <div className="space-y-3 pt-2 border-t border-[#2E251E]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-warmGray mb-1">Temuan</label>
                  <textarea
                    rows={2}
                    value={finding}
                    onChange={(e) => setFinding(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-warmGray mb-1">Hipotesis</label>
                  <textarea
                    rows={2}
                    value={hypothesis}
                    onChange={(e) => setHypothesis(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-warmGray mb-1">Tipe Klaim</label>
                  <select
                    value={claimType}
                    onChange={(e) => setClaimType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
                  >
                    <option>Hipotesis</option>
                    <option>Asumsi</option>
                    <option>Perlu validasi</option>
                    <option>Aktual terverifikasi</option>
                  </select>
                </div>
                {isDirector && (
                  <div>
                    <label className="block text-[11px] text-warmGray mb-1">Catatan Reviewer (Director)</label>
                    <input
                      type="text"
                      value={reviewerComment}
                      onChange={(e) => setReviewerComment(e.target.value)}
                      placeholder="Alasan validasi atau pengembalian..."
                      className="w-full px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleAction(item, 'save')}
                  className="px-3.5 py-2 rounded-xl bg-[#26201B] text-ivory text-xs font-semibold"
                >
                  Simpan Perubahan
                </button>
                <button
                  type="button"
                  onClick={() => handleAction(item, 'submit')}
                  className="px-3.5 py-2 rounded-xl bg-brass text-ink text-xs font-bold"
                >
                  Ajukan Review (Pending Review)
                </button>
                {isDirector && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAction(item, 'validate')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      Validasi (Director)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(item, 'return')}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold"
                    >
                      Kembalikan ke In Progress
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="px-3 py-2 text-xs text-warmGray"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="px-3.5 py-1.5 rounded-xl bg-[#12100E] border border-[#3D332A] hover:border-brass text-xs text-ivory font-semibold"
              >
                Edit / Review
              </button>
              {isDirector && item.status !== 'Validated' && (
                <button
                  type="button"
                  onClick={() => handleAction(item, 'validate')}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
                >
                  Validasi Cepat
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
