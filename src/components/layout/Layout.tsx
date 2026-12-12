import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { NAV_ITEMS } from '../../data/navigation';
import type { SectionId } from '../../types';

interface LayoutProps {
  active: SectionId;
  onChange: (id: SectionId) => void;
  children: ReactNode;
}

export function Layout({ active, onChange, children }: LayoutProps) {
  const activeItem = NAV_ITEMS.find((n) => n.id === active);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Sidebar active={active} onChange={onChange} />

      {/* Mobile header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 px-4 py-4 backdrop-blur md:hidden">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-indigo-400 uppercase">
          Life OS
        </p>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <h1 className="text-lg font-semibold text-slate-100">{activeItem?.label}</h1>
          <p className="text-xs text-slate-500">{activeItem?.description}</p>
        </div>
      </header>

      <main className="md:pl-72">
        <div className="mx-auto max-w-7xl px-4 py-5 pb-28 sm:px-6 md:px-8 md:py-8 md:pb-10">
          {children}
        </div>
      </main>

      <BottomNav active={active} onChange={onChange} />
    </div>
  );
}
