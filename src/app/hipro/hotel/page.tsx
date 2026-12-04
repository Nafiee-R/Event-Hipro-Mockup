import React from 'react';
import Link from 'next/link';
import { requireHiproSession, HiproShell } from '../../../lib/hiproPageGuard';
import { getHotelsForStaff } from '../../../lib/hipro';
import StatusBadge from '../../../components/hipro/StatusBadge';
import { MapPin, ArrowRight, BedDouble, UserCheck } from 'lucide-react';

export const revalidate = 0;

export default async function HotelDirectoryPage() {
  const staff = await requireHiproSession();
  const hotels = await getHotelsForStaff(staff);

  return (
    <HiproShell staff={staff}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
              Portal B · Modul B · Portfolio Property Directory
            </p>
            <h1 className="font-serif text-3xl font-bold text-ivory mt-1">
              Direktori 11 Properti HIPRO
            </h1>
            <p className="text-xs text-warmGray mt-1">
              Menampilkan {hotels.length} properti sesuai hak akses RBAC Anda. Grand Hotel de Djokja (GHdD) adalah pilot transformasi; 10 properti lainnya memerlukan diagnosis mandiri.
            </p>
          </div>
        </div>

        {hotels.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#141D19] border border-amber-500/30 text-sm text-amber-200">
            Belum ada penugasan properti untuk akun Anda. Hubungi HIPRO Super Admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {hotels.map((h) => (
              <Link
                key={h.id}
                href={`/hipro/hotel/${h.id}`}
                className="p-5 rounded-2xl bg-[#141D19] border border-[#24332C] hover:border-brass/50 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-brass flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {h.city}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {h.is_pilot === 1 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brass text-ink">
                          PILOT UTAMA
                        </span>
                      )}
                      <StatusBadge label={h.data_status_label || 'Belum tersedia'} />
                    </div>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-ivory">{h.name}</h2>
                  <p className="text-xs text-warmGray mt-0.5">{h.category}</p>
                  <p className="text-xs text-warmGray/80 mt-2 line-clamp-2">{h.positioning}</p>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-[#202E27] text-[11px]">
                    <div className="flex items-center gap-1.5 text-warmGray">
                      <BedDouble className="w-3.5 h-3.5 text-brass/80" />
                      <span>{h.room_count ? `${h.room_count} Kamar` : 'Inventori N/A'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-warmGray truncate">
                      <UserCheck className="w-3.5 h-3.5 text-brass/80 flex-shrink-0" />
                      <span className="truncate">{h.gm_pic || 'PIC Belum Ditunjuk'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#202E27] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#0F1613] border border-[#2A3B33] text-[10px] text-ivory">
                      Dx: {h.diagnosis_status}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-brass/15 border border-brass/30 text-[10px] text-brass">
                      {h.transformation_status}
                    </span>
                  </div>
                  <span className="text-brass font-semibold inline-flex items-center gap-1">
                    Workspace <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </HiproShell>
  );
}
