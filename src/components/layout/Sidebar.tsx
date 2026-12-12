import { NAV_ITEMS } from '../../data/navigation';
import type { SectionId } from '../../types';

interface SidebarProps {
  active: SectionId;
  onChange: (id: SectionId) => void;
}

export function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-72 md:flex-col border-r border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="px-6 py-7 border-b border-slate-800">
        <p className="text-xs font-semibold tracking-[0.2em] text-indigo-400 uppercase">
          Life OS
        </p>
        <h1 className="mt-2 text-xl font-semibold text-slate-100">Tablero de Ruta</h1>
        <p className="mt-1 text-sm text-slate-400">Tu plan para el próximo capítulo.</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-500/10 text-indigo-300 ring-1 ring-inset ring-indigo-500/30'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
              }`}
            >
              <Icon
                size={20}
                className={isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium">{item.label}</p>
                <p className="truncate text-xs text-slate-500">{item.description}</p>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="px-6 py-5 border-t border-slate-800">
        <p className="text-xs text-slate-500 leading-relaxed">
          Un paso a la vez. <span className="text-slate-400">El plan se construye caminando.</span>
        </p>
      </div>
    </aside>
  );
}
