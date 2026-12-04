'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail, ArrowRight } from 'lucide-react';

export default function HiproLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('management@hipro.id');
  const [password, setPassword] = useState('AdminDjokja2027!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login gagal.');
        return;
      }

      const role = data.admin?.role;
      const assignedHotel = data.admin?.assigned_hotel_id;

      if (role === 'super_admin') {
        router.push('/hipro');
      } else if (role === 'hipro_management') {
        router.push('/hipro');
      } else if (role === 'hotel_gm' || role === 'hotel_team') {
        if (assignedHotel) {
          router.push(`/hipro/hotel/${assignedHotel}/transformasi`);
        } else {
          router.push('/hipro');
        }
      } else {
        router.push('/hipro');
      }
      router.refresh();
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#12100E] text-ivory flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#1C1815] border border-brass/30 rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brass/15 border border-brass/30 flex items-center justify-center mx-auto text-brass">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-brass font-semibold">
            Portal B · Internal Only
          </p>
          <h1 className="font-serif text-3xl font-bold text-ivory">HIPRO Transformation Hub</h1>
          <p className="text-xs text-warmGray">
            Masuk menggunakan akun internal sesuai role: Super Admin, HIPRO Management, Hotel GM, atau Hotel Department Team.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-warmGray mb-1.5">Email Staf</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-warmGray/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-warmGray mb-1.5">Kata Sandi</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-warmGray/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#12100E] border border-[#3D332A] text-sm text-ivory"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brass hover:bg-brass-light text-ink font-bold text-sm flex items-center justify-center gap-2 min-h-[44px]"
          >
            <span>{loading ? 'Memverifikasi...' : 'Masuk ke HIPRO Hub'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Account Fillers */}
        <div className="pt-4 border-t border-[#2E251E] space-y-2 text-[11px] text-warmGray">
          <p className="font-semibold text-ivory">Akun Demo per Role (Pass: AdminDjokja2027!):</p>
          <div className="grid grid-cols-1 gap-1.5">
            {[
              { label: 'HIPRO Super Admin / Blueprint Creator', email: 'superadmin@hipro.id' },
              { label: 'HIPRO Management (All 11 Hotels)', email: 'management@hipro.id' },
              { label: 'Hotel GM · Grand Hotel de Djokja (Pilot)', email: 'gm.ghdd@hipro.id' },
              { label: 'Hotel Dept Team · Grand Hotel de Djokja', email: 'team.ghdd@hipro.id' },
              { label: 'Hotel GM · Merusaka Nusa Dua', email: 'gm.merusaka@hipro.id' },
            ].map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('AdminDjokja2027!');
                }}
                className="text-left px-3 py-1.5 rounded-lg bg-[#12100E] hover:bg-[#26201B] border border-[#2E251E] flex justify-between items-center"
              >
                <span>{acc.label}</span>
                <span className="font-mono text-brass">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
