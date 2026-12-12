import { useMemo, useState } from 'react';
import { Layout } from './components/layout/Layout';
import { QuickCapture } from './components/layout/QuickCapture';
import { Dashboard } from './components/dashboard/Dashboard';
import { House } from './components/house/House';
import { Finances } from './components/finances/Finances';
import { Procedures } from './components/procedures/Procedures';
import { Career } from './components/career/Career';
import { Destinations } from './components/destinations/Destinations';
import { useLocalStorage } from './hooks/useLocalStorage';
import { initialState } from './data/mockData';
import { uid } from './utils/id';
import type { AppState, QuickCaptureKind, SectionId } from './types';

const STORAGE_KEY = 'life-os-tablero-v1';

function mergeState(raw: unknown): AppState {
  const base = initialState;
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<AppState>;
  const sf = (s.finances && typeof s.finances === 'object' ? s.finances : {}) as Partial<AppState['finances']>;
  const stableIncomeSources = Array.isArray(sf.stableIncomeSources)
    ? sf.stableIncomeSources
    : [
        { id: 'si_salary', name: 'Ingreso laboral (principal)', amount: typeof sf.monthlySalary === 'number' ? sf.monthlySalary : base.finances.monthlySalary },
        { id: 'si_rent', name: 'Alquiler (casa)', amount: typeof sf.projectedRentalIncome === 'number' ? sf.projectedRentalIncome : base.finances.projectedRentalIncome },
      ];
  const costOfLivingItems = Array.isArray(sf.costOfLivingItems)
    ? sf.costOfLivingItems
    : (typeof sf.estimatedMonthlyCostAbroad === 'number' && sf.estimatedMonthlyCostAbroad > 0
        ? [
            { id: 'cl_rent', name: 'Vivienda / alquiler', amount: Math.round(sf.estimatedMonthlyCostAbroad * 0.45) },
            { id: 'cl_food', name: 'Alimentos', amount: Math.round(sf.estimatedMonthlyCostAbroad * 0.3) },
            { id: 'cl_other', name: 'Otros gastos', amount: Math.max(0, sf.estimatedMonthlyCostAbroad - Math.round(sf.estimatedMonthlyCostAbroad * 0.45) - Math.round(sf.estimatedMonthlyCostAbroad * 0.3)) },
          ]
        : base.finances.costOfLivingItems);

  return {
    ...base,
    ...s,
    vision: { ...base.vision, ...(s.vision || {}) },
    finances: {
      ...base.finances,
      ...sf,
      extraIncomes: Array.isArray(sf.extraIncomes) ? sf.extraIncomes : base.finances.extraIncomes,
      stableIncomeGoal: typeof sf.stableIncomeGoal === 'number' ? sf.stableIncomeGoal : base.finances.stableIncomeGoal,
      stableIncomeSources,
      costOfLivingItems,
    },
    houseTasks: Array.isArray(s.houseTasks) ? s.houseTasks : base.houseTasks,
    procedures: Array.isArray(s.procedures) ? s.procedures : base.procedures,
    skills: Array.isArray(s.skills) ? s.skills : base.skills,
    jobLeads: Array.isArray(s.jobLeads) ? s.jobLeads : base.jobLeads,
    destinations: Array.isArray(s.destinations) ? s.destinations : base.destinations,
    trainings: Array.isArray(s.trainings) ? s.trainings : base.trainings,
    motivationalPhrases: Array.isArray(s.motivationalPhrases) ? s.motivationalPhrases : base.motivationalPhrases,
    houseTargetDate: typeof s.houseTargetDate === 'string' ? s.houseTargetDate : base.houseTargetDate,
    houseMonthlySalary: typeof s.houseMonthlySalary === 'number' ? s.houseMonthlySalary : base.houseMonthlySalary,
  };
}

function sectionForKind(kind: QuickCaptureKind): SectionId {
  switch (kind) {
    case 'house':
      return 'house';
    case 'procedure':
      return 'procedures';
    case 'skill':
    case 'jobLead':
    case 'training':
      return 'career';
    case 'destination':
    case 'phrase':
      return 'destinations';
    case 'extraIncome':
      return 'finances';
  }
}

export default function App() {
  const [rawState, setState] = useLocalStorage<AppState>(STORAGE_KEY, initialState);
  const state = useMemo(() => mergeState(rawState), [rawState]);
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard');

  const handleQuickAdd = (kind: QuickCaptureKind, title: string) => {
    setState((prev) => {
      const p = mergeState(prev);
      switch (kind) {
        case 'house':
          return {
            ...p,
            houseTasks: [
              { id: uid('house'), name: title, status: 'Pendiente', estimatedBudget: 0, actualCost: 0, notes: '' },
              ...p.houseTasks,
            ],
          };
        case 'procedure':
          return {
            ...p,
            procedures: [
              { id: uid('proc'), title, status: 'Por investigar', dueDate: '', estimatedCost: 0, linksOrRequirements: '' },
              ...p.procedures,
            ],
          };
        case 'skill':
          return {
            ...p,
            skills: [{ id: uid('skill'), name: title, mode: 'Remoto', level: 'Intermedio' }, ...p.skills],
          };
        case 'jobLead':
          return {
            ...p,
            jobLeads: [
              { id: uid('lead'), name: title, type: 'Plataforma', status: 'Por investigar', notes: '', url: '' },
              ...p.jobLeads,
            ],
          };
        case 'destination':
          return {
            ...p,
            destinations: [
              {
                id: uid('dest'),
                name: title,
                country: '',
                type: 'Para viajar',
                bestSeason: '',
                estimatedBudget: '',
                notes: '',
                imageUrl: '',
                coverColor: '#6366f1',
              },
              ...p.destinations,
            ],
          };
        case 'training':
          return {
            ...p,
            trainings: [
              { id: uid('train'), name: title, provider: '', status: 'Por hacer', url: '', notes: '' },
              ...p.trainings,
            ],
          };
        case 'extraIncome': {
          const amount = Number(title.replace(/[^0-9.,-]/g, '').replace(',', '.')) || 0;
          return {
            ...p,
            finances: {
              ...p.finances,
              extraIncomes: [
                {
                  id: uid('inc'),
                  amount,
                  source: amount > 0 ? 'Ingreso extra (editar origen)' : title,
                  date: new Date().toISOString().slice(0, 10),
                  notes: '',
                  appliedToSavings: false,
                },
                ...p.finances.extraIncomes,
              ],
            },
          };
        }
        case 'phrase':
          return {
            ...p,
            motivationalPhrases: [{ id: uid('phrase'), text: title }, ...p.motivationalPhrases],
          };
      }
    });
    setActiveSection(sectionForKind(kind));
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard state={state} setState={setState} goTo={setActiveSection} />;
      case 'house':
        return <House state={state} setState={setState} />;
      case 'finances':
        return <Finances state={state} setState={setState} />;
      case 'procedures':
        return <Procedures state={state} setState={setState} />;
      case 'career':
        return <Career state={state} setState={setState} />;
      case 'destinations':
        return <Destinations state={state} setState={setState} />;
    }
  };

  return (
    <Layout active={activeSection} onChange={setActiveSection}>
      <div key={activeSection} className="animate-[fadeIn_0.22s_ease-out]">
        {renderSection()}
      </div>
      <QuickCapture onAdd={handleQuickAdd} />
    </Layout>
  );
}
