import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import AgendaCalendarClient from '../../components/AgendaCalendarClient';
import { getPublicEvents } from '../../lib/events';

export const revalidate = 0;

export default async function AgendaPage() {
  const events = await getPublicEvents();

  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />
      <main className="flex-1 pt-24 pb-20 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-brass font-semibold mb-2">
            Kalender Program Tahunan · WIB
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ivory">
            Kalender Agenda 2027
          </h1>
          <p className="text-warmGray text-sm sm:text-base mt-2 max-w-2xl">
            Pantau jadwal terbaru, kapasitas kursi, dan arsip kegiatan di Grand Hotel De Djokja.
          </p>
        </div>

        <AgendaCalendarClient events={events} />
      </main>
      <Footer />
    </div>
  );
}
