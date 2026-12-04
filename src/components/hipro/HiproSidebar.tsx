'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  BarChart3,
  Tag,
  ClipboardCheck,
  Users,
  Calendar,
  PlusCircle,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Stethoscope,
  FileCheck2,
  Grid2x2,
  Lightbulb,
  Compass,
  Warehouse,
  Calculator,
  Target,
  ListChecks,
  BookOpenCheck,
} from 'lucide-react';
import { StaffRole, STAFF_ROLE_LABELS } from '../../lib/types';

interface HiproSidebarProps {
  staffName: string;
  staffEmail: string;
  role: StaffRole;
  assignedHotelId?: string | null;
  hasExperienceManage?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const HOTEL_QUICK_LIST = [
  { id: 'all', name: 'Semua 11 Properti (Portfolio)' },
  { id: 'ghdd', name: 'Grand Hotel de Djokja (Pilot)' },
  { id: 'merusaka', name: 'Merusaka Nusa Dua' },
  { id: 'truntum-kuta', name: 'Truntum Kuta' },
  { id: 'inna-bali-heritage', name: 'Inna Bali Heritage Hotel' },
  { id: 'patra-jasa-bali', name: 'The Patra Bali Resort & Villas' },
  { id: 'patra-semarang', name: 'Patra Semarang Hotel & Convention' },
  { id: 'patra-cirebon', name: 'Patra Cirebon Hotel & Convention' },
  { id: 'patra-jakarta', name: 'Patra Jasa Jakarta' },
  { id: 'patra-bandung', name: 'Patra Bandung Hotel' },
  { id: 'patra-dumai', name: 'Patra Dumai Hotel' },
  { id: 'patra-parapat', name: 'Patra Parapat Lake Resort' },
];

export default function HiproSidebar({
  staffName,
  staffEmail,
  role,
  assignedHotelId,
  hasExperienceManage,
  collapsed = false,
  onToggleCollapse,
}: HiproSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPortfolioRole = role === 'super_admin' || role === 'hipro_management';
  const isDeptTeam = role === 'hotel_team';
  const roleLabel = STAFF_ROLE_LABELS[role] || role;

  // Determine active hotel workspace id from URL or assigned hotel
  const hotelMatch = pathname.match(/^\/hipro\/hotel\/([^/]+)/);
  const activeHotelId =
    hotelMatch?.[1] ||
    assignedHotelId ||
    'ghdd';

  const groups = [
    {
      label: 'Portfolio & Strategi',
      items: [
        ...(!isDeptTeam
          ? [{ title: 'Portfolio Dashboard (11)', href: '/hipro', icon: LayoutDashboard }]
          : []),
        { title: 'Direktori 11 Hotel', href: '/hipro/hotel', icon: Building2 },
        ...(isPortfolioRole
          ? [{ title: 'Segmentasi 2x2', href: '/hipro/segmentasi', icon: Grid2x2 }]
          : []),
        { title: 'Pustaka Intervensi (13)', href: '/hipro/intervensi', icon: Lightbulb },
        { title: 'Knowledge & Replikasi', href: '/hipro/replikasi', icon: BookOpenCheck },
      ],
    },
    {
      label: `Workspace (${activeHotelId.toUpperCase()})`,
      items: [
        { title: 'Profil & Baseline', href: `/hipro/hotel/${activeHotelId}`, icon: Building2 },
        { title: 'Diagnosis 6 Dimensi', href: `/hipro/hotel/${activeHotelId}/diagnosis`, icon: Stethoscope },
        { title: 'Bukti & Data Register', href: `/hipro/hotel/${activeHotelId}/bukti`, icon: FileCheck2 },
        { title: 'Produktivitas Aset', href: `/hipro/hotel/${activeHotelId}/aset`, icon: Warehouse },
        { title: 'Transformation Plan', href: `/hipro/hotel/${activeHotelId}/transformasi`, icon: Compass },
        ...(!isDeptTeam
          ? [{ title: 'Financial Business Case', href: `/hipro/hotel/${activeHotelId}/business-case`, icon: Calculator }]
          : []),
        { title: 'KPI Scorecard', href: `/hipro/hotel/${activeHotelId}/kpi`, icon: Target },
        { title: 'Action Plan & Gantt', href: `/hipro/hotel/${activeHotelId}/aksi`, icon: ListChecks },
      ],
    },
    {
      label: 'GHdD Experience Ops',
      items: [
        ...(!isDeptTeam
          ? [
              { title: 'Performa Experience', href: '/hipro/performa', icon: BarChart3 },
              { title: 'Promosi & Himbara', href: '/hipro/promosi', icon: Tag },
              { title: 'Evaluasi Pilot', href: '/hipro/evaluasi', icon: ClipboardCheck },
            ]
          : []),
        ...(hasExperienceManage || role === 'super_admin'
          ? [
              { title: 'Daftar Event & Kalender', href: '/admin/acara', icon: Calendar },
              { title: 'Tambah Event Baru', href: '/admin/acara/baru', icon: PlusCircle },
            ]
          : []),
      ],
    },
    {
      label: 'Administrasi & RBAC',
      items: [
        ...(role === 'super_admin'
          ? [{ title: 'User, Role & Audit Log', href: '/hipro/pengguna', icon: Users }]
          : []),
      ],
    },
  ].filter((g) => g.items.length > 0);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'Portfolio & Strategi': true,
    [`Workspace (${activeHotelId.toUpperCase()})`]: true,
    'GHdD Experience Ops': true,
    'Administrasi & RBAC': true,
  });

  useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev };
      for (const g of groups) {
        if (g.items.some((item) => pathname === item.href)) {
          next[g.label] = true;
        }
      }
      return next;
    });
  }, [pathname]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
    } catch {
      // ignore
    }
    window.location.href = '/hipro/login';
  };

  return (
    <>
      <div className="lg:hidden bg-[#0E1713] border-b border-[#25382E] px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu HIPRO"
            className="p-2 rounded-xl bg-[#15221C] border border-white/10 text-ivory hover:text-brass transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <span className="font-serif text-lg font-bold text-ivory">HIPRO Transformation Hub</span>
            <span className="block text-[10px] text-brass uppercase font-semibold">{roleLabel}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="p-2 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/20"
          title="Keluar"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-[#0F1613] border-r border-[#24332C] flex flex-col justify-between transition-all duration-300 shadow-2xl ${
          collapsed ? 'lg:w-[72px]' : 'lg:w-[272px]'
        } ${mobileOpen ? 'translate-x-0 w-[280px]' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-none">
          <div className="flex items-center justify-between pb-3 px-1 border-b border-[#24332C]">
            {(!collapsed || mobileOpen) && (
              <div className="min-w-0">
                <p className="font-serif text-lg font-bold text-ivory truncate">HIPRO Transformation</p>
                <p className="text-[10px] text-brass font-semibold uppercase tracking-wider truncate">
                  {roleLabel}
                </p>
              </div>
            )}

            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
                title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
                className="hidden lg:flex w-7 h-7 rounded-lg bg-[#16211C] border border-white/10 hover:border-brass/50 items-center justify-center text-warmGray hover:text-ivory transition-colors mx-auto lg:mx-0"
              >
                {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 text-warmGray hover:text-ivory"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Property Switcher for Portfolio Roles */}
          {isPortfolioRole && (!collapsed || mobileOpen) && (
            <div className="px-1">
              <label className="block text-[10px] uppercase tracking-wider text-warmGray/70 font-semibold mb-1">
                Switch Properti (11 Hotel)
              </label>
              <select
                value={hotelMatch ? activeHotelId : 'all'}
                onChange={(e) => {
                  setMobileOpen(false);
                  const val = e.target.value;
                  router.push(val === 'all' ? '/hipro' : `/hipro/hotel/${val}/transformasi`);
                }}
                aria-label="Switch properti HIPRO"
                className="w-full px-2.5 py-2 rounded-xl bg-[#16211C] border border-[#2A3B33] hover:border-brass/40 text-xs text-ivory focus:outline-none focus:border-brass transition-colors"
              >
                {HOTEL_QUICK_LIST.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {groups.map((grp) => {
            const isOpen = openGroups[grp.label] ?? true;
            return (
              <div key={grp.label} className="space-y-1">
                {(!collapsed || mobileOpen) ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(grp.label)}
                    className="w-full flex items-center justify-between px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-warmGray/70 hover:text-brass transition-colors"
                  >
                    <span>{grp.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-0' : '-rotate-90'
                      }`}
                    />
                  </button>
                ) : (
                  <div className="h-[1px] bg-[#24332C] mx-2 my-2" />
                )}

                {(isOpen || (collapsed && !mobileOpen)) && (
                  <div className="space-y-0.5">
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          title={item.title}
                          className={`flex items-center rounded-xl text-xs font-medium transition-all ${
                            collapsed && !mobileOpen ? 'justify-center p-2.5' : 'gap-2.5 px-3 py-2'
                          } ${
                            active
                              ? 'bg-brass text-ink font-bold shadow-sm'
                              : 'text-warmGray hover:text-ivory hover:bg-[#16211C]'
                          }`}
                        >
                          <Icon className="w-4 h-4 flex-shrink-0" />
                          {(!collapsed || mobileOpen) && (
                            <span className="truncate">{item.title}</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-3 border-t border-[#24332C] space-y-2.5 bg-[#0C120F]">
          {(!collapsed || mobileOpen) && (
            <div className="text-xs px-1">
              <p className="font-semibold text-ivory truncate">{staffName}</p>
              <p className="text-[11px] text-warmGray/70 truncate">{staffEmail}</p>
              {(role === 'hotel_gm' || role === 'hotel_team') && (
                <p className="text-[10px] text-brass mt-0.5">
                  Properti: {assignedHotelId ? assignedHotelId.toUpperCase() : 'Belum ditugaskan'}
                </p>
              )}
            </div>
          )}
          <div className={`flex items-center gap-2 ${collapsed && !mobileOpen ? 'flex-col' : ''}`}>
            <Link
              href="/"
              target="_blank"
              title="Buka Portal A (GHdD Experience)"
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#16211C] border border-[#2A3B33] text-warmGray hover:text-ivory text-xs transition-colors ${
                collapsed && !mobileOpen ? 'w-full px-2' : 'flex-1'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
              {(!collapsed || mobileOpen) && <span>Portal A</span>}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar"
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20 text-xs font-semibold transition-colors ${
                collapsed && !mobileOpen ? 'w-full px-2' : 'flex-1'
              }`}
            >
              <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
              {(!collapsed || mobileOpen) && <span>Keluar</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
