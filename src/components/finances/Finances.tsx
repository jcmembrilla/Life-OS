import { useMemo, useState } from 'react';
import { PiggyBank, Target, Home, Plane, TrendingUp, Calculator, Plus, Trash2, Wallet, CheckCircle2, Sparkles, Pencil, BadgeDollarSign, Utensils, X } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import type { AppState, ExtraIncome, StableIncomeSource, CostOfLivingItem } from '../../types';
import { formatDate, formatMoney } from '../../utils/format';
import { uid } from '../../utils/id';

interface FinancesProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

type FinTab = 'resumen' | 'extras';

export function Finances({ state, setState }: FinancesProps) {
  const [tab, setTab] = useState<FinTab>('resumen');
  const [saved, setSaved] = useState(false);
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<ExtraIncome | null>(null);
  const [editingMindset, setEditingMindset] = useState(false);
  const [mindsetDraft, setMindsetDraft] = useState(state.finances.moneyMindset);

  const f = state.finances;
  const currency = f.currency || 'USD';
  const thisMonth = new Date().toISOString().slice(0, 7);

  const extrasThisMonth = useMemo(() => f.extraIncomes.filter((i) => i.date?.slice(0, 7) === thisMonth), [f.extraIncomes, thisMonth]);
  const extrasThisMonthTotal = extrasThisMonth.reduce((s, i) => s + (i.amount || 0), 0);
  const extrasAccumulatedTotal = f.extraIncomes.reduce((s, i) => s + (i.amount || 0), 0);
  const extrasAppliedTotal = f.extraIncomes.filter((i) => i.appliedToSavings).reduce((s, i) => s + (i.amount || 0), 0);
  const extrasPendingTotal = extrasAccumulatedTotal - extrasAppliedTotal;

  const stableTotal = f.stableIncomeSources.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const stableGoal = f.stableIncomeGoal || 0;
  const stablePct = stableGoal > 0 ? (stableTotal / stableGoal) * 100 : 0;
  const stableDiff = stableTotal - stableGoal;
  const costOfLivingTotal = f.costOfLivingItems.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const stableVsCost = stableTotal - costOfLivingTotal;

  const savingsPct = f.emergencyFundGoal > 0 ? (f.currentSavings / f.emergencyFundGoal) * 100 : 0;
  const savingsRemaining = Math.max(0, f.emergencyFundGoal - f.currentSavings);
  const runwayMonths = costOfLivingTotal > 0 ? f.currentSavings / costOfLivingTotal : (f.estimatedMonthlyCostAbroad > 0 ? f.currentSavings / f.estimatedMonthlyCostAbroad : 0);

  const patchFinance = (patch: Partial<AppState['finances']>) => {
    setState((prev) => ({ ...prev, finances: { ...prev.finances, ...patch } }));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };

  const saveMindset = () => {
    patchFinance({ moneyMindset: mindsetDraft.trim() });
    setEditingMindset(false);
  };

  const openNewIncome = () => { setEditingIncome(null); setIncomeModalOpen(true); };
  const openEditIncome = (inc: ExtraIncome) => { setEditingIncome(inc); setIncomeModalOpen(true); };

  const saveIncome = (data: Omit<ExtraIncome, 'id' | 'appliedToSavings'>) => {
    setState((prev) => {
      const fin = prev.finances;
      if (editingIncome) {
        const old = fin.extraIncomes.find((i) => i.id === editingIncome.id);
        let currentSavings = fin.currentSavings;
        if (old && old.appliedToSavings) {
          const delta = (Number(data.amount) || 0) - (Number(old.amount) || 0);
          currentSavings = currentSavings + delta;
        }
        return {
          ...prev,
          finances: {
            ...fin,
            currentSavings,
            extraIncomes: fin.extraIncomes.map((i) => i.id === editingIncome.id ? { ...i, ...data } : i),
          },
        };
      }
      return {
        ...prev,
        finances: {
          ...fin,
          extraIncomes: [{ id: uid('inc'), ...data, appliedToSavings: false }, ...fin.extraIncomes],
        },
      };
    });
    setIncomeModalOpen(false);
    setEditingIncome(null);
  };

  const removeExtraIncome = (id: string) => {
    const inc = f.extraIncomes.find((i) => i.id === id);
    if (!inc) return;
    const msg = inc.appliedToSavings
      ? `"${inc.source}" ya fue aplicado al ahorro. Si lo eliminás, el registro desaparece pero el ahorro actual NO se ajusta automáticamente. ¿Eliminar igual?`
      : `¿Eliminar ingreso "${inc.source}"?`;
    if (!window.confirm(msg)) return;
    setState((prev) => ({ ...prev, finances: { ...prev.finances, extraIncomes: prev.finances.extraIncomes.filter((i) => i.id !== id) } }));
  };

  const applyToSavings = (id: string) => {
    setState((prev) => {
      const inc = prev.finances.extraIncomes.find((i) => i.id === id);
      if (!inc || inc.appliedToSavings) return prev;
      return {
        ...prev,
        finances: {
          ...prev.finances,
          currentSavings: prev.finances.currentSavings + (Number(inc.amount) || 0),
          extraIncomes: prev.finances.extraIncomes.map((i) => i.id === id ? { ...i, appliedToSavings: true } : i),
        },
      };
    });
  };

  // Stable sources
  const updateStableSource = (id: string, patch: Partial<StableIncomeSource>) => {
    setState((prev) => ({
      ...prev,
      finances: { ...prev.finances, stableIncomeSources: prev.finances.stableIncomeSources.map((s) => s.id === id ? { ...s, ...patch } : s) },
    }));
  };
  const addStableSource = () => {
    setState((prev) => ({
      ...prev,
      finances: { ...prev.finances, stableIncomeSources: [...prev.finances.stableIncomeSources, { id: uid('si'), name: 'Nueva fuente', amount: 0 }] },
    }));
  };
  const removeStableSource = (id: string) => {
    setState((prev) => ({ ...prev, finances: { ...prev.finances, stableIncomeSources: prev.finances.stableIncomeSources.filter((s) => s.id !== id) } }));
  };

  // Cost of living
  const updateCostItem = (id: string, patch: Partial<CostOfLivingItem>) => {
    setState((prev) => ({
      ...prev,
      finances: { ...prev.finances, costOfLivingItems: prev.finances.costOfLivingItems.map((c) => c.id === id ? { ...c, ...patch } : c) },
    }));
  };
  const addCostItem = () => {
    setState((prev) => ({
      ...prev,
      finances: { ...prev.finances, costOfLivingItems: [...prev.finances.costOfLivingItems, { id: uid('cl'), name: 'Nuevo gasto', amount: 0 }] },
    }));
  };
  const removeCostItem = (id: string) => {
    setState((prev) => ({ ...prev, finances: { ...prev.finances, costOfLivingItems: prev.finances.costOfLivingItems.filter((c) => c.id !== id) } }));
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-400">Ahorro, ingresos estables y costo de vida</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">Finanzas y Runway</h2>
      </div>

      <div className="flex gap-2 border-b border-slate-800 pb-1">
        <TabBtn active={tab === 'resumen'} onClick={() => setTab('resumen')} label="Resumen" />
        <TabBtn active={tab === 'extras'} onClick={() => setTab('extras')} label={`Ingresos extra (${f.extraIncomes.length})`} />
      </div>

      {tab === 'resumen' && (
        <>
          {/* Stable income progress */}
          <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-950/25 via-slate-900/60 to-slate-900/60">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">Progreso de dinero estable</p>
                <p className="mt-3 text-3xl font-semibold text-slate-100">
                  {formatMoney(stableTotal, currency)}
                  <span className="ml-2 text-base font-normal text-slate-400">/ {formatMoney(stableGoal, currency)}</span>
                </p>
                <div className="mt-3">
                  {stableTotal === 0 && stableGoal > 0 && <Badge tone="slate">Todavía sin ingresos estables cargados</Badge>}
                  {stableTotal > 0 && stableDiff < 0 && <Badge tone="amber">Te faltan {formatMoney(Math.abs(stableDiff), currency)}</Badge>}
                  {stableTotal > 0 && stableDiff === 0 && <Badge tone="emerald">Objetivo logrado</Badge>}
                  {stableTotal > 0 && stableDiff > 0 && <Badge tone="emerald">Estás por encima por +{formatMoney(stableDiff, currency)}</Badge>}
                </div>
                <p className="mt-3 text-sm text-slate-400">
                  Lo que generás de forma estable cada mes (alquiler, trabajo, actividades constantes).
                </p>
              </div>
              <div className="w-full max-w-xs">
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">Objetivo de ingreso mensual estable</label>
                <input
                  type="number"
                  min={0}
                  value={f.stableIncomeGoal}
                  onChange={(e) => patchFinance({ stableIncomeGoal: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-5">
              <ProgressBar value={Math.min(stablePct, 100)} colorClass={stableDiff >= 0 && stableTotal > 0 ? 'bg-emerald-500' : 'bg-amber-500'} />
              <div className="mt-2 flex justify-between text-xs text-slate-500">
                <span>{Math.round(stablePct)}% del objetivo</span>
                <span>Objetivo: {formatMoney(stableGoal, currency)}</span>
              </div>
            </div>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            {/* Stable sources */}
            <Card>
              <CardHeader
                title="Fuentes de ingreso estable"
                subtitle="Lo que llena la barra: alquiler, trabajo, actividades mensuales constantes."
                action={<button onClick={addStableSource} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"><Plus size={14} />Agregar</button>}
              />
              <div className="space-y-2">
                {f.stableIncomeSources.map((s) => (
                  <div key={s.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/30 p-2.5">
                    <input
                      value={s.name}
                      onChange={(e) => updateStableSource(s.id, { name: e.target.value })}
                      className="min-w-0 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm text-slate-100 hover:border-slate-700 focus:border-indigo-500 focus:bg-slate-950 focus:outline-none"
                      placeholder="Nombre (ej: Dev, Alquiler...)"
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-500">{currency}</span>
                      <input
                        type="number"
                        min={0}
                        value={s.amount}
                        onChange={(e) => updateStableSource(s.id, { amount: Number(e.target.value) })}
                        className="w-28 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <button onClick={() => removeStableSource(s.id)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400" aria-label="Eliminar fuente"><X size={15} /></button>
                  </div>
                ))}
                {f.stableIncomeSources.length === 0 && <p className="text-sm text-slate-500 py-2">Agregá tus fuentes de ingreso estable.</p>}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-sm">
                <span className="text-slate-400">Total estable</span>
                <span className="font-semibold text-emerald-400">{formatMoney(stableTotal, currency)}</span>
              </div>
            </Card>

            {/* Cost of living */}
            <Card>
              <CardHeader
                title="Costo de vida (gastos mensuales)"
                subtitle="Desglosá en qué se va tu dinero: alquiler, alimentos, etc. Esto es gasto."
                action={<button onClick={addCostItem} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"><Plus size={14} />Agregar</button>}
              />
              <div className="space-y-2">
                {f.costOfLivingItems.map((c) => (
                  <div key={c.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/30 p-2.5">
                    <input
                      value={c.name}
                      onChange={(e) => updateCostItem(c.id, { name: e.target.value })}
                      className="min-w-0 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm text-slate-100 hover:border-slate-700 focus:border-indigo-500 focus:bg-slate-950 focus:outline-none"
                      placeholder="Gasto (ej: Alimentos)"
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-500">{currency}</span>
                      <input
                        type="number"
                        min={0}
                        value={c.amount}
                        onChange={(e) => updateCostItem(c.id, { amount: Number(e.target.value) })}
                        className="w-28 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <button onClick={() => removeCostItem(c.id)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400" aria-label="Eliminar gasto"><X size={15} /></button>
                  </div>
                ))}
                {f.costOfLivingItems.length === 0 && <p className="text-sm text-slate-500 py-2">Agregá tus gastos de vida.</p>}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-sm">
                <span className="text-slate-400">Total costo de vida</span>
                <span className="font-semibold text-rose-300">{formatMoney(costOfLivingTotal, currency)}</span>
              </div>
            </Card>
          </div>

          {/* Comparison */}
          <Card>
            <CardHeader title="Comparación: lo que generás vs lo que necesitás" subtitle="Ingreso estable mensual frente a tu costo de vida y tu objetivo." />
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                <p className="text-xs text-slate-500">Ingreso estable (generado)</p>
                <p className="mt-1 text-2xl font-semibold text-emerald-400">{formatMoney(stableTotal, currency)}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                <p className="text-xs text-slate-500">Costo de vida (gasto)</p>
                <p className="mt-1 text-2xl font-semibold text-rose-300">{formatMoney(costOfLivingTotal, currency)}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                <p className="text-xs text-slate-500">Diferencia</p>
                <p className={`mt-1 text-2xl font-semibold ${stableVsCost >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {stableVsCost >= 0 ? '+' : ''}{formatMoney(stableVsCost, currency)}
                </p>
                <p className="mt-1 text-xs text-slate-500">{stableVsCost >= 0 ? 'Te alcanza para cubrir tu costo de vida' : 'Te falta para cubrir tu costo de vida'}</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/30 p-4 text-sm text-slate-300">
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <span>Objetivo estable: <span className="font-medium text-slate-100">{formatMoney(stableGoal, currency)}</span></span>
                <span>Ingresos extra del mes: <span className="font-medium text-sky-300">{formatMoney(extrasThisMonthTotal, currency)}</span> <span className="text-slate-500">(puntuales, no cuentan como estables)</span></span>
              </div>
            </div>
          </Card>

          {/* Savings goal */}
          <Card>
            <CardHeader title="Meta de ahorro (fondo)" subtitle="Tu colchón para el cambio. Separado del ingreso estable mensual." />
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-2xl font-semibold text-slate-100">{formatMoney(f.currentSavings, currency)}</p>
                    <p className="mt-1 text-sm text-slate-400">de {formatMoney(f.emergencyFundGoal, currency)} · {Math.round(savingsPct)}%</p>
                  </div>
                  <div className="text-right text-sm">
                    {savingsRemaining > 0 ? <span className="text-slate-400">Faltan {formatMoney(savingsRemaining, currency)}</span> : <span className="text-emerald-400">Meta alcanzada</span>}
                  </div>
                </div>
                <div className="mt-4"><ProgressBar value={Math.min(savingsPct, 100)} colorClass="bg-sky-500" /></div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-400">Ahorro actual</span>
                    <input type="number" min={0} value={f.currentSavings} onChange={(e) => patchFinance({ currentSavings: Number(e.target.value) })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-slate-400">Meta de ahorro</span>
                    <input type="number" min={0} value={f.emergencyFundGoal} onChange={(e) => patchFinance({ emergencyFundGoal: Number(e.target.value) })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" />
                  </label>
                </div>
              </div>
              <div className="space-y-3">
                <InsightRow icon={<TrendingUp size={16} className="text-sky-400" />} label="Runway con ahorro actual" value={`${runwayMonths.toFixed(1)} meses`} detail="Meses cubiertos usando tu costo de vida actual." />
                <InsightRow icon={<Calculator size={16} className="text-indigo-400" />} label="Extras acumulados (registro)" value={formatMoney(extrasAccumulatedTotal, currency)} detail={`Aplicados: ${formatMoney(extrasAppliedTotal, currency)} · Pendientes: ${formatMoney(extrasPendingTotal, currency)}.`} />
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-400">Moneda</span>
                  <select value={f.currency} onChange={(e) => patchFinance({ currency: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none">
                    <option value="USD">USD — Dólar</option>
                    <option value="EUR">EUR — Euro</option>
                    <option value="ARS">ARS — Peso argentino</option>
                  </select>
                </label>
              </div>
            </div>
            {saved && <p className="mt-3 text-sm text-emerald-400">Guardado ✓</p>}
          </Card>

          {/* Mindset */}
          <Card className="border-indigo-500/20 bg-gradient-to-br from-indigo-950/20 via-slate-900/60 to-slate-900/60">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2 text-indigo-300">
                <Sparkles size={18} />
                <span className="text-xs font-semibold uppercase tracking-[0.18em]">Mirada consciente</span>
              </div>
              {!editingMindset && (
                <button onClick={() => { setMindsetDraft(f.moneyMindset); setEditingMindset(true); }} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition-colors">
                  <Pencil size={14} /> Editar
                </button>
              )}
            </div>
            {!editingMindset ? (
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">{f.moneyMindset || 'Escribí una reflexión sobre qué significa el dinero para vos.'}</p>
            ) : (
              <div className="mt-4 space-y-3">
                <textarea value={mindsetDraft} onChange={(e) => setMindsetDraft(e.target.value)} rows={4} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" />
                <div className="flex gap-2">
                  <button onClick={saveMindset} className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">Guardar</button>
                  <button onClick={() => setEditingMindset(false)} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancelar</button>
                </div>
              </div>
            )}
          </Card>
        </>
      )}

      {tab === 'extras' && (
        <Card>
          <CardHeader
            title="Ingresos extra"
            subtitle="Ingresos puntuales (ventas, arreglos, trabajos). Quedan registrados y podés aplicarlos al ahorro."
            action={<button onClick={openNewIncome} className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400 transition-colors"><Plus size={16} /> Agregar ingreso</button>}
          />
          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <p className="text-xs text-slate-500">Total acumulado (registro)</p>
              <p className="mt-1 text-xl font-semibold text-slate-100">{formatMoney(extrasAccumulatedTotal, currency)}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <p className="text-xs text-slate-500">Aplicado al ahorro</p>
              <p className="mt-1 text-xl font-semibold text-emerald-400">{formatMoney(extrasAppliedTotal, currency)}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <p className="text-xs text-slate-500">Pendiente de aplicar</p>
              <p className="mt-1 text-xl font-semibold text-amber-400">{formatMoney(extrasPendingTotal, currency)}</p>
            </div>
          </div>
          <div className="space-y-3">
            {f.extraIncomes.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-800 px-4 py-10 text-center">
                <Wallet size={28} className="mx-auto text-slate-700" />
                <p className="mt-3 text-sm text-slate-400">No hay ingresos extra registrados.</p>
              </div>
            )}
            {f.extraIncomes.map((inc) => (
              <div key={inc.id} className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/30 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-slate-100">{inc.source}</p>
                    <Badge tone={inc.appliedToSavings ? 'emerald' : 'amber'}>{inc.appliedToSavings ? 'Aplicado al ahorro' : 'Pendiente'}</Badge>
                  </div>
                  <p className="mt-1 text-lg font-semibold text-slate-100">{formatMoney(inc.amount, currency)}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatDate(inc.date)}{inc.notes ? <span className="text-slate-400"> · {inc.notes}</span> : null}</p>
                </div>
                <div className="flex items-center gap-2 self-start">
                  {!inc.appliedToSavings && (
                    <button onClick={() => applyToSavings(inc.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/15 transition-colors">
                      <CheckCircle2 size={14} /> Aplicar al ahorro
                    </button>
                  )}
                  <button onClick={() => openEditIncome(inc)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors" aria-label="Editar"><Pencil size={16} /></button>
                  <button onClick={() => removeExtraIncome(inc.id)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors" aria-label="Eliminar"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <ExtraIncomeModal open={incomeModalOpen} onClose={() => { setIncomeModalOpen(false); setEditingIncome(null); }} onSave={saveIncome} initial={editingIncome} />
    </div>
  );
}

function TabBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className={`rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors ${active ? 'border-b-2 border-indigo-400 text-indigo-300' : 'text-slate-400 hover:text-slate-200'}`}>
      {label}
    </button>
  );
}

function InsightRow({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail: string }) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-800 bg-slate-950/30 p-4">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-0.5 text-base font-semibold text-slate-100">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{detail}</p>
      </div>
    </div>
  );
}

function ExtraIncomeModal({ open, onClose, onSave, initial }: { open: boolean; onClose: () => void; onSave: (income: Omit<ExtraIncome, 'id' | 'appliedToSavings'>) => void; initial: ExtraIncome | null }) {
  return (
    <Modal open={open} title={initial ? 'Editar ingreso extra' : 'Agregar ingreso extra'} onClose={onClose}>
      <ExtraIncomeForm key={`${open}-${initial?.id || 'new'}`} initial={initial} onClose={onClose} onSave={onSave} />
    </Modal>
  );
}

function ExtraIncomeForm({ initial, onClose, onSave }: { initial: ExtraIncome | null; onClose: () => void; onSave: (income: Omit<ExtraIncome, 'id' | 'appliedToSavings'>) => void }) {
  const [amount, setAmount] = useState<number>(initial?.amount ?? 0);
  const [source, setSource] = useState(initial?.source ?? '');
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(initial?.notes ?? '');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!source.trim() || !amount) return;
    onSave({ amount: Number(amount), source: source.trim(), date, notes: notes.trim() });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">Monto</label>
        <input autoFocus type="number" min={0} value={amount || ''} onChange={(e) => setAmount(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: 160" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">¿De dónde viene?</label>
        <input value={source} onChange={(e) => setSource(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: Venta de computadora / Arreglo de PC" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">Fecha</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-300">Nota (opcional)</label>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Detalle corto" />
      </div>
      {initial?.appliedToSavings && <p className="text-xs text-amber-300">Este ingreso ya fue aplicado al ahorro: si cambiás el monto, el ahorro actual se ajustará por la diferencia.</p>}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancelar</button>
        <button type="submit" className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">{initial ? 'Guardar cambios' : 'Agregar ingreso'}</button>
      </div>
    </form>
  );
}
