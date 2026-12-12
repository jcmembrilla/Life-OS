import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, MapPin, Calendar, Wallet, Image as ImageIcon, Quote, Sparkles } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import type { AppState, Destination, DestinationType } from '../../types';
import { uid } from '../../utils/id';

interface DestinationsProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

const TYPE_OPTIONS: DestinationType[] = ['Para viajar', 'Posible base para vivir'];

const emptyDestination: Omit<Destination, 'id'> = {
  name: '',
  country: '',
  type: 'Para viajar',
  bestSeason: '',
  estimatedBudget: '',
  notes: '',
  imageUrl: '',
  coverColor: '#6366f1',
};

function typeTone(type: DestinationType) {
  return type === 'Posible base para vivir' ? 'indigo' : 'emerald';
}

export function Destinations({ state, setState }: DestinationsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Destination | null>(null);
  const [form, setForm] = useState<Omit<Destination, 'id'>>(emptyDestination);
  const [filter, setFilter] = useState<'all' | DestinationType>('all');

  const [phraseText, setPhraseText] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [showPhraseManager, setShowPhraseManager] = useState(false);

  const phrases = state.motivationalPhrases;
  const filtered = filter === 'all' ? state.destinations : state.destinations.filter((d) => d.type === filter);

  useEffect(() => {
    if (phrases.length <= 1) return;
    const t = window.setInterval(() => {
      setPhraseIndex((i) => (i + 1) % phrases.length);
    }, 5000);
    return () => window.clearInterval(t);
  }, [phrases.length]);

  useEffect(() => {
    if (phraseIndex >= phrases.length) setPhraseIndex(0);
  }, [phraseIndex, phrases.length]);

  const addPhrase = (e: React.FormEvent) => {
    e.preventDefault();
    const text = phraseText.trim();
    if (!text) return;
    setState((prev) => ({ ...prev, motivationalPhrases: [{ id: uid('phrase'), text }, ...prev.motivationalPhrases] }));
    setPhraseText('');
  };

  const removePhrase = (id: string) => {
    setState((prev) => ({ ...prev, motivationalPhrases: prev.motivationalPhrases.filter((p) => p.id !== id) }));
  };

  const openNew = () => {
    setEditing(null);
    setForm(emptyDestination);
    setModalOpen(true);
  };
  const openEdit = (d: Destination) => {
    setEditing(d);
    setForm({ ...d });
    setModalOpen(true);
  };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    setState((prev) => {
      if (editing) {
        return { ...prev, destinations: prev.destinations.map((d) => (d.id === editing.id ? { ...d, ...form, name } : d)) };
      }
      return { ...prev, destinations: [{ id: uid('dest'), ...form, name }, ...prev.destinations] };
    });
    setModalOpen(false);
  };
  const remove = (id: string) => {
    const d = state.destinations.find((x) => x.id === id);
    if (!d || !window.confirm(`¿Eliminar "${d.name}"?`)) return;
    setState((prev) => ({ ...prev, destinations: prev.destinations.filter((x) => x.id !== id) }));
  };

  const activePhrase = phrases.length ? phrases[phraseIndex % phrases.length] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Lugares que te inspiran y posibles bases</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">Destinos y Lugares</h2>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
        >
          <Plus size={16} /> Agregar destino
        </button>
      </div>

      {/* Motivational phrases */}
      <Card className="border-emerald-500/15 bg-gradient-to-br from-emerald-950/20 via-slate-900/60 to-slate-900/60">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-emerald-300">
            <Sparkles size={18} />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">Frases motivadoras</span>
          </div>
          <button
            onClick={() => setShowPhraseManager((v) => !v)}
            className="rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
          >
            {showPhraseManager ? 'Ocultar lista' : 'Agregar / ver frases'}
          </button>
        </div>

        <div className="mt-4 min-h-[72px]">
          {activePhrase ? (
            <div key={activePhrase.id} className="animate-[fadeIn_0.35s_ease-out]">
              <p className="flex items-start gap-3 text-lg leading-relaxed text-slate-100 sm:text-xl">
                <Quote size={20} className="mt-1 shrink-0 text-emerald-400/70" />
                <span>{activePhrase.text}</span>
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-400">Agregá frases que te recuerden por qué estás haciendo esto. Se van a mostrar acá y también en el Dashboard.</p>
          )}
        </div>
        {phrases.length > 1 && (
          <div className="mt-4 flex gap-1.5">
            {phrases.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setPhraseIndex(i)}
                className={`h-1.5 rounded-full transition-all ${i === (phraseIndex % phrases.length) ? 'w-6 bg-emerald-400' : 'w-1.5 bg-slate-700 hover:bg-slate-600'}`}
                aria-label={`Frase ${i + 1}`}
              />
            ))}
          </div>
        )}

        {showPhraseManager && (
          <div className="mt-5 border-t border-slate-800 pt-4">
            <form onSubmit={addPhrase} className="flex flex-col gap-2 sm:flex-row">
              <input
                value={phraseText}
                onChange={(e) => setPhraseText(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                placeholder="Escribí una frase motivadora..."
              />
              <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 transition-colors">
                Agregar frase
              </button>
            </form>
            <div className="mt-4 space-y-2">
              {phrases.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/30 px-3 py-2.5">
                  <p className="text-sm text-slate-300">{p.text}</p>
                  <button onClick={() => removePhrase(p.id)} className="shrink-0 rounded-md p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400" aria-label="Eliminar frase">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {phrases.length === 0 && <p className="text-xs text-slate-500">Todavía no hay frases.</p>}
            </div>
          </div>
        )}
      </Card>

      <div className="flex flex-wrap gap-2">
        {(['all', ...TYPE_OPTIONS] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === t ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300' : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {t === 'all' ? 'Todos' : t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <div className="py-10 text-center">
            <MapPin size={28} className="mx-auto text-slate-700" />
            <p className="mt-3 text-sm text-slate-400">No hay destinos en esta vista.</p>
            <button onClick={openNew} className="mt-3 text-sm font-medium text-indigo-400 hover:text-indigo-300">Agregar el primero</button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((d) => (
            <article key={d.id} className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 transition-all duration-200 hover:border-slate-700 hover:bg-slate-900/80">
              <div className="relative h-44 overflow-hidden bg-slate-800">
                {d.imageUrl ? (
                  <img
                    src={d.imageUrl}
                    alt={`${d.name}, ${d.country}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : null}
                <div
                  className="absolute inset-0"
                  style={{ background: d.imageUrl ? `linear-gradient(to top, rgba(2,6,23,0.92) 0%, rgba(2,6,23,0.25) 55%, rgba(2,6,23,0.1) 100%)` : `linear-gradient(135deg, ${d.coverColor || '#6366f1'}55 0%, rgba(15,23,42,0.95) 100%)` }}
                />
                {!d.imageUrl && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ImageIcon size={32} className="text-slate-700" />
                  </div>
                )}
                <div className="absolute left-4 top-4">
                  <Badge tone={typeTone(d.type)}>{d.type}</Badge>
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-xl font-semibold text-white">{d.name}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-200/90">
                    <MapPin size={14} className="text-slate-300" />
                    {d.country}
                  </p>
                </div>
              </div>

              <div className="p-4">
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-start gap-2 text-slate-400">
                    <Calendar size={15} className="mt-0.5 shrink-0 text-slate-500" />
                    <span><span className="text-slate-500">Mejor época: </span><span className="text-slate-300">{d.bestSeason || 'Por definir'}</span></span>
                  </div>
                  <div className="flex items-start gap-2 text-slate-400">
                    <Wallet size={15} className="mt-0.5 shrink-0 text-slate-500" />
                    <span><span className="text-slate-500">Presupuesto: </span><span className="text-slate-300">{d.estimatedBudget || 'Por estimar'}</span></span>
                  </div>
                </div>
                {d.notes && <p className="mt-3 text-sm leading-relaxed text-slate-400 line-clamp-4">{d.notes}</p>}
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                  <button onClick={() => openEdit(d)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors">
                    <Pencil size={14} /> Editar
                  </button>
                  <button onClick={() => remove(d.id)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors">
                    <Trash2 size={14} /> Eliminar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Editar destino' : 'Nuevo destino'} onClose={() => setModalOpen(false)} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Ciudad / lugar</label>
              <input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: Roma (Coliseo)" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">País</label>
              <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: Italia" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Tipo</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as DestinationType })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none">
                {TYPE_OPTIONS.map((t) => (<option key={t} value={t}>{t}</option>))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Mejor época / fechas</label>
              <input value={form.bestSeason} onChange={(e) => setForm({ ...form, bestSeason: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: Abr-May / Sep-Oct" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Presupuesto / costo de vida estimado</label>
            <input value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Ej: USD 1.200 - 1.600 / mes" />
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">URL de imagen (opcional)</label>
              <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="https://..." />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">Color portada</label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.coverColor} onChange={(e) => setForm({ ...form, coverColor: e.target.value })} className="h-10 w-12 cursor-pointer rounded-lg border border-slate-700 bg-slate-950 p-1" />
                <span className="text-xs text-slate-500">{form.coverColor}</span>
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Notas</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={4} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none" placeholder="Por qué te atrae, qué hay para hacer o trabajar ahí..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors">Cancelar</button>
            <button type="submit" className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-400 transition-colors">{editing ? 'Guardar cambios' : 'Agregar'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
