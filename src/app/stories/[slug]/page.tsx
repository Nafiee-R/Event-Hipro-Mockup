import React from 'react';
import Link from 'next/link';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import { getStoryBySlug } from '../../../lib/events';
import { ArrowLeft } from 'lucide-react';

export const revalidate = 0;

export default async function StoryDetailPage({ params }: { params: { slug: string } }) {
  const story = await getStoryBySlug(params.slug);

  if (!story) {
    return (
      <div className="min-h-screen flex flex-col bg-ink text-ivory">
        <Header />
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-4">
            <h1 className="font-serif text-3xl text-ivory">Cerita Tidak Ditemukan</h1>
            <Link href="/stories" className="text-brass underline text-sm">
              Kembali ke Stories
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />
      <main className="flex-1 pt-24 pb-20 max-w-3xl w-full mx-auto px-4 sm:px-6">
        <Link href="/stories" className="inline-flex items-center gap-1.5 text-xs text-brass mb-6">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Stories</span>
        </Link>
        <span className="block text-xs uppercase tracking-wider text-brass font-semibold">
          {story.category} · Contoh / Demo
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ivory mt-2 leading-tight">
          {story.title}
        </h1>
        <p className="text-xs text-warmGray mt-3 pb-6 border-b border-[#342C24]">
          Oleh {story.author_name} · Atribusi media: {story.media_attribution}
        </p>
        <div className="mt-6 text-ivory/90 text-base leading-relaxed whitespace-pre-line">
          {story.content}
        </div>
      </main>
      <Footer />
    </div>
  );
}
