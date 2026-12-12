import {
  Compass,
  Home,
  Wallet,
  FileCheck,
  Briefcase,
  MapPinned,
  type LucideIcon,
} from 'lucide-react';
import type { SectionId } from '../types';

export interface NavItem {
  id: SectionId;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Norte',
    shortLabel: 'Norte',
    icon: Compass,
    description: 'Visión, resumen y próximos pasos',
  },
  {
    id: 'house',
    label: 'La Base',
    shortLabel: 'Casa',
    icon: Home,
    description: 'Proyecto casa y alquiler',
  },
  {
    id: 'finances',
    label: 'Finanzas',
    shortLabel: 'Finanzas',
    icon: Wallet,
    description: 'Ahorro, metas y runway',
  },
  {
    id: 'procedures',
    label: 'Trámites',
    shortLabel: 'Trámites',
    icon: FileCheck,
    description: 'Documentación y fechas clave',
  },
  {
    id: 'career',
    label: 'Radar Laboral',
    shortLabel: 'Radar',
    icon: Briefcase,
    description: 'Habilidades y oportunidades',
  },
  {
    id: 'destinations',
    label: 'Destinos',
    shortLabel: 'Destinos',
    icon: MapPinned,
    description: 'Mapa de deseos y posibles bases',
  },
];
