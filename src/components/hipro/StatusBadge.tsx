import React from 'react';
import { CheckCircle2, AlertCircle, HelpCircle, Target, TrendingUp, Beaker, MinusCircle } from 'lucide-react';

interface StatusBadgeProps {
  label: string;
}

export default function StatusBadge({ label }: StatusBadgeProps) {
  const norm = label.toLowerCase();
  if (norm.includes('terverifikasi') || norm === 'validated' || norm === 'approved' || norm === 'published' || norm === 'on track') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" />
        <span>{label}</span>
      </span>
    );
  }
  if (norm.includes('validasi') || norm.includes('pending') || norm.includes('review') || norm === 'at risk') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 whitespace-nowrap">
        <AlertCircle className="w-3 h-3" />
        <span>{label}</span>
      </span>
    );
  }
  if (norm.includes('hipotesis') || norm.includes('asumsi')) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30 whitespace-nowrap">
        <HelpCircle className="w-3 h-3" />
        <span>{label}</span>
      </span>
    );
  }
  if (norm.includes('proyeksi') || norm.includes('target')) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brass/15 text-brass border border-brass/30 whitespace-nowrap">
        {norm.includes('target') ? <Target className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
        <span>{label}</span>
      </span>
    );
  }
  if (norm.includes('demo')) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30 whitespace-nowrap">
        <Beaker className="w-3 h-3" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-warmGray border border-white/15 whitespace-nowrap">
      <MinusCircle className="w-3 h-3" />
      <span>{label}</span>
    </span>
  );
}
