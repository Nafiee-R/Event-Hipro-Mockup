import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSessionAdmin, hasExperienceManagePermission, SessionData } from './auth';
import HiproShellClient from '../components/hipro/HiproShellClient';
import { ShieldAlert } from 'lucide-react';

export async function requireHiproSession(): Promise<SessionData> {
  const staff = await getSessionAdmin();
  if (!staff) {
    redirect('/hipro/login');
  }
  return staff;
}

export function HiproShell({
  staff,
  children,
}: {
  staff: SessionData;
  children: React.ReactNode;
}) {
  return (
    <HiproShellClient
      staffName={staff.name}
      staffEmail={staff.email}
      role={staff.role}
      assignedHotelId={staff.assigned_hotel_id}
      hasExperienceManage={hasExperienceManagePermission(staff)}
    >
      {children}
    </HiproShellClient>
  );
}

export function AccessDeniedView({
  staff,
  message = 'Akses ditolak: Anda tidak memiliki penugasan untuk properti ini.',
}: {
  staff: SessionData;
  message?: string;
}) {
  return (
    <HiproShell staff={staff}>
      <div className="max-w-lg mx-auto mt-16 p-8 rounded-2xl bg-[#1C1815] border border-rose-500/30 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto" />
        <h1 className="font-serif text-2xl font-bold text-ivory">Akses Ditolak (403)</h1>
        <p className="text-sm text-warmGray">{message}</p>
        <Link
          href={staff.assigned_hotel_id ? `/hipro/hotel/${staff.assigned_hotel_id}` : '/hipro'}
          className="inline-flex px-5 py-2.5 rounded-full bg-brass text-ink font-semibold text-xs"
        >
          Kembali ke Workspace Saya
        </Link>
      </div>
    </HiproShell>
  );
}
