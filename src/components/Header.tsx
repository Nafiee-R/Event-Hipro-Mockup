'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#12100E]/95 backdrop-blur-md border-b border-[#E1B878]/20 shadow-lg'
          : 'bg-gradient-to-b from-[#12100E]/90 via-[#12100E]/40 to-transparent'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[52px] sm:h-[56px] md:h-16 flex items-center justify-between gap-4">
        {/* Minimalist Heritage Wordmark */}
        <Link
          href="/"
          className="font-serif text-[18px] sm:text-[20px] md:text-2xl font-semibold text-ivory hover:text-brass transition-colors leading-[1.15] tracking-normal whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-brass rounded"
          aria-label="Grand Hotel de Djokja Beranda"
        >
          Grand Hotel de Djokja
        </Link>

        {/* Clean Desktop Navigation */}
        <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-6 text-xs font-medium tracking-wider uppercase text-ivory/80">
          <Link href="/pengalaman" className="hover:text-brass transition-colors">Pengalaman</Link>
          <Link href="/agenda" className="hover:text-brass transition-colors">Kalender</Link>
          <Link href="/1911-circle" className="hover:text-brass transition-colors">1911 Circle</Link>
          <Link href="/group-booking" className="hover:text-brass transition-colors">Grup &amp; Privat</Link>
          <Link href="/stories" className="hover:text-brass transition-colors">Stories</Link>
          <Link href="/about" className="hover:text-brass transition-colors">Tentang</Link>
          <Link
            href="/pesanan"
            className="px-3.5 py-1.5 rounded-full border border-brass/40 text-brass hover:bg-brass hover:text-ink transition-colors font-semibold"
          >
            Pesanan
          </Link>
        </nav>
      </div>
    </header>
  );
}
