export type SectionId =
  | 'dashboard'
  | 'house'
  | 'finances'
  | 'procedures'
  | 'career'
  | 'destinations';

export type HouseTaskStatus = 'Pendiente' | 'En progreso' | 'Terminado';

export interface HouseTask {
  id: string;
  name: string;
  status: HouseTaskStatus;
  estimatedBudget: number;
  actualCost: number;
  notes: string;
}

export type ProcedureStatus = 'Por investigar' | 'Turno sacado' | 'En proceso' | 'Listo';

export interface DocumentProcedure {
  id: string;
  title: string;
  status: ProcedureStatus;
  dueDate: string; // ISO date (yyyy-mm-dd) o vacío
  estimatedCost: number;
  linksOrRequirements: string;
}

export type SkillMode = 'Remoto' | 'Presencial en destino' | 'Ambos';
export type SkillLevel = 'Básico' | 'Intermedio' | 'Avanzado';

export interface Skill {
  id: string;
  name: string;
  mode: SkillMode;
  level: SkillLevel;
}

export type JobLeadStatus = 'Por investigar' | 'Aplicado' | 'En charla';
export type JobLeadType = 'Plataforma' | 'Idea de ingreso' | 'Contacto' | 'Postulación';

export interface JobLead {
  id: string;
  name: string;
  type: JobLeadType;
  status: JobLeadStatus;
  notes: string;
  url: string;
}

export type DestinationType = 'Para viajar' | 'Posible base para vivir';

export interface Destination {
  id: string;
  name: string;
  country: string;
  type: DestinationType;
  bestSeason: string;
  estimatedBudget: string;
  notes: string;
  imageUrl: string;
  coverColor: string; // fallback color
}

export interface VisionState {
  purpose: string;
  keyPhrases: string[];
  dilemma: string;
  targetDate: string; // ISO date
}

export interface FinanceState {
  currentSavings: number;
  emergencyFundGoal: number;
  projectedRentalIncome: number;
  estimatedMonthlyCostAbroad: number;
  monthlySalary: number;
  currency: string;
  moneyMindset: string;
  extraIncomes: ExtraIncome[];
  stableIncomeGoal: number;
  stableIncomeSources: StableIncomeSource[];
  costOfLivingItems: CostOfLivingItem[];
}

export interface AppState {
  vision: VisionState;
  houseTargetDate: string; // fecha objetivo para dejar la casa lista
  houseMonthlySalary: number; // sueldo mensual (La Base, separado por ahora)
  houseTasks: HouseTask[];
  finances: FinanceState;
  procedures: DocumentProcedure[];
  skills: Skill[];
  jobLeads: JobLead[];
  destinations: Destination[];
  trainings: Training[];
  motivationalPhrases: MotivationalPhrase[];
}

export type TrainingStatus = 'Por hacer' | 'En curso' | 'Completada';

export interface Training {
  id: string;
  name: string;
  provider: string;
  status: TrainingStatus;
  url: string;
  notes: string;
}

export interface ExtraIncome {
  id: string;
  amount: number;
  source: string;
  date: string; // ISO yyyy-mm-dd
  notes: string;
  appliedToSavings: boolean;
}

export interface StableIncomeSource {
  id: string;
  name: string;
  amount: number;
}

export interface CostOfLivingItem {
  id: string;
  name: string;
  amount: number;
}

export interface MotivationalPhrase {
  id: string;
  text: string;
}

export type QuickCaptureKind =
  | 'house'
  | 'procedure'
  | 'skill'
  | 'jobLead'
  | 'destination'
  | 'training'
  | 'extraIncome'
  | 'phrase';

export interface QuickCapturePayload {
  kind: QuickCaptureKind;
  title: string;
}
