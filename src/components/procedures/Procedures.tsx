import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Calendar, ExternalLink, FileCheck2 } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { ProgressBar } from '../ui/ProgressBar';
import type { AppState, DocumentProcedure, ProcedureStatus } from '../../types';
import { uid } from '../../utils/id';
import { formatDate, formatMoney, daysUntil } from '../../utils/format';

interface ProceduresProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

const STATUS_OPTIONS: ProcedureStatus[] = ['Por investigar', 'Turno sacado', 'En proceso', 'Listo'];

function statusTone(status: ProcedureStatus) {
  switch (status) {
    case 'Listo':
      return 'emerald';
    case 'En proceso':
      return 'indigo';
    case 'Turno sacado':
      return 'amber';
    default:
      return 'slate';
  }
}

const emptyProcedure: Omit<DocumentProcedure, 'id'> = {
  title: '',
  status: 'Por investigar',
  dueDate: '',
  estimatedCost: 0,
  linksOrRequirements: '',
};

export function Procedures({ state, setState }: ProceduresProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DocumentProcedure | null>(null);
  const [form, setForm] = useState<Omit<DocumentProcedure, 'id'>>(emptyProcedure);
  const [filter, setFilter] = useState<'all' | ProcedureStatus>('all');

  const done = state.procedures.filter((p) => p.status === 'Listo').length;
  const total = state.procedures.length;
  const pct = total ? (done / total) * 100 : 0;

  const filtered = useMemo(() => {
    const list = filter === 'all' ? state.procedures : state.procedures.filter((p) => p.status === filter);
    return [...list].sort((a, b) => {
      if (a.status === 'Listo' && b.status !== 'Listo') return 1;
      if (a.status !== 'Listo' && b.status === 'Listo') return -1;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });
  }, [state.procedures, filter]);

  const openNew = () => {
    setEditing(null);
    setForm(emptyProcedure);
    setModalOpen(true);
  };

  const openEdit = (p: DocumentProcedure) => {
    setEditing(p);
    setForm({ ...p });
    setModalOpen(true);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return;
    setState((prev) => {
      if (editing) {
        return {
          ...prev,
          procedures: prev.procedures.map((p) => (p.id === editing.id ? { ...p, ...form, title } : p)),
        };
      }
      return { ...prev, procedures: [{ id: uid('proc'), ...form, title }, ...prev.procedures] };
    });
    setModalOpen(false);
  };

  const remove = (id: string) => {
    const p = state.procedures.find((x) => x.id === id);
    if (!p || !window.confirm(`¿Eliminar "${p.title}"?`)) return;
    setState((prev) => ({ ...prev, procedures: prev.procedures.filter((x) => x.id !== id) }));
  };

  const changeStatus = (id: string, status: ProcedureStatus) => {
    setState((prev) => ({
      ...prev,
      procedures: prev.procedures.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Documentación y fechas clave</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
            Trámites y Fechas
          </h2>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
        >
          <Plus size={16} /> Agregar trámite
        </button>
      </div>

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-200">Estado general</p>
            <p className="mt-1 text-sm text-slate-400">
              {done} de {total} trámites listos
            </p>
          </div>
          <div className="w-full sm:max-w-xs">
            <ProgressBar value={pct} colorClass="bg-indigo-500" />
            <p className="mt-1.5 text-xs text-slate-500 text-right">{Math.round(pct)}%</p>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        <FilterPill active={filter === 'all'} onClick={() => setFilter('all')} label="Todos" />
        {STATUS_OPTIONS.map((s) => (
          <FilterPill key={s} active={filter === s} onClick={() => setFilter(s)} label={s} />
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <Card>
            <div className="py-8 text-center">
              <FileCheck2 size={28} className="mx-auto text-slate-700" />
              <p className="mt-3 text-sm text-slate-400">
                {state.procedures.length === 0
                  ? 'No hay trámites cargados.'
                  : 'No hay trámites con este filtro.'}
              </p>
            </div>
          </Card>
        )}
        {filtered.map((p) => {
          const days = daysUntil(p.dueDate);
          const dueSoon = days !== null && days >= 0 && days <= 14 && p.status !== 'Listo';
          const overdue = days !== null && days < 0 && p.status !== 'Listo';
          return (
            <Card key={p.id} className="p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-slate-100">{p.title}</h4>
                    <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                    {dueSoon && <Badge tone="amber">Próximo</Badge>}
                    {overdue && <Badge tone="rose">Vencido</Badge>}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} className="text-slate-500" />
                      {p.dueDate ? (
                        <>
                          {formatDate(p.dueDate)}
                          {days !== null && p.status !== 'Listo' && (
                            <span className={overdue ? 'text-rose-400' : dueSoon ? 'text-amber-400' : 'text-slate-500'}>
                              {days === 0 ? '(hoy)' : days > 0 ? `(en ${days} días)` : `(hace ${Math.abs(days)} días)`}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-500">Sin fecha</span>
                      )}
                    </span>
                    <span>
                      Costo:{' '}
                      <span className="text-slate-300">
                        {formatMoney(p.estimatedCost, state.finances.currency)}
                      </span>
                    </span>
                  </div>

                  {p.linksOrRequirements && (
                    <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/40 px-3 py-2">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Requisitos / links
                      </p>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-300">
                        {linkify(p.linksOrRequirements)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 self-start">
                  <select
                    value={p.status}
                    onChange={(e) => changeStatus(p.id, e.target.value as ProcedureStatus)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => openEdit(p)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                    aria-label="Editar"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => remove(p.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                    aria-label="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Editar trámite' : 'Nuevo trámite'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Título</label>
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              placeholder="Ej: Renovar pasaporte"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Estado</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProcedureStatus })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Fecha límite / turno</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Costo estimado</label>
            <input
              type="number"
              min={0}
              value={form.estimatedCost}
              onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Requisitos / links importantes</label>
            <textarea
              value={form.linksOrRequirements}
              onChange={(e) => setForm({ ...form, linksOrRequirements: e.target.value })}
              rows={4}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              placeholder="Links, documentos necesarios, notas..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">
              Cancelar
            </button>
            <button type="submit" className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-400">
              {editing ? 'Guardar cambios' : 'Agregar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function FilterPill({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300'
          : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
      }`}
    >
      {label}
    </button>
  );
}

function linkify(text: string) {
  // Simple: if it's a URL, render as link; otherwise plain text.
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, i) => {
    if (/^https?:\/\/[^\s]+$/.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-indigo-400 underline decoration-indigo-400/30 underline-offset-2 hover:text-indigo-300"
        >
          {part}
          <ExternalLink size={12} />
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
