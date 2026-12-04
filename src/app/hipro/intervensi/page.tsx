import React from 'react';
import { requireHiproSession, HiproShell } from '../../../lib/hiproPageGuard';
import { ensureDbReady } from '../../../lib/db';
import { Lightbulb, ShieldAlert, CheckCircle2, ArrowUpRight } from 'lucide-react';

export const revalidate = 0;

export default async function HiproInterventionsPage({
  searchParams,
}: {
  searchParams: { category?: string; q?: string };
}) {
  const staff = await requireHiproSession();
  const db = await ensureDbReady();
  const res = await db.execute('SELECT * FROM interventions ORDER BY code ASC');
  const allInterventions = res.rows as any[];

  const categories = Array.from(new Set(allInterventions.map((i) => i.category)));
  const selectedCat = searchParams?.category || 'all';
  const query = (searchParams?.q || '').trim().toLowerCase();

  const filtered = allInterventions.filter((i) => {
    const matchCat = selectedCat === 'all' || i.category === selectedCat;
    const matchQ =
      !query ||
      String(i.title).toLowerCase().includes(query) ||
      String(i.target_problem).toLowerCase().includes(query) ||
      String(i.actions).toLowerCase().includes(query);
    return matchCat && matchQ;
  });

  return (
    <HiproShell staff={staff}>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Portal B · Modul F · Strategic Intervention Library
          </p>
          <h1 className="font-serif text-3xl font-bold text-ivory mt-1">
            Pustaka Intervensi Strategis HIPRO
          </h1>
          <p className="text-xs text-warmGray mt-1">
            Sistem merekomendasikan intervensi berdasarkan masalah terdiagnosis, namun keputusan pemilihan tetap berada di tangan manajemen berwenang.
          </p>
        </div>

        {/* Filter Bar */}
        <form method="GET" className="p-4 rounded-2xl bg-[#141D19] border border-[#24332C] flex flex-wrap items-center gap-3">
          <input
            type="text"
            name="q"
            defaultValue={searchParams?.q || ''}
            placeholder="Cari masalah, tindakan, atau kode..."
            className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#0F1613] border border-[#2A3B33] text-xs text-ivory"
          />
          <select
            name="category"
            defaultValue={selectedCat}
            className="px-3 py-2 rounded-xl bg-[#0F1613] border border-[#2A3B33] text-xs text-ivory"
          >
            <option value="all">Semua Kategori ({allInterventions.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button type="submit" className="px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs">
            Terapkan
          </button>
        </form>

        {/* Intervention Cards */}
        {filtered.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#141D19] border border-[#24332C] text-center text-sm text-warmGray">
            Tidak ada intervensi yang cocok dengan filter Anda.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-brass/15 text-brass border border-brass/30">
                      {item.code} · {item.category}
                    </span>
                    <span className="text-[11px] text-warmGray">Risiko: {item.risk_level}</span>
                  </div>

                  <h2 className="font-serif text-xl font-bold text-ivory flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-brass flex-shrink-0" />
                    <span>{item.title}</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#0F1613] border border-[#202E27]">
                      <p className="text-[10px] uppercase tracking-wider text-warmGray font-semibold">Masalah yang Ditangani</p>
                      <p className="text-ivory mt-1">{item.target_problem}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0F1613] border border-[#202E27]">
                      <p className="text-[10px] uppercase tracking-wider text-warmGray font-semibold">Kondisi Hotel Cocok</p>
                      <p className="text-ivory mt-1">{item.fit_criteria}</p>
                    </div>
                  </div>

                  <div className="text-xs space-y-2">
                    <div>
                      <span className="text-warmGray font-semibold">Tindakan Rekomendasi: </span>
                      <span className="text-ivory">{item.actions}</span>
                    </div>
                    <div>
                      <span className="text-warmGray font-semibold">Kebutuhan Investasi / Ops: </span>
                      <span className="text-ivory">{item.investment_note}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#202E27] space-y-2 text-[11px]">
                  <div className="flex items-start gap-1.5 text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <span>KPI Target: {item.expected_kpis}</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-amber-300">
                    <ShieldAlert className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <span>Prasyarat Replikasi: {item.replication_prereq}</span>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-warmGray">
                    <span>Aset Terkait: {item.asset_type}</span>
                    <span className="inline-flex items-center gap-1 text-brass font-semibold">
                      Siap dipilih di Workspace <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </HiproShell>
  );
}
