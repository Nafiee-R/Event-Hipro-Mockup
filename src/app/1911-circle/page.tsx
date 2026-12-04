import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import CircleClient from '../../components/CircleClient';
import { getSessionCustomer } from '../../lib/auth';
import { ensureDbReady } from '../../lib/db';

export const revalidate = 0;

export default async function CirclePage() {
  const customer = await getSessionCustomer();
  let ledger: any[] = [];
  let totalStamps = 0;

  if (customer) {
    const db = await ensureDbReady();
    const res = await db.execute({
      sql: 'SELECT * FROM loyalty_ledger WHERE customer_id = ? ORDER BY created_at DESC',
      args: [customer.id],
    });
    ledger = res.rows as any[];
    totalStamps = ledger.reduce((acc, r) => acc + Number(r.stamps_delta || 0), 0);
  }

  return (
    <div className="min-h-screen flex flex-col bg-ink text-ivory">
      <Header />
      <main className="flex-1 pt-24 pb-20 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-brass font-semibold mb-2">
            Program Retensi &amp; Keanggotaan
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ivory">
            The 1911 Circle &amp; Heritage Passport
          </h1>
          <p className="text-warmGray text-sm sm:text-base mt-2 max-w-2xl">
            Nikmati akses prioritas, manfaat F&amp;B, dan kumpulkan stamp dari setiap kehadiran sesi pengalaman Anda.
          </p>
        </div>

        <CircleClient initialCustomer={customer} ledger={ledger} totalStamps={totalStamps} />
      </main>
      <Footer />
    </div>
  );
}
