import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import MyBookingsClient from '../../components/MyBookingsClient';

export default function PesananPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />
      <main className="flex-1 pt-24 pb-20 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-brass font-semibold mb-2">
            Kelola Reservasi &amp; E-Ticket
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ivory">Pesanan Saya</h1>
        </div>
        <MyBookingsClient />
      </main>
      <Footer />
    </div>
  );
}
