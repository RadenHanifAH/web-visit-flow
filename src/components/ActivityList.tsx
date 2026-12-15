import React from "react";
import type { ActivityItem, VisitStatus } from "../types/visit";

interface ActivityListProps {
  items: ActivityItem[];
  loading: boolean;
  error: string | null;
  updatingId: string | null;
  onStatusChange: (id: string, status: VisitStatus) => void;
  onResetFilters: () => void;
}

export const ActivityList: React.FC<ActivityListProps> = ({
  items,
  loading,
  error,
  updatingId,
  onStatusChange,
  onResetFilters,
}) => {
  if (loading) {
    return (
      <div className="rounded-xl bg-white border border-slate-200 p-8 text-center">
        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-cyan-700 border-t-transparent" />
        <p className="mt-2 text-sm text-slate-600">
          Memuat daftar rencana kunjungan...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-rose-50 border border-rose-200 p-6 text-center">
        <p className="text-sm font-semibold text-rose-800">
          Gagal memuat data kunjungan
        </p>
        <p className="mt-1 text-xs text-rose-700">{error}</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl bg-white border border-dashed border-slate-300 p-10 text-center">
        <p className="text-base font-semibold text-slate-800">
          Tidak ada rencana kunjungan yang sesuai
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Coba ubah kata kunci pencarian, rentang tanggal, atau reset filter
          aktif.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
        >
          Tampilkan Semua Kunjungan
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3.5">Entitas</th>
              <th className="px-4 py-3.5">Segmen</th>
              <th className="px-4 py-3.5">Wilayah</th>
              <th className="px-4 py-3.5">Sales</th>
              <th className="px-4 py-3.5">Tanggal Kunjungan</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Catat Hasil</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const isVisited = item.status === "VISITED";
              const isUpdating = updatingId === item.id;

              return (
                <tr key={item.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-slate-900">
                      {item.entityName}
                    </div>
                    <div className="text-xs text-slate-500">
                      Jenis:{" "}
                      <span className="font-medium text-slate-700">
                        {item.entityType}
                      </span>
                      {item.notes ? ` • ${item.notes}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${
                        item.segment === "B2G"
                          ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                          : "bg-sky-50 text-sky-700 border border-sky-200"
                      }`}
                    >
                      {item.segment}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{item.region}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">
                    {item.salesName}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                    {item.visitDate}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isVisited
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() =>
                        onStatusChange(
                          item.id,
                          isVisited ? "NOT_VISITED" : "VISITED",
                        )
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
                        isVisited
                          ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {isUpdating
                        ? "Menyimpan..."
                        : isVisited
                          ? "Tandai NOT_VISITED"
                          : "Tandai VISITED"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
