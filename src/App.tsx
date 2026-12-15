import React, { useCallback, useEffect, useState } from 'react';
import { ActivityList } from './components/ActivityList';
import { CreateActivityModal } from './components/CreateActivity';
import { FilterBar } from './components/FilterBar';
import { LoginModal } from './components/Login';
import { SummaryCards } from './components/SummaryCards';
import {
  fetchActivities,
  getStoredToken,
  getStoredUser,
  logoutRequest,
  updateActivityStatus,
} from './services/api';
import type {
  ActivityFilters,
  ActivityItem,
  ActivitySummary,
  AuthUser,
  VisitStatus,
} from './types/visit';

const INITIAL_FILTERS: ActivityFilters = {
  search: '',
  segment: '',
  status: '',
  from: '',
  to: '',
};

const INITIAL_SUMMARY: ActivitySummary = {
  total: 0,
  visited: 0,
  notVisited: 0,
};

export const App: React.FC = () => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const token = getStoredToken();
    const savedUser = getStoredUser();
    return token && savedUser ? savedUser : null;
  });

  const [filters, setFilters] = useState<ActivityFilters>(INITIAL_FILTERS);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [summary, setSummary] = useState<ActivitySummary>(INITIAL_SUMMARY);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);

  const loadActivities = useCallback(async (activeFilters: ActivityFilters) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchActivities(activeFilters);
      setActivities(res.data);
      setSummary(res.summary);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memuat data kunjungan.';
      setError(message);
      if (!getStoredToken()) {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    loadActivities(filters);
  }, [user, filters, loadActivities]);

  const handleStatusChange = async (id: string, status: VisitStatus) => {
    setUpdatingId(id);
    setError(null);
    try {
      await updateActivityStatus(id, status);
      await loadActivities(filters);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status kunjungan.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = async () => {
    await logoutRequest();
    setUser(null);
    setActivities([]);
    setSummary(INITIAL_SUMMARY);
  };

  if (!user) {
    return <LoginModal onSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-600" />
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Visit Flow
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Manajemen & Pemantauan Kunjungan Lapangan • Login sebagai{' '}
              <span className="font-semibold text-slate-700">{user.name}</span> ({user.username})
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-xs sm:text-sm font-semibold px-4 py-2 transition cursor-pointer"
            >
              + Tambah Rencana
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium px-3.5 py-2 transition cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 space-y-5">
        <SummaryCards summary={summary} loading={loading} />

        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />

        <ActivityList
          items={activities}
          loading={loading}
          error={error}
          updatingId={updatingId}
          onStatusChange={handleStatusChange}
          onResetFilters={() => setFilters(INITIAL_FILTERS)}
        />
      </main>

      <CreateActivityModal
        isOpen={isCreateOpen}
        defaultSalesName={user.name}
        onClose={() => setIsCreateOpen(false)}
        onCreated={() => loadActivities(filters)}
      />
    </div>
  );
};

export default App;