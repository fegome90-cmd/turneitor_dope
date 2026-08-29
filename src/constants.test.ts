import { describe, it, expect } from 'vitest';
import {
  TEAM_SIZE,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  MAX_CLOCK_HOURS,
  MAX_CLOCK_MINUTES,
  MIN_SHIFT_DURATION_MINUTES,
  DEFAULT_START_TIME,
  DEFAULT_END_TIME,
  PRESET_SHIFT_WINDOWS,
  QUICK_ADJUSTMENTS,
  COPY_FEEDBACK_DURATION_MS,
  COLLEAGUE_THEMES,
} from './constants';

describe('constants definitions', () => {
  it('has consistent domain constants', () => {
    expect(TEAM_SIZE).toBe(3);
    expect(MINUTES_PER_DAY).toBe(1440);
    expect(MINUTES_PER_HOUR).toBe(60);
    expect(MAX_CLOCK_HOURS).toBe(23);
    expect(MAX_CLOCK_MINUTES).toBe(59);
    expect(MIN_SHIFT_DURATION_MINUTES).toBe(4);
    expect(DEFAULT_START_TIME).toBe('01:00');
    expect(DEFAULT_END_TIME).toBe('06:00');
    expect(COPY_FEEDBACK_DURATION_MS).toBe(1800);
  });

  it('has valid preset shift windows', () => {
    expect(PRESET_SHIFT_WINDOWS.length).toBeGreaterThan(0);
    for (const preset of PRESET_SHIFT_WINDOWS) {
      expect(preset.start).toMatch(/^\d{2}:\d{2}$/);
      expect(preset.end).toMatch(/^\d{2}:\d{2}$/);
      expect(preset.label).toBeDefined();
      expect(preset.tag).toBeDefined();
    }
  });

  it('has valid quick adjustments', () => {
    expect(QUICK_ADJUSTMENTS.length).toBe(4);
    for (const adj of QUICK_ADJUSTMENTS) {
      expect(typeof adj.delta).toBe('number');
      expect(adj.label).toBeDefined();
    }
  });

  it('has colleague themes matching team size', () => {
    expect(COLLEAGUE_THEMES).toHaveLength(TEAM_SIZE);
    COLLEAGUE_THEMES.forEach((theme, idx) => {
      expect(theme.id).toBe(idx + 1);
      expect(theme.label).toBe(`Colega ${idx + 1}`);
      expect(theme.dotClass).toBeDefined();
      expect(theme.timelineBarClass).toBeDefined();
      expect(theme.legendIndicatorClass).toBeDefined();
      expect(theme.borderColorClass).toBeDefined();
    });
  });
});
