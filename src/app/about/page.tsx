import React from 'react';
import Link from 'next/link';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />
      <main className="flex-1 pt-24 pb-20 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-brass font-semibold mb-2">
            Djogja Living Culture · Est. 1911
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ivory">
            Tentang Grand Hotel de Djokja Experience
          </h1>
          <p className="text-warmGray text-base mt-3 leading-relaxed">
            Beyond Hotel. Beyond Stay. Experience Djogja. Grand Hotel de Djokja bertransformasi menjadi destinasi gaya hidup dan budaya kontemporer di jantung Yogyakarta — menghadirkan kurasi kebugaran sadar, seni pertunjukan, musik, dan warisan hidup.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#1C1815] border border-brass/25 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-2xl font-semibold text-ivory">Lokasi &amp; Akses</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Catatan Sejarah &amp; Akses · Perlu Verifikasi PIC
            </span>
          </div>
          <p className="text-sm text-warmGray leading-relaxed">
            Jl. Malioboro, Yogyakarta 55271, Indonesia. Dapat diakses dengan berjalan kaki dari Stasiun Tugu Yogyakarta dan area pejalan kaki Malioboro. Detail parkir rombongan dan akses kursi roda dikonfirmasi oleh tim operasional saat pemesanan.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-ivory">Pertanyaan Umum (FAQ)</h2>
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#1C1815] border border-[#342C24]">
              <p className="font-semibold text-ivory text-sm">Apakah tamu non-menginap dapat mengikuti sesi GHdD Experience?</p>
              <p className="text-xs text-warmGray mt-1">Ya, seluruh pengalaman terbuka bagi tamu menginap maupun pengunjung umum sesuai kuota sesi.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#1C1815] border border-[#342C24]">
              <p className="font-semibold text-ivory text-sm">Bagaimana cara memesan untuk rombongan kampus atau perusahaan?</p>
              <p className="text-xs text-warmGray mt-1">
                Silakan ajukan melalui halaman <Link href="/group-booking" className="text-brass underline">Inquiry Rombongan</Link> untuk mendapatkan nomor referensi dan penjadwalan khusus.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
