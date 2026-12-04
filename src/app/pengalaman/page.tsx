import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import CatalogClient from '../../components/CatalogClient';
import { getPublicEvents, getVenues } from '../../lib/events';

export const revalidate = 0;

export default async function PengalamanPage({
  searchParams,
}: {
  searchParams: { pillar?: string };
}) {
  const [events, venues] = await Promise.all([getPublicEvents(), getVenues()]);

  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />
      <main className="flex-1 pt-24 pb-20 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-brass font-semibold mb-2">
            Hotel Indonesia Properti · Katalog 2027
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ivory">
            Katalog Pengalaman Hotel Indonesia Properti
          </h1>
          <p className="text-warmGray text-sm sm:text-base mt-2 max-w-2xl">
            Pilih pengalaman terkurasi berdasarkan pilar, ruang heritage, atau jadwal terdekat.
          </p>
        </div>

        <CatalogClient events={events} venues={venues} initialPillar={searchParams?.pillar || 'all'} />
      </main>
      <Footer />
    </div>
  );
}
