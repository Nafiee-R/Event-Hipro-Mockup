'use client';

import React, { useState, useEffect } from 'react';
import HiproSidebar from './HiproSidebar';
import { StaffRole } from '../../lib/types';

interface HiproShellClientProps {
  staffName: string;
  staffEmail: string;
  role: StaffRole;
  assignedHotelId?: string | null;
  hasExperienceManage?: boolean;
  children: React.ReactNode;
}

export default function HiproShellClient({
  staffName,
  staffEmail,
  role,
  assignedHotelId,
  hasExperienceManage,
  children,
}: HiproShellClientProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('hipro_sidebar_collapsed');
      if (saved === '1') setCollapsed(true);
    } catch {
      // ignore
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('hipro_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#12100E] text-ivory flex flex-col lg:flex-row">
      <HiproSidebar
        staffName={staffName}
        staffEmail={staffEmail}
        role={role}
        assignedHotelId={assignedHotelId}
        hasExperienceManage={hasExperienceManage}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
      />
      <main
        className={`flex-1 transition-all duration-300 p-5 sm:p-8 max-w-[1440px] w-full ${
          collapsed ? 'lg:ml-[72px]' : 'lg:ml-[272px]'
        }`}
      >
        {children}
      </main>
    </div>
  );
}
