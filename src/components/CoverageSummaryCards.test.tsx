import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CoverageSummaryCards } from './CoverageSummaryCards';
import { buildSchedule } from '../scheduler';

describe('CoverageSummaryCards component', () => {
  it('renders standard schedule metrics without triple rest warning', () => {
    const schedule = buildSchedule('01:00', '06:00');
    render(<CoverageSummaryCards schedule={schedule} />);

    expect(screen.getByText('Turnadas Optimizadas')).toBeInTheDocument();
    expect(screen.getByText('5 h')).toBeInTheDocument(); // total duration
    expect(screen.getAllByText('2 h 30 min').length).toBeGreaterThanOrEqual(1); // rest / awake
  });

  it('renders cross midnight label indicator when isCrossMidnight is true', () => {
    const schedule = buildSchedule('23:00', '05:00');
    render(<CoverageSummaryCards schedule={schedule} />);

    expect(screen.getByText('+1d')).toBeInTheDocument();
  });

  it('renders triple rest warning if schedule has triple rest', () => {
    const schedule = buildSchedule('01:00', '06:00');
    const modifiedSchedule = { ...schedule, hasTripleRest: true };
    render(<CoverageSummaryCards schedule={modifiedSchedule} />);

    expect(screen.getByText(/ALERTA: TRIPLE DESCANSO/i)).toBeInTheDocument();
  });
});
