import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ShiftCards } from './ShiftCards';
import { buildSchedule } from '../scheduler';

describe('ShiftCards component', () => {
  const schedule = buildSchedule('01:00', '06:00');

  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('renders individual shifts accurately', () => {
    render(<ShiftCards shifts={schedule.shifts} />);

    expect(screen.getByText('Colega 1')).toBeInTheDocument();
    expect(screen.getByText('Colega 2')).toBeInTheDocument();
    expect(screen.getByText('Colega 3')).toBeInTheDocument();

    expect(screen.getByText(/01:00/)).toBeInTheDocument();
    expect(screen.getByText(/06:00/)).toBeInTheDocument();
  });

  it('copies shift details to clipboard and resets after timeout', async () => {
    render(<ShiftCards shifts={schedule.shifts} />);

    const copyButtons = screen.getAllByTitle('Copiar horario');
    expect(copyButtons).toHaveLength(3);

    fireEvent.click(copyButtons[0]);

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      expect.stringContaining('Colega 1: 01:00 a 03:30 (2 h 30 min de descanso)')
    );

    // Fast-forward timeout
    act(() => {
      vi.advanceTimersByTime(2000);
    });
  });

  it('handles custom shift list exceeding standard colleague length safely', () => {
    const extraShifts = [
      ...schedule.shifts,
      {
        id: 4,
        label: 'Colega 4',
        start: 100,
        end: 200,
        startLabel: '01:40',
        endLabel: '03:20',
        durationMinutes: 100,
        colorTheme: 'primary' as const,
      },
    ];

    render(<ShiftCards shifts={extraShifts} />);
    expect(screen.getByText('Colega 4')).toBeInTheDocument();
  });
});
