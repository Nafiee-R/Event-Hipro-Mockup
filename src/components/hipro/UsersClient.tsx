'use client';

import React, { useState } from 'react';
import { Hotel } from '../../lib/types';

export default function UsersClient({
  users: initialUsers,
  hotels,
  auditLogs,
}: {
  users: any[];
  hotels: Hotel[];
  auditLogs: any[];
}) {
  const [users, setUsers] = useState(initialUsers);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('AdminDjokja2027!');
  const [role, setRole] = useState('hotel_gm');
  const [assignedHotelId, setAssignedHotelId] = useState('ghdd');
  const [permissions, setPermissions] = useState('hotel.write,hotel.submit');
  const [msg, setMsg] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/hipro/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create',
        email,
        name,
        password,
        role,
        assignedHotelId: role === 'hotel_gm' || role === 'hotel_team' ? assignedHotelId : null,
        permissions,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      window.location.reload();
    } else {
      setMsg(data.error || 'Gagal membuat akun.');
    }
  };

  const handleToggleActive = async (u: any) => {
    const res = await fetch('/api/hipro/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update',
        id: u.id,
        role: u.role,
        assignedHotelId: u.assigned_hotel_id,
        permissions: u.permissions,
        active: u.active ? 0 : 1,
      }),
    });
    if (res.ok) window.location.reload();
  };

  return (
    <div className="space-y-8">
      {msg && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
          {msg}
        </div>
      )}

      {/* Create Staff Form */}
      <form onSubmit={handleCreate} className="p-5 rounded-2xl bg-[#1C1815] border border-[#342C24] space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ivory">Tambah Akun Staf &amp; Penugasan Hotel</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Staf"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (@hipro.id)"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Kata Sandi"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          >
            <option value="hotel_gm">Hotel General Manager / Property Admin</option>
            <option value="hotel_team">Hotel Department Team</option>
            <option value="hipro_management">HIPRO Management</option>
            <option value="super_admin">HIPRO Super Admin / Blueprint Creator</option>
          </select>
          <select
            value={assignedHotelId}
            onChange={(e) => setAssignedHotelId(e.target.value)}
            disabled={role !== 'hotel_gm' && role !== 'hotel_team'}
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory disabled:opacity-40"
          >
            <option value="">-- Tanpa Penugasan --</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
          <input
            type="text"
            value={permissions}
            onChange={(e) => setPermissions(e.target.value)}
            placeholder="Izin (cth: experience.manage)"
            className="px-3 py-2 rounded-xl bg-[#12100E] border border-[#3D332A] text-xs text-ivory"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-brass text-ink font-bold text-xs">
            Buat Akun Staf
          </button>
        </div>
      </form>

      {/* Staff List */}
      <div className="rounded-2xl bg-[#1C1815] border border-[#342C24] overflow-hidden">
        <div className="p-5 border-b border-[#2E251E]">
          <h2 className="font-serif text-xl font-semibold text-ivory">Daftar Pengguna Internal</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14100E] text-warmGray uppercase border-b border-[#2E251E]">
              <tr>
                <th className="p-3.5">Nama &amp; Email</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Penugasan Hotel</th>
                <th className="p-3.5">Izin</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2E251E]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-3.5">
                    <p className="font-semibold text-ivory">{u.name}</p>
                    <p className="text-warmGray/70">{u.email}</p>
                  </td>
                  <td className="p-3.5 font-mono text-brass">{u.role}</td>
                  <td className="p-3.5 text-ivory">{u.assigned_hotel_name || ((u.role === 'hotel_gm' || u.role === 'hotel_team') ? 'Belum ditugaskan' : 'Semua Properti')}</td>
                  <td className="p-3.5 text-warmGray">{u.permissions || '-'}</td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                      {u.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(u)}
                      className="text-xs text-brass hover:underline font-semibold"
                    >
                      {u.active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-2xl bg-[#1C1815] border border-[#342C24] overflow-hidden">
        <div className="p-5 border-b border-[#2E251E]">
          <h2 className="font-serif text-xl font-semibold text-ivory">Audit Log Keputusan &amp; Perubahan</h2>
        </div>
        <div className="divide-y divide-[#2E251E] text-xs">
          {auditLogs.length === 0 ? (
            <p className="p-5 text-warmGray">Belum ada catatan audit.</p>
          ) : (
            auditLogs.map((a) => (
              <div key={a.id} className="p-3.5 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-brass font-semibold">{a.action}</span> ·{' '}
                  <span className="text-ivory">{a.actor_email}</span> ({a.actor_role})
                  {a.details && <span className="text-warmGray"> — {a.details}</span>}
                </div>
                <span className="text-warmGray/60 font-mono">{a.created_at}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
