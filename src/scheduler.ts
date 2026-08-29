import {
  TEAM_SIZE,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  MAX_CLOCK_HOURS,
  MAX_CLOCK_MINUTES,
  MIN_SHIFT_DURATION_MINUTES,
} from './constants';
import { Shift, CoverageSegment, ScheduleResult, UnitTestResult } from './types';

export type { Shift, CoverageSegment, ScheduleResult, UnitTestResult };
export { TEAM_SIZE };

export function parseClock(value: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(value?.trim() ?? '');
  if (!match) throw new Error('Hora inválida. Usa formato HH:MM (ej. 01:00).');
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > MAX_CLOCK_HOURS || minutes > MAX_CLOCK_MINUTES) {
    throw new Error(`Hora fuera de rango (00:00 a ${MAX_CLOCK_HOURS}:${MAX_CLOCK_MINUTES}).`);
  }
  return hours * MINUTES_PER_HOUR + minutes;
}

export function durationAcrossMidnight(startValue: string, endValue: string): number {
  const start = parseClock(startValue);
  let end = parseClock(endValue);
  if (end <= start) end += MINUTES_PER_DAY;
  return end - start;
}

export function formatClock(absoluteMinutes: number): string {
  const normalized = ((Math.round(absoluteMinutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(normalized / MINUTES_PER_HOUR);
  const minutes = normalized % MINUTES_PER_HOUR;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function formatDuration(totalMinutes: number): string {
  const minutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${String(rest).padStart(2, '0')} min`;
}

export function buildCoverageSegments(
  shifts: Shift[],
  startAbsolute: number,
  endAbsolute: number
): CoverageSegment[] {
  const points = new Set<number>([startAbsolute, endAbsolute]);
  for (const shift of shifts) {
    points.add(shift.start);
    points.add(shift.end);
  }
  const ordered = Array.from(points).sort((a, b) => a - b);
  const segments: CoverageSegment[] = [];
  const allIds = Array.from({ length: TEAM_SIZE }, (_, i) => i + 1);

  for (let i = 0; i < ordered.length - 1; i += 1) {
    const segStart = ordered[i];
    const segEnd = ordered[i + 1];
    if (segEnd <= segStart) continue;

    const restingShifts = shifts.filter((s) => s.start < segEnd && s.end > segStart);
    const restingIds = restingShifts.map((s) => s.id);
    const awakeIds = allIds.filter((id) => !restingIds.includes(id));

    segments.push({
      start: segStart,
      end: segEnd,
      durationMinutes: segEnd - segStart,
      resting: restingShifts.length,
      awake: TEAM_SIZE - restingShifts.length,
      restingColegas: restingIds,
      awakeColegas: awakeIds,
    });
  }
  return segments;
}

export function buildSchedule(startValue: string, endValue: string): ScheduleResult {
  const startAbsolute = parseClock(startValue);
  const totalMinutes = durationAcrossMidnight(startValue, endValue);
  const endAbsolute = startAbsolute + totalMinutes;

  if (totalMinutes < MIN_SHIFT_DURATION_MINUTES) {
    throw new Error(`La ventana de turno debe tener al menos ${MIN_SHIFT_DURATION_MINUTES} minutos.`);
  }

  // Working business policy: every colleague rests half the window
  const restMinutes = Math.floor(totalMinutes / 2);
  const lastOffset = totalMinutes - restMinutes;
  const middleOffset = Math.round(lastOffset / 2);
  const offsets = [0, middleOffset, lastOffset];

  const colorThemes: ('primary' | 'info' | 'warning')[] = ['primary', 'info', 'warning'];

  const shifts: Shift[] = offsets.map((offset, index) => {
    const start = startAbsolute + offset;
    const end = start + restMinutes;
    return {
      id: index + 1,
      label: `Colega ${index + 1}`,
      start,
      end,
      startLabel: formatClock(start),
      endLabel: formatClock(end),
      durationMinutes: restMinutes,
      colorTheme: colorThemes[index] || 'primary',
    };
  });

  const minOneAwakeMinutes = Math.max(0, TEAM_SIZE * restMinutes - totalMinutes);
  const twoAwakeMinutes = Math.max(0, 2 * totalMinutes - TEAM_SIZE * restMinutes);

  const coverageSegments = buildCoverageSegments(shifts, startAbsolute, endAbsolute);
  const hasTripleRest = coverageSegments.some((seg) => seg.resting >= 3);
  const minColleaguesAwake = Math.min(...coverageSegments.map((seg) => seg.awake));
  const isCrossMidnight = parseClock(endValue) <= parseClock(startValue);

  return {
    startValue,
    endValue,
    startAbsolute,
    endAbsolute,
    totalMinutes,
    restMinutes,
    restRatio: restMinutes / totalMinutes,
    minOneAwakeMinutes,
    twoAwakeMinutes,
    shifts,
    coverageSegments,
    hasTripleRest,
    minColleaguesAwake,
    isCrossMidnight,
  };
}

/**
 * Executes the 8 unit tests defined in the specification receipt.
 */
export function runUnitTests(): UnitTestResult[] {
  const results: UnitTestResult[] = [];

  // Test 1: parses HH:MM into minutes from midnight
  try {
    const t1 = parseClock('01:15') === 75 && parseClock('23:59') === 1439;
    results.push({
      name: '1. Parsea formato HH:MM en minutos absolutos',
      passed: t1,
      details: '01:15 = 75m, 23:59 = 1439m',
      expected: '75 & 1439',
      actual: `${parseClock('01:15')} & ${parseClock('23:59')}`,
    });
  } catch (e) {
    results.push({ name: '1. Parsea HH:MM', passed: false, details: String(e) });
  }

  // Test 2: computes same-night interval
  try {
    const dur = durationAcrossMidnight('01:00', '06:00');
    results.push({
      name: '2. Calcula intervalo dentro de la misma noche (01:00 a 06:00 = 300m)',
      passed: dur === 300,
      details: '300 minutos (5 horas)',
      expected: '300m',
      actual: `${dur}m`,
    });
  } catch (e) {
    results.push({ name: '2. Intervalo misma noche', passed: false, details: String(e) });
  }

  // Test 3: computes interval across midnight
  try {
    const dur = durationAcrossMidnight('23:00', '05:00');
    results.push({
      name: '3. Calcula intervalo que cruza medianoche (23:00 a 05:00 = 360m)',
      passed: dur === 360,
      details: '360 minutos (6 horas)',
      expected: '360m',
      actual: `${dur}m`,
    });
  } catch (e) {
    results.push({ name: '3. Cruce de medianoche', passed: false, details: String(e) });
  }

  // Test 4: reference schedule 01:00-06:00
  try {
    const res = buildSchedule('01:00', '06:00');
    const shiftsStr = res.shifts.map((s) => `${s.startLabel}–${s.endLabel}`).join(' / ');
    const expectedStr = '01:00–03:30 / 02:15–04:45 / 03:30–06:00';
    const passed =
      res.totalMinutes === 300 &&
      res.restMinutes === 150 &&
      shiftsStr === expectedStr &&
      res.minOneAwakeMinutes === 150 &&
      res.twoAwakeMinutes === 150;

    results.push({
      name: '4. Caso de referencia simétrico 01:00–06:00 (5h)',
      passed,
      details: `Turnadas: ${shiftsStr} | 1 en vigilia: 150m | 2 en vigilia: 150m`,
      expected: expectedStr,
      actual: shiftsStr,
    });
  } catch (e) {
    results.push({ name: '4. Referencia 01:00–06:00', passed: false, details: String(e) });
  }

  // Test 5: reference schedule 01:00-07:00
  try {
    const res = buildSchedule('01:00', '07:00');
    const shiftsStr = res.shifts.map((s) => `${s.startLabel}–${s.endLabel}`).join(' / ');
    const expectedStr = '01:00–04:00 / 02:30–05:30 / 04:00–07:00';
    const passed = shiftsStr === expectedStr && res.restMinutes === 180;

    results.push({
      name: '5. Caso de referencia 01:00–07:00 (6h)',
      passed,
      details: `Turnadas: ${shiftsStr} | 3h por colega`,
      expected: expectedStr,
      actual: shiftsStr,
    });
  } catch (e) {
    results.push({ name: '5. Referencia 01:00–07:00', passed: false, details: String(e) });
  }

  // Test 6: odd total duration preservation
  try {
    const res = buildSchedule('01:00', '06:01');
    const all150 = res.shifts.every((s) => s.durationMinutes === 150);
    const passed = res.totalMinutes === 301 && res.restMinutes === 150 && all150;

    results.push({
      name: '6. Preserva descanso equitativo en duraciones impares (01:00–06:01 = 301m)',
      passed,
      details: 'Cada colega descansa exactamente 150 minutos (floor a minutos enteros)',
      expected: '150m para cada colega',
      actual: `${res.shifts.map((s) => s.durationMinutes).join(', ')}m`,
    });
  } catch (e) {
    results.push({ name: '6. Duraciones impares', passed: false, details: String(e) });
  }

  // Test 7: no triple rest in coverage segments
  try {
    const res = buildSchedule('01:00', '06:00');
    const segments = res.coverageSegments;
    const noTriple = segments.every((s) => s.resting <= 2);
    const oneAwakeTotal = segments
      .filter((s) => s.awake === 1)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    const passed = noTriple && oneAwakeTotal === 150;

    results.push({
      name: '7. Cobertura: jamás hay 3 descansando al mismo tiempo (Sin triple descanso)',
      passed,
      details: `Máx descanso simultáneo: ${Math.max(...segments.map((s) => s.resting))} colegas | Tiempo con 1 en vigilia: ${oneAwakeTotal}m`,
      expected: 'resting <= 2 & oneAwake = 150m',
      actual: `resting <= ${Math.max(...segments.map((s) => s.resting))}, oneAwake = ${oneAwakeTotal}m`,
    });
  } catch (e) {
    results.push({ name: '7. Sin triple descanso', passed: false, details: String(e) });
  }

  // Test 8: format absolute minutes across midnight
  try {
    const clock = formatClock(25 * 60 + 30); // 01:30 next day
    const passed = clock === '01:30';

    results.push({
      name: '8. Formateo de reloj en rollover de medianoche (1530 min -> 01:30)',
      passed,
      details: 'Normaliza minutos superiores a 1440 al reloj de 24 horas',
      expected: '01:30',
      actual: clock,
    });
  } catch (e) {
    results.push({ name: '8. Rollover medianoche', passed: false, details: String(e) });
  }

  return results;
}
