'use client';

import React, { useState } from 'react';
import StatusBadge from './StatusBadge';
import { TransformationPlan, StaffRole } from '../../lib/types';

interface TransformationClientProps {
  hotelId: string;
  role: StaffRole;
  initialPlans: TransformationPlan[];
}

export default function TransformationClient({
  hotelId,
  role,
  initialPlans,
}: TransformationClientProps) {
  const [plans, setPlans] = useState<TransformationPlan[]>(initialPlans);
  const [reviewerComment, setReviewerComment] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const isDirector = role === 'hipro_management' || role === 'super_admin';

  const handlePlanAction = async (
    plan: TransformationPlan,
    action: 'save_draft' | 'submit' | 'under_review' | 'approve' | 'return_draft' | 'in_progress' | 'complete' | 'evaluate'
  ) => {
    setMsg(null);
    const res = await fetch('/api/hipro/transformation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: plan.id,
        hotelId,
        reviewerComment,
        action,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Status rencana diperbarui menjadi: ${data.status}`);
      setPlans((prev) =>
        prev.map((p) =>
          p.id === plan.id
            ? { ...p, status: data.status, reviewer_comment: reviewerComment || p.reviewer_comment }
            : p
        )
      );
    } else {
      setMsg(data.error || 'Gagal memperbarui rencana.');
    }
  };

  if (plans.length === 0) {
    return (
      <div className="p-8 rounded-2xl bg-[#1C1815] border border-[#342C24] text-sm text-warmGray">
        Belum ada rencana transformasi untuk properti ini. Selesaikan diagnosis terlebih dahulu sebelum menyusun rencana.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className="p-3 rounded-xl bg-brass/15 border border-brass/30 text-brass text-xs font-semibold">
          {msg}
        </div>
      )}

      {plans.map((plan) => (
        <div key={plan.id} className="p-6 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2E251E] pb-4">
            <div>
              <span className="text-[11px] font-mono text-brass">
                Versi {plan.version} · PIC: {plan.pic}
              </span>
              <h2 className="font-serif text-2xl font-bold text-ivory mt-0.5">{plan.title}</h2>
            </div>
            <StatusBadge label={plan.status} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E]">
              <p className="font-semibold text-brass mb-1">Latar Belakang</p>
              <p className="text-warmGray leading-relaxed">{plan.background}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E]">
              <p className="font-semibold text-brass mb-1">Akar Masalah Tervalidasi</p>
              <p className="text-warmGray leading-relaxed">{plan.validated_root_cause}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E]">
              <p className="font-semibold text-brass mb-1">Target Positioning</p>
              <p className="text-warmGray leading-relaxed">{plan.positioning_target}</p>
            </div>
          </div>

          {plan.reviewer_comment && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200">
              Catatan Keputusan Director: {plan.reviewer_comment}
            </div>
          )}

          {isDirector && (
            <div>
              <label className="block text-xs text-warmGray mb-1">Catatan Keputusan / Evaluasi (Director)</label>
              <input
                type="text"
                value={reviewerComment}
                onChange={(e) => setReviewerComment(e.target.value)}
                placeholder="Alasan persetujuan, pengembalian ke Draft, atau hasil evaluasi..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
              />
            </div>
          )}

          {/* Workflow Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#2E251E]">
            <button
              type="button"
              onClick={() => handlePlanAction(plan, 'submit')}
              className="px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs"
            >
              Ajukan Rencana (Submitted)
            </button>
            <button
              type="button"
              onClick={() => handlePlanAction(plan, 'in_progress')}
              className="px-4 py-2 rounded-xl bg-[#26201B] text-ivory font-semibold text-xs border border-[#3D332A]"
            >
              Mulai Eksekusi (In Progress)
            </button>
            <button
              type="button"
              onClick={() => handlePlanAction(plan, 'complete')}
              className="px-4 py-2 rounded-xl bg-[#26201B] text-ivory font-semibold text-xs border border-[#3D332A]"
            >
              Ajukan Selesai (Completed)
            </button>

            {isDirector && (
              <>
                <button
                  type="button"
                  onClick={() => handlePlanAction(plan, 'approve')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                >
                  Setujui (Approved)
                </button>
                <button
                  type="button"
                  onClick={() => handlePlanAction(plan, 'return_draft')}
                  className="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold text-xs"
                >
                  Kembalikan ke Draft
                </button>
                <button
                  type="button"
                  onClick={() => handlePlanAction(plan, 'evaluate')}
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs"
                >
                  Tetapkan Evaluated
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
