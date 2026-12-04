import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#342C24] bg-[#12100E] py-10 text-warmGray">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-xl sm:text-2xl text-ivory font-semibold tracking-wide">
              Grand Hotel de Djokja
            </p>
            <p className="text-xs sm:text-sm text-warmGray/80 mt-1">
              Djogja Living Culture · Beyond Hotel. Beyond Stay. Experience Djogja.
            </p>
          </div>

          <nav aria-label="Navigasi Portal Pengalaman" className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm">
            <Link href="/pengalaman" className="text-ivory/85 hover:text-brass transition-colors py-1">
              Katalog Pengalaman
            </Link>
            <Link href="/agenda" className="text-ivory/85 hover:text-brass transition-colors py-1">
              Kalender 2027
            </Link>
            <Link href="/1911-circle" className="text-ivory/85 hover:text-brass transition-colors py-1">
              1911 Circle
            </Link>
            <Link href="/pesanan" className="text-ivory/85 hover:text-brass transition-colors py-1">
              Pesanan Saya
            </Link>
            <Link href="/group-booking" className="text-ivory/85 hover:text-brass transition-colors py-1">
              Group Inquiry
            </Link>
            <Link href="/stories" className="text-ivory/85 hover:text-brass transition-colors py-1">
              Stories
            </Link>
            <Link href="/about" className="text-ivory/85 hover:text-brass transition-colors py-1">
              Tentang Kami
            </Link>
          </nav>
        </div>

        {/* Divider with Heritage Ornament */}
        <div className="heritage-divider my-6">
          <div className="heritage-divider-diamond" />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-warmGray/70">
          <p>© 2027 Grand Hotel de Djokja (HIPRO Portfolio Pilot). Seluruh hak cipta dilindungi.</p>
          <p>GHdD Experience · Simulasi Pemesanan &amp; E-Ticket</p>
        </div>
      </div>
    </footer>
  );
}
