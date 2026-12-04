import React from 'react';
import Link from 'next/link';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { getStories } from '../../lib/events';

export const revalidate = 0;

export default async function StoriesPage() {
  const stories = await getStories();

  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />
      <main className="flex-1 pt-24 pb-20 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-brass font-semibold mb-2">
            Jurnal &amp; Dokumentasi Budaya
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ivory">
            Stories · Hotel Indonesia Properti
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stories.map((st) => (
            <Link
              key={st.id}
              href={`/stories/${st.slug}`}
              className="p-6 rounded-2xl bg-[#1C1815] border border-[#342C24] hover:border-brass/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="text-brass font-semibold uppercase tracking-wider">{st.category}</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-warmGray">Demo</span>
                </div>
                <h2 className="font-serif text-2xl font-bold text-ivory">{st.title}</h2>
                <p className="text-sm text-warmGray mt-2 leading-relaxed">{st.excerpt}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#2E251E] text-xs text-warmGray/80 flex justify-between">
                <span>{st.author_name}</span>
                <span className="text-brass font-semibold">Baca selengkapnya →</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
