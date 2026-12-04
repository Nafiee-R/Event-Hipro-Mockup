import React from 'react';
import Link from 'next/link';
import { Sparkles, Music, Compass, ArrowRight } from 'lucide-react';
import { ExperienceProduct } from '../lib/types';

interface PillarsSectionProps {
  products: ExperienceProduct[];
}

const PILLARS = [
  {
    name: 'Raga Teduh',
    subtitle: 'Wellness & Mindful Movement',
    desc: 'Olah napas, kesadaran gerak di beranda senja, dan racikan jamu tradisional.',
    icon: Sparkles,
    accent: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10',
  },
  {
    name: 'Nada, Rupa & Cerita',
    subtitle: 'Cultural Salon & Performing Arts',
    desc: 'Pagelaran musik intim, sastra suara, dan kurasi sejarah instrumen klasik.',
    icon: Music,
    accent: 'text-brass border-brass/30 bg-brass/10',
  },
  {
    name: 'Jejak Kriya',
    subtitle: 'Heritage Journey & Craftsmanship',
    desc: 'Perjalanan belajar terpandu menyusuri arsip Sudirman–Malioboro dan kriya lokal.',
    icon: Compass,
    accent: 'text-[#E8844A] border-[#C86428]/40 bg-[#C86428]/10',
  },
];

export default function PillarsSection({ products }: PillarsSectionProps) {
  return (
    <section className="py-16 sm:py-20 bg-[#151210] border-t border-[#2E251E] text-ivory">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center space-x-2 text-brass text-xs font-semibold tracking-[0.22em] uppercase mb-2">
              <span className="w-6 h-[1px] bg-brass" />
              <span>Tiga Pilar · Pedoman 80/10/10</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory">
              Tiga Pilar Terintegrasi GHdD Experience
            </h2>
            <p className="text-warmGray text-sm sm:text-base mt-2 max-w-2xl font-light">
              Setiap produk pengalaman memadukan satu pilar inti (80%) dan dua elemen pendukung lintas pilar (10% + 10%) dalam satu tiket terpadu.
            </p>
          </div>
          <Link
            href="/pengalaman"
            className="inline-flex items-center text-sm font-semibold text-brass hover:text-brass-light transition-colors"
          >
            <span>Lihat semua katalog</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Link>
        </div>

        {/* Three Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.name}
                href={`/pengalaman?pillar=${encodeURIComponent(pillar.name)}`}
                className="group p-6 rounded-2xl bg-[#1C1815] border border-[#342C24] hover:border-brass/45 transition-all"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${pillar.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-[11px] uppercase tracking-wider text-warmGray/80 font-semibold">
                  {pillar.subtitle}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-ivory group-hover:text-brass transition-colors mt-1">
                  {pillar.name}
                </h3>
                <p className="text-sm text-warmGray mt-2 leading-relaxed">{pillar.desc}</p>
              </Link>
            );
          })}
        </div>

        {/* 3 Core Experience Products */}
        {products.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="p-6 rounded-2xl bg-[#181411] border border-brass/20 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-brass/15 text-brass border border-brass/30">
                      {prod.sku}
                    </span>
                    <span className="text-xs text-warmGray">
                      {prod.duration_minutes} menit · Demo
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-ivory">{prod.name}</h3>
                  <p className="text-xs text-brass mt-1 font-medium">Pilar Inti: {prod.core_pillar}</p>
                  <p className="text-sm text-warmGray mt-3 leading-relaxed">{prod.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#2E251E] flex items-center justify-between">
                  <Link
                    href={`/pengalaman?pillar=${encodeURIComponent(prod.core_pillar)}`}
                    className="inline-flex items-center text-xs font-semibold text-brass hover:text-brass-light"
                  >
                    <span>Pilih sesi</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                  <Link
                    href="/group-booking"
                    className="text-xs text-warmGray hover:text-ivory transition-colors"
                  >
                    Paket Grup →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
