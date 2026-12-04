import React from 'react';
import { requireHiproSession, HiproShell, AccessDeniedView } from '../../../lib/hiproPageGuard';
import { getAllStaffUsers, getHotelsForStaff, getAuditLogs } from '../../../lib/hipro';
import UsersClient from '../../../components/hipro/UsersClient';

export const revalidate = 0;

export default async function HiproUsersPage() {
  const staff = await requireHiproSession();
  if (staff.role !== 'super_admin') {
    return <AccessDeniedView staff={staff} message="Hanya HIPRO Super Admin / Blueprint Creator yang dapat mengakses Manajemen Pengguna & RBAC." />;
  }

  const [users, hotels, auditLogs] = await Promise.all([
    getAllStaffUsers(),
    getHotelsForStaff(staff),
    getAuditLogs(30),
  ]);

  return (
    <HiproShell staff={staff}>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-semibold">
            Administrasi &amp; Tata Kelola Akses
          </p>
          <h1 className="font-serif text-3xl font-bold text-ivory mt-1">
            Manajemen Pengguna, Role &amp; Audit
          </h1>
        </div>
        <UsersClient users={users} hotels={hotels} auditLogs={auditLogs} />
      </div>
    </HiproShell>
  );
}
