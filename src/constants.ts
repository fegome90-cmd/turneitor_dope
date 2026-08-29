/**
 * Constantes centralizadas de dominio, configuración temporal y tokens visuales.
 */

// --- 1. Reglas de Dominio y Matemáticas ---
export const TEAM_SIZE = 3;
export const REST_POLICY = 'half-window';
export const MINUTES_PER_DAY = 1440;
export const MINUTES_PER_HOUR = 60;
export const MAX_CLOCK_HOURS = 23;
export const MAX_CLOCK_MINUTES = 59;
export const MIN_SHIFT_DURATION_MINUTES = 4;

// --- 2. Valores Iniciales y Presets de Turnos ---
export const DEFAULT_START_TIME = '01:00';
export const DEFAULT_END_TIME = '06:00';

export interface PresetShiftWindow {
  label: string;
  start: string;
  end: string;
  tag: string;
}

export const PRESET_SHIFT_WINDOWS: PresetShiftWindow[] = [
  { label: '01:00 → 06:00', start: '01:00', end: '06:00', tag: '5h Wolfram' },
  { label: '01:00 → 07:00', start: '01:00', end: '07:00', tag: '6h Wolfram' },
  { label: '23:00 → 05:00', start: '23:00', end: '05:00', tag: '6h medianoche' },
  { label: '00:00 → 06:00', start: '00:00', end: '06:00', tag: '6h estándar' },
];

export interface QuickAdjustment {
  label: string;
  delta: number;
}

export const QUICK_ADJUSTMENTS: QuickAdjustment[] = [
  { label: '−30m', delta: -30 },
  { label: '−15m', delta: -15 },
  { label: '+15m', delta: 15 },
  { label: '+30m', delta: 30 },
];

// --- 3. Parámetros de UI y Tiempos de Animación/Feedback ---
export const COPY_FEEDBACK_DURATION_MS = 1800;
export const TIMELINE_MIN_TICKS = 4;
export const TIMELINE_MAX_TICKS = 8;
export const TIMELINE_GRID_SLICES = 6;

// --- 4. Paleta Visual Centralizada por Colega ---
export interface ColleagueTheme {
  id: number;
  label: string;
  dotClass: string;
  timelineBarClass: string;
  legendIndicatorClass: string;
  borderColorClass: string;
}

export const COLLEAGUE_THEMES: ColleagueTheme[] = [
  {
    id: 1,
    label: 'Colega 1',
    dotClass: 'bg-indigo-600',
    timelineBarClass: 'bg-indigo-600 text-white border border-indigo-700/30 hover:bg-indigo-700',
    legendIndicatorClass: 'bg-indigo-600',
    borderColorClass: 'border-l-indigo-600',
  },
  {
    id: 2,
    label: 'Colega 2',
    dotClass: 'bg-teal-600',
    timelineBarClass: 'bg-teal-600 text-white border border-teal-700/30 hover:bg-teal-700',
    legendIndicatorClass: 'bg-teal-600',
    borderColorClass: 'border-l-teal-600',
  },
  {
    id: 3,
    label: 'Colega 3',
    dotClass: 'bg-amber-600',
    timelineBarClass: 'bg-amber-600 text-white border border-amber-700/30 hover:bg-amber-700',
    legendIndicatorClass: 'bg-amber-600',
    borderColorClass: 'border-l-amber-600',
  },
];
