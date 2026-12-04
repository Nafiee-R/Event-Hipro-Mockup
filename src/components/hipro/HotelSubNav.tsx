'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface HotelSubNavProps {
  hotelId: string;
  hotelName: string;
  isPilot?: boolean;
}

export default function HotelSubNav({ hotelId, hotelName, isPilot }: HotelSubNavProps) {
  const pathname = usePathname();
  const tabs = [
    { label: 'Profil', href: `/hipro/hotel/${hotelId}` },
    { label: 'Diagnosis', href: `/hipro/hotel/${hotelId}/diagnosis` },
    { label: 'Bukti & Data', href: `/hipro/hotel/${hotelId}/bukti` },
    { label: 'Aset & Okupansi', href: `/hipro/hotel/${hotelId}/aset` },
    { label: 'Transformasi', href: `/hipro/hotel/${hotelId}/transformasi` },
    { label: 'Business Case', href: `/hipro/hotel/${hotelId}/business-case` },
    { label: 'KPI Scorecard', href: `/hipro/hotel/${hotelId}/kpi` },
    { label: 'Action Plan', href: `/hipro/hotel/${hotelId}/aksi` },
  ];

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ivory">{hotelName}</h1>
        {isPilot && (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brass/20 text-brass border border-brass/40">
            PILOT UTAMA
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#342C24]">
        {tabs.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`px-3.5 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#1C1815] text-brass border border-b-0 border-[#342C24]'
                  : 'text-warmGray hover:text-ivory'
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
