import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TimelineView } from './TimelineView';
import { buildSchedule } from '../scheduler';

describe('TimelineView component', () => {
  const schedule = buildSchedule('01:00', '06:00');

  it('renders shift bars, labels, and coverage track', () => {
    render(<TimelineView schedule={schedule} />);

    expect(screen.getByText(/DOMINANT TIMELINE/i)).toBeInTheDocument();
    expect(screen.getByText(/COBERTURA DE VIGILIA ACTIVA/i)).toBeInTheDocument();

    // Check colleague rows and legend indicators (multiple occurrences exist)
    expect(screen.getAllByText(/Colega 1/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Colega 2/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Colega 3/i).length).toBeGreaterThan(0);

    // Check coverage breakdown
    expect(screen.getByText(/2 en vigilia:/i)).toBeInTheDocument();
    expect(screen.getByText(/1 en vigilia:/i)).toBeInTheDocument();
  });

  it('interacts with mouse move to show scrubber info and mouse leave to hide', () => {
    const { container } = render(<TimelineView schedule={schedule} />);

    const trackContainer = container.querySelector('#timeline-interactive-tracks');
    expect(trackContainer).toBeInTheDocument();

    if (trackContainer) {
      trackContainer.getBoundingClientRect = () => ({
        left: 0,
        top: 0,
        right: 1000,
        bottom: 200,
        width: 1000,
        height: 200,
        x: 0,
        y: 0,
        toJSON: () => {},
      });

      // Hover at 50% (should be ~03:30)
      fireEvent.mouseMove(trackContainer, { clientX: 500 });
      expect(screen.getByText(/Minuto/i)).toBeInTheDocument();

      // Mouse leave
      fireEvent.mouseLeave(trackContainer);
      expect(screen.queryByText(/Minuto/i)).not.toBeInTheDocument();
    }
  });

  it('handles edge case when moving mouse without container ref safely', () => {
    const { container } = render(<TimelineView schedule={schedule} />);
    const trackContainer = container.querySelector('#timeline-interactive-tracks');
    if (trackContainer) {
      fireEvent.mouseMove(trackContainer, { clientX: 0 });
      expect(screen.getByText(/Minuto/i)).toBeInTheDocument();
    }
  });

  it('renders custom coverage segments with different awake counts', () => {
    const customSchedule = {
      ...schedule,
      coverageSegments: [
        {
          start: 60,
          end: 120,
          durationMinutes: 60,
          resting: 0,
          awake: 3,
          awakeColegas: [1, 2, 3],
          restingColegas: [],
        },
      ],
    };
    render(<TimelineView schedule={customSchedule} />);
    expect(screen.getByText(/3 vigilia/i)).toBeInTheDocument();
  });
});
