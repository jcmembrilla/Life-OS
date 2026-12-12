import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Modal } from '../ui/Modal';
import type { QuickCaptureKind } from '../../types';

interface QuickCaptureProps {
  onAdd: (kind: QuickCaptureKind, title: string) => void;
}

const KIND_OPTIONS: { value: QuickCaptureKind; label: string; hint: string; placeholder: string; fieldLabel: string }[] = [
  { value: 'house', label: 'Arreglo / tarea de casa', hint: 'Se agrega a La Base', placeholder: 'Ej: Pintar dormitorio', fieldLabel: 'Nombre / título' },
  { value: 'procedure', label: 'Trámite o documento', hint: 'Se agrega a Trámites', placeholder: 'Ej: Cotizar seguro de viaje', fieldLabel: 'Nombre / título' },
  { value: 'extraIncome', label: 'Ingreso extra', hint: 'Se agrega a Finanzas (podés aplicar al ahorro)', placeholder: 'Ej: 160', fieldLabel: 'Monto' },
  { value: 'skill', label: 'Herramienta de trabajo', hint: 'Se agrega a Radar Laboral', placeholder: 'Ej: Reparación de PCs', fieldLabel: 'Nombre' },
  { value: 'training', label: 'Capacitación', hint: 'Se agrega a Radar Laboral', placeholder: 'Ej: Curso de inglés', fieldLabel: 'Nombre' },
  { value: 'jobLead', label: 'Oportunidad / contacto', hint: 'Se agrega a Radar Laboral', placeholder: 'Ej: Plataforma freelance', fieldLabel: 'Nombre / título' },
  { value: 'destination', label: 'Destino o lugar', hint: 'Se agrega a Destinos', placeholder: 'Ej: Coliseo Romano, Roma', fieldLabel: 'Lugar' },
  { value: 'phrase', label: 'Frase motivadora', hint: 'Se agrega a Destinos y aparece en el Dashboard', placeholder: 'Ej: Cada paso cuenta', fieldLabel: 'Frase' },
];

export function QuickCapture({ onAdd }: QuickCaptureProps) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<QuickCaptureKind>('house');
  const [title, setTitle] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd(kind, trimmed);
    setTitle('');
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:bg-indigo-400 hover:scale-105 active:scale-95 md:bottom-8 md:right-8"
        aria-label="Captura rápida"
        title="Captura rápida"
      >
        <Plus size={26} />
      </button>

      <Modal open={open} title="Captura rápida" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              ¿Qué querés agregar?
            </label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as QuickCaptureKind)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              {KIND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              {KIND_OPTIONS.find((o) => o.value === kind)?.hint}
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              {KIND_OPTIONS.find((o) => o.value === kind)?.fieldLabel || 'Nombre / título'}
            </label>
            <input
              autoFocus
              type={kind === 'extraIncome' ? 'number' : 'text'}
              min={kind === 'extraIncome' ? 0 : undefined}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={KIND_OPTIONS.find((o) => o.value === kind)?.placeholder}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Agregar
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
