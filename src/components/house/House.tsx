import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Calendar, Wrench, Wallet } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { ProgressBar } from '../ui/ProgressBar';
import type { AppState, HouseTask, HouseTaskStatus } from '../../types';
import { uid } from '../../utils/id';
import { formatDate, formatMoney } from '../../utils/format';

interface HouseProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

const STATUS_OPTIONS: HouseTaskStatus[] = ['Pendiente', 'En progreso', 'Terminado'];

function statusTone(status: HouseTaskStatus) {
  switch (status) {
    case 'Terminado':
      return 'emerald';
    case 'En progreso':
      return 'amber';
    default:
      return 'slate';
  }
}

const emptyTask: Omit<HouseTask, 'id'> = {
  name: '',
  status: 'Pendiente',
  estimatedBudget: 0,
  actualCost: 0,
  notes: '',
};

export function House({ state, setState }: HouseProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HouseTask | null>(null);
  const [form, setForm] = useState<Omit<HouseTask, 'id'>>(emptyTask);
  const [targetDate, setTargetDate] = useState(state.houseTargetDate);
  const [monthlySalary, setMonthlySalary] = useState<number>(state.houseMonthlySalary || 0);

  const totals = useMemo(() => {
    const estimated = state.houseTasks.reduce((s, t) => s + (t.estimatedBudget || 0), 0);
    const actual = state.houseTasks.reduce((s, t) => s + (t.actualCost || 0), 0);
    const done = state.houseTasks.filter((t) => t.status === 'Terminado').length;
    return { estimated, actual, done, total: state.houseTasks.length };
  }, [state.houseTasks]);

  const openNew = () => {
    setEditing(null);
    setForm(emptyTask);
    setModalOpen(true);
  };

  const openEdit = (task: HouseTask) => {
    setEditing(task);
    setForm({
      name: task.name,
      status: task.status,
      estimatedBudget: task.estimatedBudget,
      actualCost: task.actualCost,
      notes: task.notes,
    });
    setModalOpen(true);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    setState((prev) => {
      if (editing) {
        return {
          ...prev,
          houseTasks: prev.houseTasks.map((t) =>
            t.id === editing.id ? { ...t, ...form, name } : t,
          ),
        };
      }
      const newTask: HouseTask = { id: uid('house'), ...form, name };
      return { ...prev, houseTasks: [newTask, ...prev.houseTasks] };
    });
    setModalOpen(false);
  };

  const remove = (id: string) => {
    const task = state.houseTasks.find((t) => t.id === id);
    if (!task) return;
    if (!window.confirm(`¿Eliminar "${task.name}"?`)) return;
    setState((prev) => ({ ...prev, houseTasks: prev.houseTasks.filter((t) => t.id !== id) }));
  };

  const changeStatus = (id: string, status: HouseTaskStatus) => {
    setState((prev) => ({
      ...prev,
      houseTasks: prev.houseTasks.map((t) => (t.id === id ? { ...t, status } : t)),
    }));
  };

  const saveTargetDate = () => {
    setState((prev) => ({ ...prev, houseTargetDate: targetDate }));
  };

  const saveMonthlySalary = () => {
    setState((prev) => ({ ...prev, houseMonthlySalary: Number(monthlySalary) || 0 }));
  };

  const pct = totals.total ? (totals.done / totals.total) * 100 : 0;
  const balance = totals.estimated - totals.actual;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Proyecto casa y alquiler</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
            La Base
          </h2>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
        >
          <Plus size={16} /> Agregar arreglo
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Resumen del proyecto"
            subtitle="Presupuesto, gasto real y avance para dejar la casa lista."
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <p className="text-xs text-slate-500">Presupuestado</p>
              <p className="mt-1 text-xl font-semibold text-slate-100">
                {formatMoney(totals.estimated, state.finances.currency)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <p className="text-xs text-slate-500">Gasto real</p>
              <p className="mt-1 text-xl font-semibold text-slate-100">
                {formatMoney(totals.actual, state.finances.currency)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <p className="text-xs text-slate-500">Balance</p>
              <p className={`mt-1 text-xl font-semibold ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {balance >= 0 ? '+' : ''}
                {formatMoney(balance, state.finances.currency)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                {balance >= 0 ? 'Dentro del presupuesto' : 'Por encima del presupuesto'}
              </p>
            </div>
          </div>
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-400">Avance general</span>
              <span className="text-slate-200">
                {totals.done}/{totals.total} · {Math.round(pct)}%
              </span>
            </div>
            <ProgressBar value={pct} colorClass="bg-emerald-500" />
          </div>
        </Card>

        <Card>
          <CardHeader title="Fecha objetivo" subtitle="¿Cuándo querés tenerla lista?" />
          <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <span className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
              <Calendar size={18} />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-200">{formatDate(state.houseTargetDate)}</p>
              <p className="text-xs text-slate-500">Entrega para alquiler</p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <label className="block text-xs font-medium text-slate-400">Actualizar fecha</label>
            <div className="flex gap-2">
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
              <button
                onClick={saveTargetDate}
                className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Guardar
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-800 pt-5">
            <div className="flex items-center gap-2 text-slate-200">
              <Wallet size={16} className="text-emerald-400" />
              <p className="text-sm font-medium">Sueldo mensual (referencia)</p>
            </div>
            <p className="mt-1 text-xs text-slate-500">Por ahora separado de Finanzas (luego podés unificarlos).</p>
            <div className="mt-3 flex gap-2">
              <input
                type="number"
                min={0}
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(Number(e.target.value))}
                className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                placeholder="Ej: 1200"
              />
              <button
                onClick={saveMonthlySalary}
                className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Guardar
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-400">Actual: {formatMoney(state.houseMonthlySalary || 0, state.finances.currency)}</p>
          </div>
        </Card>
      </div>

      {/* Tasks list */}
      <Card>
        <CardHeader
          title="Arreglos y tareas"
          subtitle="Todo lo que hace falta para que la casa esté lista."
        />
        <div className="space-y-3">
          {state.houseTasks.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-800 px-4 py-10 text-center">
              <Wrench size={28} className="mx-auto text-slate-700" />
              <p className="mt-3 text-sm text-slate-400">No hay tareas todavía.</p>
              <button onClick={openNew} className="mt-3 text-sm font-medium text-indigo-400 hover:text-indigo-300">
                Agregar la primera
              </button>
            </div>
          )}
          {state.houseTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-xl border border-slate-800 bg-slate-950/30 p-4 transition-colors hover:border-slate-700"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-medium text-slate-100">{task.name}</h4>
                    <Badge tone={statusTone(task.status)}>{task.status}</Badge>
                  </div>
                  {task.notes && <p className="mt-1.5 text-sm text-slate-400">{task.notes}</p>}
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>
                      Presupuesto:{' '}
                      <span className="text-slate-300">
                        {formatMoney(task.estimatedBudget, state.finances.currency)}
                      </span>
                    </span>
                    <span>
                      Real:{' '}
                      <span className="text-slate-300">
                        {formatMoney(task.actualCost, state.finances.currency)}
                      </span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start">
                  <select
                    value={task.status}
                    onChange={(e) => changeStatus(task.id, e.target.value as HouseTaskStatus)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => openEdit(task)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                    aria-label="Editar"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => remove(task.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                    aria-label="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? 'Editar arreglo' : 'Nuevo arreglo'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Nombre del arreglo</label>
            <input
              autoFocus
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              placeholder="Ej: Pintar living"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Estado</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as HouseTaskStatus })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Presupuesto est.</label>
              <input
                type="number"
                min={0}
                value={form.estimatedBudget}
                onChange={(e) => setForm({ ...form, estimatedBudget: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Gasto real</label>
              <input
                type="number"
                min={0}
                value={form.actualCost}
                onChange={(e) => setForm({ ...form, actualCost: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Notas</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              placeholder="Detalles, proveedores, próximos pasos..."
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
