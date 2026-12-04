'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { List, CalendarDays, CalendarRange, MapPin, Clock, ArrowRight } from 'lucide-react';
import { Event } from '../lib/types';
import { formatDateID, formatTimeRangeWIB, formatPriceIDR, getMonthWIB, isEventEnded } from '../lib/date';

interface AgendaCalendarClientProps {
  events: Event[];
}

const MONTH_NAMES = [
  { key: '01', label: 'Januari 2027' },
  { key: '02', label: 'Februari 2027' },
  { key: '03', label: 'Maret 2027' },
  { key: '04', label: 'April 2027' },
  { key: '05', label: 'Mei 2027' },
  { key: '06', label: 'Juni 2027' },
  { key: '07', label: 'Juli 2027' },
  { key: '08', label: 'Agustus 2027' },
  { key: '09', label: 'September 2027' },
  { key: '10', label: 'Oktober 2027' },
  { key: '11', label: 'November 2027' },
  { key: '12', label: 'Desember 2027' },
];

export default function AgendaCalendarClient({ events }: AgendaCalendarClientProps) {
  // List view is default on mobile (and clean default overall, switchable to Monthly/Weekly)
  const [viewMode, setViewMode] = useState<'list' | 'month' | 'week'>('list');
  const [scope, setScope] = useState<'upcoming' | 'archive' | 'all'>('upcoming');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [pillarFilter, setPillarFilter] = useState('all');
  const [venueFilter, setVenueFilter] = useState('all');

  const venues = useMemo(
    () => Array.from(new Set(events.map((e) => e.venue_name || e.venue_id))),
    [events]
  );

  const scopedEvents = useMemo(() => {
    return events.filter((e) => {
      const ended = isEventEnded(e.ends_at);
      if (scope === 'archive' && !ended) return false;
      if (scope === 'upcoming' && ended) return false;
      if (pillarFilter !== 'all' && e.product?.core_pillar !== pillarFilter) return false;
      if (venueFilter !== 'all' && (e.venue_name || e.venue_id) !== venueFilter) return false;
      return true;
    });
  }, [events, scope, pillarFilter, venueFilter]);

  const monthEvents = useMemo(
    () => scopedEvents.filter((e) => getMonthWIB(e.starts_at) === selectedMonth),
    [scopedEvents, selectedMonth]
  );

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#1C1815] border border-[#342C24] rounded-2xl p-4">
        {/* Upcoming / Archive Toggle */}
        <div className="flex items-center gap-2">
          {[
            { id: 'upcoming', label: 'Upcoming 2027' },
            { id: 'archive', label: 'Arsip' },
            { id: 'all', label: 'Semua' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id as any)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors min-h-[38px] ${
                scope === tab.id
                  ? 'bg-brass text-ink'
                  : 'bg-[#12100E] text-warmGray hover:text-ivory border border-[#3D332A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Pillar & Venue Filters (consistent with Catalog) */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={pillarFilter}
            onChange={(e) => setPillarFilter(e.target.value)}
            aria-label="Filter Pilar Kalender"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          >
            <option value="all">Semua Pilar</option>
            <option value="Raga Teduh">Raga Teduh</option>
            <option value="Nada, Rupa & Cerita">Nada, Rupa &amp; Cerita</option>
            <option value="Jejak Kriya">Jejak Kriya</option>
          </select>
          <select
            value={venueFilter}
            onChange={(e) => setVenueFilter(e.target.value)}
            aria-label="Filter Lokasi Kalender"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          >
            <option value="all">Semua Ruang</option>
            {venues.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors min-h-[38px] ${
              viewMode === 'list' ? 'bg-[#C86428] text-white' : 'bg-[#12100E] text-warmGray border border-[#3D332A]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Daftar</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('month')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors min-h-[38px] ${
              viewMode === 'month' ? 'bg-[#C86428] text-white' : 'bg-[#12100E] text-warmGray border border-[#3D332A]'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Bulanan</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('week')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors min-h-[38px] ${
              viewMode === 'week' ? 'bg-[#C86428] text-white' : 'bg-[#12100E] text-warmGray border border-[#3D332A]'
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span>Mingguan</span>
          </button>
        </div>
      </div>

      {/* Month selector when in Monthly view */}
      {viewMode === 'month' && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {MONTH_NAMES.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setSelectedMonth(m.key)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap ${
                selectedMonth === m.key
                  ? 'bg-brass text-ink'
                  : 'bg-[#1C1815] text-warmGray border border-[#342C24]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}

      {/* List & Weekly View */}
      {(viewMode === 'list' || viewMode === 'week') && (
        <div className="space-y-3">
          {scopedEvents.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-[#1C1815] border border-[#342C24] text-warmGray">
              Tidak ada jadwal pada kategori ini.
            </div>
          ) : (
            scopedEvents.map((ev) => {
              const cap = Number(ev.capacity ?? 30);
              const booked = Number(ev.booked_count ?? 0);
              const remaining = Math.max(0, cap - booked);
              return (
                <div
                  key={ev.id}
                  className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] hover:border-brass/40 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-brass font-semibold">{formatDateID(ev.starts_at, true)}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/5 text-warmGray border border-white/10">
                        {ev.category}
                      </span>
                      {ev.has_schedule_changed && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Jadwal diperbarui
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-ivory">
                      {ev.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-warmGray">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-brass" />
                        {formatTimeRangeWIB(ev.starts_at, ev.ends_at)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-brass" />
                        {ev.venue_name || ev.venue_id}
                      </span>
                      <span>
                        {remaining === 0 ? 'Sesi Penuh' : `Tersedia ${remaining}/${cap} kursi`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4">
                    <span className="text-sm font-bold text-ivory">{formatPriceIDR(ev.price_idr)}</span>
                    <Link
                      href={`/acara/${ev.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-brass hover:bg-brass-light text-ink font-semibold text-xs min-h-[40px]"
                    >
                      <span>Detail &amp; Pesan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Monthly View */}
      {viewMode === 'month' && (
        <div className="rounded-2xl bg-[#1C1815] border border-[#342C24] p-5">
          <h3 className="font-serif text-2xl text-ivory font-semibold mb-4">
            {MONTH_NAMES.find((m) => m.key === selectedMonth)?.label}
          </h3>
          {monthEvents.length === 0 ? (
            <p className="text-sm text-warmGray py-6">Belum ada agenda terjadwal di bulan ini.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {monthEvents.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/acara/${ev.slug}`}
                  className="p-4 rounded-xl bg-[#12100E] border border-[#342C24] hover:border-brass/40 transition-colors"
                >
                  <p className="text-xs text-brass font-semibold">
                    {formatDateID(ev.starts_at, true)} · {formatTimeRangeWIB(ev.starts_at, ev.ends_at)}
                  </p>
                  <p className="font-serif text-lg font-bold text-ivory mt-1">{ev.title}</p>
                  <p className="text-xs text-warmGray mt-1">
                    {ev.venue_name || ev.venue_id} · {formatPriceIDR(ev.price_idr)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
