import React from "react";
import type { ActivitySummary } from "../types/visit";

interface SummaryCardsProps {
  summary: ActivitySummary;
  loading: boolean;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  loading,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-xs">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Total Rencana (Terfilter)
        </p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900">
          {loading ? "..." : summary.total}
        </p>
      </div>

      <div className="rounded-xl bg-white border border-emerald-200 p-4 shadow-xs">
        <p className="text-xs font-medium uppercase tracking-wider text-emerald-700">
          Sudah Dikunjungi (VISITED)
        </p>
        <p className="mt-1.5 text-2xl font-bold text-emerald-700">
          {loading ? "..." : summary.visited}
        </p>
      </div>

      <div className="rounded-xl bg-white border border-amber-200 p-4 shadow-xs">
        <p className="text-xs font-medium uppercase tracking-wider text-amber-700">
          Belum Dikunjungi (NOT_VISITED)
        </p>
        <p className="mt-1.5 text-2xl font-bold text-amber-700">
          {loading ? "..." : summary.notVisited}
        </p>
      </div>
    </div>
  );
};
