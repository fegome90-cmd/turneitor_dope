export const TEAM_SIZE = 3;
export const REST_POLICY = 'half-window';

export interface Shift {
  id: number;
  label: string;
  start: number; // absolute minutes from midnight of day 0
  end: number;   // absolute minutes
  startLabel: string; // HH:MM
  endLabel: string;   // HH:MM
  durationMinutes: number;
  colorTheme: 'primary' | 'info' | 'warning';
}

export interface CoverageSegment {
  start: number;
  end: number;
  durationMinutes: number;
  resting: number;
  awake: number;
  restingColegas: number[]; // IDs 1, 2, 3
  awakeColegas: number[];   // IDs 1, 2, 3
}

export interface ScheduleResult {
  startValue: string;
  endValue: string;
  startAbsolute: number;
  endAbsolute: number;
  totalMinutes: number;
  restMinutes: number;
  restRatio: number;
  minOneAwakeMinutes: number;
  twoAwakeMinutes: number;
  shifts: Shift[];
  coverageSegments: CoverageSegment[];
  hasTripleRest: boolean;
  minColleaguesAwake: number;
  isCrossMidnight: boolean;
}

export interface UnitTestResult {
  name: string;
  passed: boolean;
  details: string;
  expected?: string;
  actual?: string;
}
