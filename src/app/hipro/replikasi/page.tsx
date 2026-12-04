import React from 'react';
import { requireHiproSession, HiproShell } from '../../../lib/hiproPageGuard';
import { ensureDbReady } from '../../../lib/db';
import ReplicationClient from '../../../components/hipro/ReplicationClient';

export const revalidate = 0;

export default async function HiproReplicationPage() {
  const staff = await requireHiproSession();
  const db = await ensureDbReady();
  const res = await db.execute(`
    SELECT r.*, h.name as hotel_name
    FROM replication_cases r
    LEFT JOIN hotels h ON r.hotel_id = h.id
    ORDER BY r.status DESC, r.id ASC
  `);

  const cases = res.rows as any[];

  return (
    <HiproShell staff={staff}>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Portal B · Modul L · Knowledge &amp; Replication Library
          </p>
          <h1 className="font-serif text-3xl font-bold text-ivory mt-1">
            Pustaka Pengetahuan &amp; Replikasi Transformasi
          </h1>
          <p className="text-xs text-warmGray mt-1">
            Menyimpan pembelajaran tervalidasi dari pilot GHdD dan properti lain: memisahkan elemen yang dapat distandardisasi dengan elemen yang wajib dikustomisasi per hotel.
          </p>
        </div>

        <ReplicationClient cases={cases} role={staff.role} />
      </div>
    </HiproShell>
  );
}
