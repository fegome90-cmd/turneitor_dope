import { describe, it, expect } from 'vitest';
import {
  parseClock,
  durationAcrossMidnight,
  formatClock,
  formatDuration,
  buildCoverageSegments,
  buildSchedule,
  runUnitTests,
  TEAM_SIZE,
} from './scheduler';

describe('scheduler module', () => {
  describe('parseClock', () => {
    it('parses valid 24h clock string into total minutes', () => {
      expect(parseClock('00:00')).toBe(0);
      expect(parseClock('01:30')).toBe(90);
      expect(parseClock('12:00')).toBe(720);
      expect(parseClock('23:59')).toBe(1439);
    });

    it('throws on invalid format', () => {
      expect(() => parseClock('invalid')).toThrow('Hora inválida');
      expect(() => parseClock('1:00')).toThrow('Hora inválida');
      expect(() => parseClock('25:00')).toThrow('Hora fuera de rango');
      expect(() => parseClock('12:60')).toThrow('Hora fuera de rango');
      expect(() => parseClock('')).toThrow('Hora inválida');
    });
  });

  describe('durationAcrossMidnight', () => {
    it('calculates duration within the same day', () => {
      expect(durationAcrossMidnight('01:00', '06:00')).toBe(300);
      expect(durationAcrossMidnight('08:00', '12:30')).toBe(270);
    });

    it('calculates duration crossing midnight', () => {
      expect(durationAcrossMidnight('23:00', '05:00')).toBe(360);
      expect(durationAcrossMidnight('22:00', '02:00')).toBe(240);
      expect(durationAcrossMidnight('23:30', '00:30')).toBe(60);
    });

    it('handles exact 24 hour wrap when end <= start', () => {
      expect(durationAcrossMidnight('06:00', '06:00')).toBe(1440);
    });
  });

  describe('formatClock', () => {
    it('formats minutes into HH:MM string', () => {
      expect(formatClock(0)).toBe('00:00');
      expect(formatClock(65)).toBe('01:05');
      expect(formatClock(1439)).toBe('23:59');
    });

    it('normalizes minutes over 24h or negative minutes', () => {
      expect(formatClock(1440)).toBe('00:00');
      expect(formatClock(1500)).toBe('01:00');
      expect(formatClock(-60)).toBe('23:00');
    });
  });

  describe('formatDuration', () => {
    it('formats durations nicely', () => {
      expect(formatDuration(0)).toBe('0 min');
      expect(formatDuration(45)).toBe('45 min');
      expect(formatDuration(120)).toBe('2 h');
      expect(formatDuration(150)).toBe('2 h 30 min');
      expect(formatDuration(-10)).toBe('0 min');
    });
  });

  describe('buildSchedule', () => {
    it('calculates 5-hour window correctly (01:00 to 06:00)', () => {
      const schedule = buildSchedule('01:00', '06:00');
      expect(schedule.totalMinutes).toBe(300);
      expect(schedule.restMinutes).toBe(150);
      expect(schedule.minOneAwakeMinutes).toBe(150);
      expect(schedule.twoAwakeMinutes).toBe(150);
      expect(schedule.hasTripleRest).toBe(false);
      expect(schedule.shifts).toHaveLength(TEAM_SIZE);

      // Colleague 1: 01:00 - 03:30
      expect(schedule.shifts[0].startLabel).toBe('01:00');
      expect(schedule.shifts[0].endLabel).toBe('03:30');
      expect(schedule.shifts[0].durationMinutes).toBe(150);

      // Colleague 2: 02:15 - 04:45
      expect(schedule.shifts[1].startLabel).toBe('02:15');
      expect(schedule.shifts[1].endLabel).toBe('04:45');
      expect(schedule.shifts[1].durationMinutes).toBe(150);

      // Colleague 3: 03:30 - 06:00
      expect(schedule.shifts[2].startLabel).toBe('03:30');
      expect(schedule.shifts[2].endLabel).toBe('06:00');
      expect(schedule.shifts[2].durationMinutes).toBe(150);
    });

    it('calculates 6-hour window correctly (01:00 to 07:00)', () => {
      const schedule = buildSchedule('01:00', '07:00');
      expect(schedule.totalMinutes).toBe(360);
      expect(schedule.restMinutes).toBe(180);
      expect(schedule.shifts[0].startLabel).toBe('01:00');
      expect(schedule.shifts[0].endLabel).toBe('04:00');
      expect(schedule.shifts[1].startLabel).toBe('02:30');
      expect(schedule.shifts[1].endLabel).toBe('05:30');
      expect(schedule.shifts[2].startLabel).toBe('04:00');
      expect(schedule.shifts[2].endLabel).toBe('07:00');
    });

    it('calculates midnight-crossing window correctly (23:00 to 05:00)', () => {
      const schedule = buildSchedule('23:00', '05:00');
      expect(schedule.totalMinutes).toBe(360);
      expect(schedule.restMinutes).toBe(180);
      expect(schedule.isCrossMidnight).toBe(true);
      expect(schedule.shifts[0].startLabel).toBe('23:00');
      expect(schedule.shifts[0].endLabel).toBe('02:00');
      expect(schedule.shifts[2].startLabel).toBe('02:00');
      expect(schedule.shifts[2].endLabel).toBe('05:00');
    });

    it('throws error if window is under minimum duration', () => {
      expect(() => buildSchedule('01:00', '01:02')).toThrow('al menos 4 minutos');
    });
  });

  describe('buildCoverageSegments', () => {
    it('calculates non-overlapping and overlapping coverage segments accurately', () => {
      const schedule = buildSchedule('01:00', '06:00');
      const segments = buildCoverageSegments(schedule.shifts, schedule.startAbsolute, schedule.endAbsolute);
      expect(segments.length).toBeGreaterThan(0);
      for (const seg of segments) {
        expect(seg.awake + seg.resting).toBe(TEAM_SIZE);
        expect(seg.awake).toBeGreaterThanOrEqual(1);
      }
    });

    it('handles empty shifts gracefully', () => {
      const segments = buildCoverageSegments([], 60, 360);
      expect(segments).toHaveLength(1);
      expect(segments[0].awake).toBe(TEAM_SIZE);
      expect(segments[0].resting).toBe(0);
    });
  });

  describe('runUnitTests', () => {
    it('runs full internal test suite and returns all passed tests', () => {
      const results = runUnitTests();
      expect(results.length).toBe(8);
      const allPassed = results.every((r) => r.passed);
      expect(allPassed).toBe(true);
    });
  });
});
