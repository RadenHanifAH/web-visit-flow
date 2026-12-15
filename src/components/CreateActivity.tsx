import React, { useEffect, useState } from 'react';
import { createActivity, fetchEntities } from '../services/api';
import type { EntityItem, Segment } from '../types/visit';

interface CreateActivityModalProps {
  isOpen: boolean;
  defaultSalesName: string;
  onClose: () => void;
  onCreated: () => void;
}

export const CreateActivityModal: React.FC<CreateActivityModalProps> = ({
  isOpen,
  defaultSalesName,
  onClose,
  onCreated,
}) => {
  const [segment, setSegment] = useState<Segment>('B2G');
  const [entityId, setEntityId] = useState('');
  const [visitDate, setVisitDate] = useState('2026-03-29');
  const [salesName, setSalesName] = useState(defaultSalesName);
  const [notes, setNotes] = useState('');

  const [entities, setEntities] = useState<EntityItem[]>([]);
  const [entitySource, setEntitySource] = useState<'MASTER_DATA' | 'ACTIVITY_HISTORY'>('MASTER_DATA');
  const [loadingEntities, setLoadingEntities] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setSalesName(defaultSalesName);
  }, [defaultSalesName]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoadingEntities(true);
    setErrorMsg(null);

    fetchEntities(segment)
      .then((res) => {
        if (!active) return;
        setEntities(res.data);
        setEntitySource(res.source);
        if (res.data.length > 0) {
          setEntityId((prev) => (res.data.some((e) => e.id === prev) ? prev : res.data[0].id));
        } else {
          setEntityId('');
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat daftar entitas.');
      })
      .finally(() => {
        if (active) setLoadingEntities(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, segment]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!entityId) {
      setErrorMsg('Silakan pilih entitas tujuan kunjungan.');
      return;
    }
    if (!segment) {
      setErrorMsg('Segmen kunjungan (B2G/B2B) wajib dipilih.');
      return;
    }
    if (!visitDate) {
      setErrorMsg('Tanggal kunjungan wajib diisi.');
      return;
    }
    if (!salesName.trim()) {
      setErrorMsg('Nama sales wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await createActivity({
        entityId,
        segment,
        visitDate,
        salesName: salesName.trim(),
        notes: notes.trim() || undefined,
      });
      setNotes('');
      onCreated();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan rencana kunjungan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Tambah Rencana Kunjungan</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sumber entitas: {entitySource === 'MASTER_DATA' ? 'Master Data' : 'Riwayat Kunjungan'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Segmen <span className="text-rose-600">*</span>
              </label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value as Segment)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-cyan-600 focus:outline-none"
              >
                <option value="B2G">B2G</option>
                <option value="B2B">B2B</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Kunjungan <span className="text-rose-600">*</span>
              </label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-cyan-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Entitas Tujuan <span className="text-rose-600">*</span>
            </label>
            {loadingEntities ? (
              <p className="text-xs text-slate-500 py-2">Memuat daftar entitas...</p>
            ) : (
              <select
                value={entityId}
                onChange={(e) => setEntityId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-cyan-600 focus:outline-none"
              >
                <option value="">-- Pilih Entitas --</option>
                {entities.map((ent) => (
                  <option key={ent.id} value={ent.id}>
                    {ent.name} ({ent.type} — {ent.region})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Sales <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={salesName}
              onChange={(e) => setSalesName(e.target.value)}
              placeholder="Contoh: Andi Pratama"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-cyan-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan Tambahan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Presentasi paket layanan"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-cyan-600 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-cyan-700 hover:bg-cyan-800 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Rencana'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};