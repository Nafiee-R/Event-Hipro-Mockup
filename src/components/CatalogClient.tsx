'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, RotateCcw, Calendar, MapPin, Users, ArrowRight, Sparkles } from 'lucide-react';
import EventImage from './EventImage';
import { Event, Venue } from '../lib/types';
import { formatDateShortID, formatTimeRangeWIB, formatPriceIDR, getMonthWIB, isEventEnded } from '../lib/date';

interface CatalogClientProps {
  events: Event[];
  venues: Venue[];
  initialPillar?: string;
}

const PILLARS = ['all', 'Raga Teduh', 'Nada, Rupa & Cerita', 'Jejak Kriya'];

export default function CatalogClient({ events, venues, initialPillar = 'all' }: CatalogClientProps) {
  const [q, setQ] = useState('');
  const [pillar, setPillar] = useState(initialPillar || 'all');
  const [category, setCategory] = useState('all');
  const [venueId, setVenueId] = useState('all');
  const [month, setMonth] = useState('all');
  const [price, setPrice] = useState<'all' | 'free' | 'paid'>('all');
  const [sortBy, setSortBy] = useState<'nearest' | 'price_asc' | 'price_desc'>('nearest');

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(events.map((e) => e.category)))],
    [events]
  );

  const filtered = useMemo(() => {
    const list = events.filter((e) => {
      if (q.trim()) {
        const needle = q.toLowerCase();
        const hay = `${e.title} ${e.description} ${e.product?.name || ''} ${e.product?.sku || ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (pillar !== 'all' && e.product?.core_pillar !== pillar) return false;
      if (category !== 'all' && e.category.toLowerCase() !== category.toLowerCase()) return false;
      if (venueId !== 'all' && e.venue_id !== venueId) return false;
      if (month !== 'all' && getMonthWIB(e.starts_at) !== month) return false;
      if (price === 'free' && e.price_idr > 0) return false;
      if (price === 'paid' && e.price_idr === 0) return false;
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price_idr - b.price_idr);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price_idr - a.price_idr);
    }
    return list;
  }, [events, q, pillar, category, venueId, month, price, sortBy]);

  const resetFilters = () => {
    setQ('');
    setPillar('all');
    setCategory('all');
    setVenueId('all');
    setMonth('all');
    setPrice('all');
  };

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="bg-[#1C1815] border border-[#342C24] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-warmGray/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari pengalaman, SKU, atau tema..."
              aria-label="Cari pengalaman"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory placeholder:text-warmGray/50 focus:outline-none focus:border-brass"
            />
          </div>

          <select
            value={pillar}
            onChange={(e) => setPillar(e.target.value)}
            aria-label="Filter Pilar Inti"
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory focus:outline-none focus:border-brass"
          >
            {PILLARS.map((p) => (
              <option key={p} value={p}>
                {p === 'all' ? 'Semua Pilar' : p}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter Kategori"
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory focus:outline-none focus:border-brass"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'Semua Kategori' : c}
              </option>
            ))}
          </select>

          <select
            value={venueId}
            onChange={(e) => setVenueId(e.target.value)}
            aria-label="Filter Lokasi"
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory focus:outline-none focus:border-brass"
          >
            <option value="all">Semua Ruang</option>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>

          <select
            value={price}
            onChange={(e) => setPrice(e.target.value as any)}
            aria-label="Filter Harga"
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory focus:outline-none focus:border-brass"
          >
            <option value="all">Semua Harga</option>
            <option value="free">Gratis</option>
            <option value="paid">Berbayar</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-warmGray pt-1">
          <span>
            Menampilkan <strong className="text-ivory">{filtered.length}</strong> dari {events.length} sesi pengalaman
          </span>
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Urutkan pengalaman"
              className="px-3 py-1.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory focus:outline-none focus:border-brass"
            >
              <option value="nearest">Urutkan: Sesi Terdekat</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-brass hover:text-brass-light font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 px-6 rounded-2xl bg-[#1C1815] border border-[#342C24]">
          <Sparkles className="w-10 h-10 text-brass/60 mx-auto mb-3" />
          <h3 className="font-serif text-2xl text-ivory font-semibold">Tidak ada pengalaman yang cocok</h3>
          <p className="text-sm text-warmGray mt-2 max-w-md mx-auto">
            Coba ubah kata kunci atau reset filter untuk melihat seluruh katalog pengalaman 2027.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brass text-ink font-semibold text-sm hover:bg-brass-light transition-colors min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Filter</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ev) => {
            const cap = Number(ev.capacity ?? 30);
            const booked = Number(ev.booked_count ?? 0);
            const remaining = Math.max(0, cap - booked);
            const isFull = remaining === 0;
            const isFew = !isFull && remaining <= Math.ceil(cap * 0.2);
            const ended = isEventEnded(ev.ends_at);

            return (
              <div
                key={ev.id}
                className="rounded-2xl bg-[#1C1815] border border-[#342C24] hover:border-brass/40 overflow-hidden flex flex-col transition-all"
              >
                <div className="relative aspect-[16/10] bg-[#12100E]">
                  <EventImage
                    src={ev.cover_url}
                    alt={ev.cover_alt || ev.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {ev.product && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#12100E]/85 text-brass border border-brass/40 backdrop-blur-sm">
                        {ev.product.core_pillar}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#C86428]/90 text-white">
                      {ev.category}
                    </span>
                  </div>
                  {ended ? (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/75 text-warmGray border border-white/15">
                      Selesai
                    </div>
                  ) : isFull ? (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-600/90 text-white">
                      Sesi Penuh
                    </div>
                  ) : isFew ? (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-600/90 text-white">
                      Terbatas ({remaining} sisa)
                    </div>
                  ) : null}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {ev.product && (
                      <p className="text-[11px] font-mono text-brass/90 mb-1">{ev.product.sku}</p>
                    )}
                    <h3 className="font-serif text-2xl font-semibold text-ivory leading-snug">
                      {ev.title}
                    </h3>
                    <div className="mt-3 space-y-1.5 text-xs text-warmGray">
                      <p className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-brass" />
                        <span>
                          {formatDateShortID(ev.starts_at)} · {formatTimeRangeWIB(ev.starts_at, ev.ends_at)}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-brass" />
                        <span>{ev.venue_name || ev.venue_id}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-brass" />
                        <span>
                          {isFull ? 'Kapasitas penuh' : `Tersisa ${remaining} dari ${cap} kursi`}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#2E251E] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-warmGray/70 uppercase">Tarif</p>
                      <p className="text-base font-bold text-ivory">
                        {formatPriceIDR(ev.price_idr)}
                      </p>
                    </div>
                    <Link
                      href={`/acara/${ev.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-brass hover:bg-brass-light text-ink font-semibold text-xs transition-colors min-h-[40px]"
                    >
                      <span>{isFull ? 'Lihat Detail' : 'Pesan Pengalaman'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
