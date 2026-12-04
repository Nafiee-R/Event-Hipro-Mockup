'use client';

import React, { useState } from 'react';
import StatusBadge from './StatusBadge';
import { formatPriceIDR } from '../../lib/date';

const PRESETS = [
  { label: 'Best', visitors: 180, conv: 70, spend: 175000, eventsPerMonth: 10 },
  { label: 'Base', visitors: 150, conv: 60, spend: 150000, eventsPerMonth: 8 },
  { label: 'Downside', visitors: 80, conv: 40, spend: 120000, eventsPerMonth: 6 },
];

export default function EventScenarioCalculator() {
  const [visitors, setVisitors] = useState(150);
  const [conv, setConv] = useState(60);
  const [spend, setSpend] = useState(150000);
  const [eventsPerMonth, setEventsPerMonth] = useState(8);

  const cogsPct = 35;
  const eventCostPerEvent = 6000000;
  const capex = 350000000;

  const annualRev = Math.round(visitors * (conv / 100) * spend * eventsPerMonth * 12);
  const annualCogs = Math.round(annualRev * (cogsPct / 100));
  const annualEventCost = eventCostPerEvent * eventsPerMonth * 12;
  const annualContribution = annualRev - annualCogs - annualEventCost;
  const monthlyContribution = annualContribution / 12;
  const paybackMonths =
    monthlyContribution > 0 ? (capex / monthlyContribution).toFixed(1) : null;

  return (
    <div className="p-6 rounded-2xl bg-[#181411] border border-brass/25 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-brass uppercase tracking-wider">
            Kalkulator Proyeksi Event (Terpisah dari Penjualan Aktual)
          </span>
          <h2 className="font-serif text-xl font-bold text-ivory mt-0.5">
            Simulasi Skenario Event-Led F&amp;B
          </h2>
        </div>
        <StatusBadge label="Proyeksi Contoh (Simulasi)" />
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setVisitors(p.visitors);
              setConv(p.conv);
              setSpend(p.spend);
              setEventsPerMonth(p.eventsPerMonth);
            }}
            className="px-3.5 py-1.5 rounded-full bg-[#1C1815] hover:bg-brass hover:text-ink border border-[#342C24] text-xs font-semibold text-ivory transition-colors"
          >
            Preset {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block text-warmGray mb-1">Pengunjung / Event</label>
          <input
            type="number"
            value={visitors}
            onChange={(e) => setVisitors(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-ivory"
          />
        </div>
        <div>
          <label className="block text-warmGray mb-1">Konversi F&amp;B (%)</label>
          <input
            type="number"
            value={conv}
            onChange={(e) => setConv(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-ivory"
          />
        </div>
        <div>
          <label className="block text-warmGray mb-1">Belanja F&amp;B (IDR)</label>
          <input
            type="number"
            value={spend}
            onChange={(e) => setSpend(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-ivory"
          />
        </div>
        <div>
          <label className="block text-warmGray mb-1">Event / Bulan</label>
          <input
            type="number"
            value={eventsPerMonth}
            onChange={(e) => setEventsPerMonth(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-ivory"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E]">
          <p className="text-[11px] text-warmGray">Proyeksi Pendapatan F&amp;B / Tahun</p>
          <p className="font-serif text-2xl font-bold text-brass mt-1">{formatPriceIDR(annualRev)}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E]">
          <p className="text-[11px] text-warmGray">Proyeksi Kontribusi / Tahun (COGS 35% + Rp6jt/event)</p>
          <p className={`font-serif text-2xl font-bold mt-1 ${annualContribution >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            {formatPriceIDR(annualContribution)}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#12100E] border border-[#2E251E]">
          <p className="text-[11px] text-warmGray">Payback (Asumsi CapEx Rp350 jt)</p>
          <p className="font-serif text-2xl font-bold text-ivory mt-1">
            {paybackMonths ? `${paybackMonths} bulan` : 'Tidak tercapai'}
          </p>
        </div>
      </div>
    </div>
  );
}
