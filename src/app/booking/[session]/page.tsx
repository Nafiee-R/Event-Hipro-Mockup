import React from 'react';
import Link from 'next/link';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import BookingFlowClient from '../../../components/BookingFlowClient';
import { getEventBySlug } from '../../../lib/events';
import { getSessionCustomer } from '../../../lib/auth';

export const revalidate = 0;

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: { session: string };
  searchParams: { code?: string };
}) {
  const [event, customer] = await Promise.all([
    getEventBySlug(params.session),
    getSessionCustomer(),
  ]);

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col bg-ink text-ivory">
        <Header />
        <main className="flex-1 flex items-center justify-center px-6 py-32">
          <div className="max-w-md text-center bg-[#1C1815] border border-brass/25 rounded-2xl p-8">
            <h1 className="font-serif text-3xl font-bold text-ivory mb-3">Sesi Tidak Ditemukan</h1>
            <p className="text-sm text-warmGray mb-6">
              Sesi pengalaman yang Anda pilih tidak tersedia atau belum diterbitkan.
            </p>
            <Link
              href="/pengalaman"
              className="inline-flex px-6 py-3 rounded-full bg-brass text-ink font-semibold text-sm"
            >
              Kembali ke Katalog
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
      <main className="flex-1 pt-24 pb-20 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-brass font-semibold mb-2">
            GHdD Experience · Pemesanan Sesi
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory">
            Reservasi &amp; E-Ticket Pengalaman
          </h1>
        </div>

        <BookingFlowClient
          event={event}
          initialCode={searchParams?.code}
          defaultCustomerName={customer?.name || ''}
          defaultCustomerEmail={customer?.email || ''}
        />
      </main>
      <Footer />
    </div>
  );
}
