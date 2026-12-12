import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Flag,
  Pencil,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import type { AppState, SectionId } from '../../types';
import { formatDate, formatMoney, daysUntil } from '../../utils/format';

interface DashboardProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  goTo: (section: SectionId) => void;
}

export function Dashboard({ state, setState, goTo }: DashboardProps) {
  const [editingVision, setEditingVision] = useState(false);
  const [randomPhrase] = useState(() => {
    const phrases = state.motivationalPhrases;
    if (!phrases.length) return null;
    return phrases[Math.floor(Math.random() * phrases.length)];
  });
  const [randomDestination] = useState(() => {
    const withImage = state.destinations.filter((d) => d.imageUrl);
    const pool = withImage.length ? withImage : state.destinations;
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  });

  const houseDone = state.houseTasks.filter((t) => t.status === 'Terminado').length;
  const houseTotal = state.houseTasks.length;
  const housePct = houseTotal ? (houseDone / houseTotal) * 100 : 0;

  const proceduresDone = state.procedures.filter((p) => p.status === 'Listo').length;
  const proceduresTotal = state.procedures.length;

  const savingsPct = state.finances.emergencyFundGoal
    ? (state.finances.currentSavings / state.finances.emergencyFundGoal) * 100
    : 0;

  const nextKeyDate = useMemo(() => {
    const candidates: { label: string; date: string; section: SectionId }[] = [];
    if (state.vision.targetDate) candidates.push({ label: 'Fecha objetivo del cambio', date: state.vision.targetDate, section: 'dashboard' });
    if (state.houseTargetDate) candidates.push({ label: 'Casa lista para alquilar', date: state.houseTargetDate, section: 'house' });
    for (const p of state.procedures) {
      if (p.dueDate && p.status !== 'Listo') candidates.push({ label: p.title, date: p.dueDate, section: 'procedures' });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return candidates
      .filter((c) => {
        const d = new Date(c.date + 'T00:00:00');
        return !Number.isNaN(d.getTime()) && d >= new Date(today.getTime() - 7 * 86400000);
      })
      .sort((a, b) => a.date.localeCompare(b.date))[0] || null;
  }, [state]);

  const nextSteps = useMemo(() => {
    const steps: { id: string; label: string; module: string; section: SectionId; tone: 'amber' | 'indigo' | 'emerald' | 'sky' | 'rose' | 'slate'; meta?: string }[] = [];

    const housePriority = [...state.houseTasks]
      .filter((t) => t.status !== 'Terminado')
      .sort((a, b) => ({ 'En progreso': 0, Pendiente: 1, Terminado: 2 }[a.status] - { 'En progreso': 0, Pendiente: 1, Terminado: 2 }[b.status]))
      .slice(0, 2);
    for (const t of housePriority) {
      steps.push({ id: `house-${t.id}`, label: t.name, module: 'La Base', section: 'house', tone: t.status === 'En progreso' ? 'amber' : 'slate', meta: t.status });
    }

    const procPriority = [...state.procedures]
      .filter((p) => p.status !== 'Listo')
      .sort((a, b) => {
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return 0;
      })
      .slice(0, 2);
    for (const p of procPriority) {
      steps.push({ id: `proc-${p.id}`, label: p.title, module: 'Trámites', section: 'procedures', tone: p.status === 'En proceso' || p.status === 'Turno sacado' ? 'indigo' : 'slate', meta: p.dueDate ? `Límite: ${formatDate(p.dueDate)}` : p.status });
    }

    const leadPriority = [...state.jobLeads].filter((l) => l.status !== 'En charla').slice(0, 1);
    for (const l of leadPriority) {
      steps.push({ id: `lead-${l.id}`, label: l.name, module: 'Radar laboral', section: 'career', tone: 'sky', meta: l.status });
    }

    const dest = state.destinations[0];
    if (dest) {
      steps.push({ id: `dest-${dest.id}`, label: `Investigar: ${dest.name}, ${dest.country}`, module: 'Destinos', section: 'destinations', tone: 'emerald', meta: dest.type });
    }

    return steps;
  }, [state]);

  return (
    <div className="space-y-6">
      {/* Inspiración primero: imagen + frase */}
      {(randomPhrase || randomDestination) && (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-[280px] sm:min-h-[360px] lg:min-h-[420px]">
              {randomDestination?.imageUrl ? (
                <img
                  src={randomDestination.imageUrl}
                  alt={randomDestination ? `${randomDestination.name}, ${randomDestination.country}` : 'Destino'}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${randomDestination?.coverColor || '#6366f1'}66, #0f172a 70%)` }} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-slate-950/10 lg:bg-gradient-to-r lg:from-slate-950/20 lg:via-slate-950/10 lg:to-slate-950/60" />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200/90">Destino que te espera</p>
                <p className="mt-2 text-2xl font-semibold text-white sm:text-3xl">{randomDestination?.name || 'Agregá un destino'}</p>
                <p className="mt-1 text-sm text-slate-200">{randomDestination?.country || 'Tu próximo lugar está por definirse'}</p>
              </div>
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-emerald-950/20 via-slate-900/40 to-slate-900/60">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">Frase para hoy</p>
              <p className="mt-4 text-2xl leading-relaxed text-slate-100 sm:text-3xl">
                “{randomPhrase?.text || 'Sumá una frase motivadora en Destinos para verla acá.'}”
              </p>
              <p className="mt-5 text-sm text-slate-400">
                Una imagen y una frase aleatoria para recordarte hacia dónde vas.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Tu centro de mando personal</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">Norte</h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Calendar size={16} className="text-indigo-400" />
          <span>
            Objetivo: <span className="text-slate-200">{formatDate(state.vision.targetDate)}</span>
          </span>
        </div>
      </div>

      {/* Vision banner */}
      <Card className="relative overflow-hidden border-indigo-500/20 bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-slate-900/60">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-indigo-300">
            <Sparkles size={18} />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">Visión / Motivación</span>
          </div>
          <button
            onClick={() => setEditingVision(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            <Pencil size={14} />
            Editar
          </button>
        </div>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">{state.vision.purpose}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {state.vision.keyPhrases.filter(Boolean).map((phrase, i) => (
            <span key={i} className="rounded-full border border-slate-700/80 bg-slate-950/40 px-3 py-1 text-xs text-slate-300">
              {phrase}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
          <Flag size={18} className="mt-0.5 shrink-0 text-amber-400" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-amber-300/90">Dilema actual</p>
            <p className="mt-1 text-sm text-slate-200">{state.vision.dilemma}</p>
          </div>
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Avance de la casa</p>
            <span className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400"><CheckCircle2 size={18} /></span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-100">{Math.round(housePct)}%</p>
          <p className="mt-1 text-xs text-slate-500">{houseDone} de {houseTotal} tareas terminadas</p>
          <div className="mt-3"><ProgressBar value={housePct} colorClass="bg-emerald-500" size="sm" /></div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Trámites completados</p>
            <span className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400"><Target size={18} /></span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-100">
            {proceduresDone}<span className="text-base font-normal text-slate-500"> / {proceduresTotal}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{proceduresTotal - proceduresDone === 0 ? 'Todo en orden' : `${proceduresTotal - proceduresDone} pendiente(s)`}</p>
          <div className="mt-3"><ProgressBar value={proceduresTotal ? (proceduresDone / proceduresTotal) * 100 : 0} colorClass="bg-indigo-500" size="sm" /></div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Ahorro vs. meta</p>
            <span className="rounded-lg bg-sky-500/10 p-2 text-sky-400"><TrendingUp size={18} /></span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-100">{formatMoney(state.finances.currentSavings, state.finances.currency)}</p>
          <p className="mt-1 text-xs text-slate-500">Meta: {formatMoney(state.finances.emergencyFundGoal, state.finances.currency)} · {Math.round(savingsPct)}%</p>
          <div className="mt-3"><ProgressBar value={savingsPct} colorClass="bg-sky-500" size="sm" /></div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Próxima fecha clave</p>
            <span className="rounded-lg bg-amber-500/10 p-2 text-amber-400"><Calendar size={18} /></span>
          </div>
          {nextKeyDate ? (
            <>
              <p className="mt-3 text-lg font-semibold leading-snug text-slate-100">{nextKeyDate.label}</p>
              <p className="mt-1 text-xs text-slate-400">
                {formatDate(nextKeyDate.date)}
                {(() => {
                  const d = daysUntil(nextKeyDate.date);
                  if (d === null) return null;
                  if (d < 0) return <span className="text-rose-400"> · hace {Math.abs(d)} días</span>;
                  if (d === 0) return <span className="text-amber-400"> · hoy</span>;
                  return <span className="text-slate-500"> · en {d} días</span>;
                })()}
              </p>
              <button onClick={() => goTo(nextKeyDate.section)} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300">
                Ver detalle <ArrowRight size={14} />
              </button>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No hay fechas próximas cargadas.</p>
          )}
        </Card>
      </div>

      {/* Next steps */}
      <Card>
        <CardHeader title="Próximos pasos" subtitle="Lo más importante de cada frente, para enfocarte hoy." />
        <div className="space-y-2">
          {nextSteps.length === 0 && <p className="text-sm text-slate-500">No hay acciones pendientes. Buen momento para revisar tu plan.</p>}
          {nextSteps.map((step) => (
            <button
              key={step.id}
              onClick={() => goTo(step.section)}
              className="group flex w-full items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-950/30 px-3 py-3 text-left transition-colors hover:border-slate-700 hover:bg-slate-900/60"
            >
              <Circle size={16} className="shrink-0 text-slate-600 group-hover:text-indigo-400" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-slate-200">{step.label}</p>
                <p className="text-xs text-slate-500">{step.module}</p>
              </div>
              {step.meta && <Badge tone={step.tone}>{step.meta}</Badge>}
              <ArrowRight size={16} className="shrink-0 text-slate-600 group-hover:text-slate-400" />
            </button>
          ))}
        </div>
      </Card>

      <VisionModal open={editingVision} onClose={() => setEditingVision(false)} state={state} setState={setState} />
    </div>
  );
}

function VisionModal({ open, onClose, state, setState }: { open: boolean; onClose: () => void; state: AppState; setState: React.Dispatch<React.SetStateAction<AppState>> }) {
  const [purpose, setPurpose] = useState(state.vision.purpose);
  const [dilemma, setDilemma] = useState(state.vision.dilemma);
  const [phrases, setPhrases] = useState(state.vision.keyPhrases.join('\n'));
  const [targetDate, setTargetDate] = useState(state.vision.targetDate);

  useEffect(() => {
    if (open) {
      setPurpose(state.vision.purpose);
      setDilemma(state.vision.dilemma);
      setPhrases(state.vision.keyPhrases.join('\n'));
      setTargetDate(state.vision.targetDate);
    }
  }, [open, state.vision]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      vision: {
        purpose: purpose.trim(),
        dilemma: dilemma.trim(),
        keyPhrases: phrases.split('\n').map((p) => p.trim()).filter(Boolean),
        targetDate,
      },
    }));
    onClose();
  };

  return (
    <Modal open={open} title="Editar visión" onClose={onClose} wide>
      <form onSubmit={save} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Propósito principal</label>
          <textarea value={purpose} onChange={(e) => setPurpose(e.target.value)} rows={4} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Frases clave <span className="text-slate-500">(una por línea)</span></label>
          <textarea value={phrases} onChange={(e) => setPhrases(e.target.value)} rows={3} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Dilema actual</label>
          <input value={dilemma} onChange={(e) => setDilemma(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Fecha objetivo del cambio</label>
          <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancelar</button>
          <button type="submit" className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">Guardar visión</button>
        </div>
      </form>
    </Modal>
  );
}
