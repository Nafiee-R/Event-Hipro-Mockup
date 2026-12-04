import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import GroupBookingClient from '../../components/GroupBookingClient';

export default function GroupBookingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />
      <main className="flex-1 pt-24 pb-20 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-brass font-semibold mb-2">
            Institutional &amp; Private Experience
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ivory">
            Inquiry Rombongan &amp; Acara Privat
          </h1>
          <p className="text-warmGray text-sm sm:text-base mt-2 max-w-2xl">
            Ajukan kunjungan belajar kampus, sekolah, perusahaan, atau komunitas untuk The Sudirman Heritage Journey maupun 1911 Cultural Salon.
          </p>
        </div>
        <GroupBookingClient />
      </main>
      <Footer />
    </div>
  );
}
