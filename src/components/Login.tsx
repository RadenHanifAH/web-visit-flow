import React, { useState } from 'react';
import { loginRequest, saveSession } from '../services/api';
import type { AuthUser } from '../types/visit';

interface LoginProps {
  onSuccess: (user: AuthUser) => void;
}

export const LoginModal: React.FC<LoginProps> = ({ onSuccess }) => {
  const [username, setUsername] = useState('sales.andi');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError('Username dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const result = await loginRequest(username.trim(), password);
      saveSession(result.token, result.user);
      onSuccess(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk ke sistem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-950 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100">
        <div className="mb-6">
          <span className="inline-block rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700 border border-cyan-200">
            Visit Flow • Autentikasi Wajib
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">Masuk ke Visit Flow</h1>
          <p className="mt-1 text-sm text-slate-600">
            Silakan login untuk mengelola rencana dan hasil kunjungan lapangan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Contoh: sales.andi"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-cyan-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-cyan-600 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-cyan-700 hover:bg-cyan-800 disabled:opacity-60 text-white font-semibold py-2.5 text-sm transition cursor-pointer"
          >
            {loading ? 'Memverifikasi...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 space-y-1">
          <p className="font-semibold text-slate-800">Akun Demo Tersedia:</p>
          <p>
            Sales 1: <code className="text-slate-900 font-medium">sales.andi</code> /{' '}
            <code className="text-slate-900 font-medium">Password123!</code>
          </p>
          <p>
            Sales 2: <code className="text-slate-900 font-medium">sales.sari</code> /{' '}
            <code className="text-slate-900 font-medium">Password123!</code>
          </p>
        </div>
      </div>
    </div>
  );
};