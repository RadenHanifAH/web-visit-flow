import React from "react";
import type { ActivityFilters, Segment, VisitStatus } from "../types/visit";

interface FilterBarProps {
  filters: ActivityFilters;
  onChange: (next: ActivityFilters) => void;
  onReset: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChange,
  onReset,
}) => {
  const updateField = <K extends keyof ActivityFilters>(
    key: K,
    value: ActivityFilters[K],
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="rounded-xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-800">
          Pencarian & Filter Kunjungan
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-cyan-700 hover:text-cyan-900 underline cursor-pointer"
        >
          Reset Semua Filter
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Cari Nama Entitas / Sales
          </label>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateField("search", e.target.value)}
            placeholder="Contoh: Melati, Sinar Jaya, Andi..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-cyan-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Segmen
          </label>
          <select
            value={filters.segment}
            onChange={(e) =>
              updateField("segment", e.target.value as "" | Segment)
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-cyan-600 focus:outline-none"
          >
            <option value="">Semua Segmen</option>
            <option value="B2G">B2G</option>
            <option value="B2B">B2B</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Status Kunjungan
          </label>
          <select
            value={filters.status}
            onChange={(e) =>
              updateField("status", e.target.value as "" | VisitStatus)
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-cyan-600 focus:outline-none"
          >
            <option value="">Semua Status</option>
            <option value="NOT_VISITED">NOT_VISITED</option>
            <option value="VISITED">VISITED</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={filters.from}
              onChange={(e) => updateField("from", e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs focus:border-cyan-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={filters.to}
              onChange={(e) => updateField("to", e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs focus:border-cyan-600 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
