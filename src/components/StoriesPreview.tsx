import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Quote } from 'lucide-react';
import { Story } from '../lib/types';

interface StoriesPreviewProps {
  stories: Story[];
}

export default function StoriesPreview({ stories }: StoriesPreviewProps) {
  return (
    <section className="py-16 sm:py-20 bg-[#12100E] border-t border-[#2E251E] text-ivory">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center space-x-2 text-brass text-xs font-semibold tracking-[0.22em] uppercase mb-2">
              <span className="w-6 h-[1px] bg-brass" />
              <span>Cerita &amp; Kesaksian Tamu</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory">
              Kisah di Balik Ruang Heritage
            </h2>
          </div>
          <Link
            href="/stories"
            className="inline-flex items-center text-sm font-semibold text-brass hover:text-brass-light"
          >
            <span>Baca semua cerita</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Stories */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {stories.slice(0, 2).map((st) => (
              <Link
                key={st.id}
                href={`/stories/${st.slug}`}
                className="group p-6 rounded-2xl bg-[#1C1815] border border-[#342C24] hover:border-brass/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-brass">
                      {st.category}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-white/5 text-warmGray border border-white/10">
                      Contoh / Demo
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-ivory group-hover:text-brass transition-colors">
                    {st.title}
                  </h3>
                  <p className="text-sm text-warmGray mt-2 leading-relaxed line-clamp-3">
                    {st.excerpt}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#2E251E] flex items-center justify-between text-xs text-warmGray/80">
                  <span>{st.author_name}</span>
                  <span className="inline-flex items-center text-brass font-semibold">
                    <BookOpen className="w-3.5 h-3.5 mr-1" />
                    Baca
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Sample Testimonial (explicitly labeled Demo/Contoh per Section 4 T01/Beranda) */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-[#181411] border border-brass/25 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <Quote className="w-7 h-7 text-brass/70" />
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Testimoni Contoh (Demo)
                </span>
              </div>
              <p className="font-serif text-lg italic text-ivory/95 leading-relaxed">
                “Alunan keroncong di beranda senja dan racikan jamu hangat membuat kami merasakan Yogyakarta jauh lebih dekat daripada sekadar menginap.”
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#2E251E] flex items-center justify-between text-xs">
              <div>
                <p className="font-semibold text-ivory">Nadia &amp; Bagas (Contoh)</p>
                <p className="text-warmGray/75">Peserta Simulasi 1911 Cultural Salon</p>
              </div>
              <Link href="/1911-circle" className="text-brass font-semibold hover:underline">
                1911 Circle →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
