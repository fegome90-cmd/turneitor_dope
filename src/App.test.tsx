import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('App component integration', () => {
  it('renders header, config panel, and schedule results by default', () => {
    render(<App />);

    expect(screen.getByText('Turnadas Nocturnas')).toBeInTheDocument();
    expect(screen.getByText(/3 COLEGAS \/\/ 50% DESCANSO/i)).toBeInTheDocument();
    expect(screen.getByText('Turnadas Optimizadas')).toBeInTheDocument();
    expect(screen.getByText(/DOMINANT TIMELINE/i)).toBeInTheDocument();
  });

  it('opens and closes verification receipts modal', () => {
    render(<App />);

    const openGateBtn = screen.getByRole('button', { name: /UNIT GATE: PASS/i });
    fireEvent.click(openGateBtn);

    expect(screen.getByText(/VERIFICATION GATE \/\/ RECEIPTS/i)).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: /Cerrar Reporte/i });
    fireEvent.click(closeBtn);

    expect(screen.queryByText(/VERIFICATION GATE \/\/ RECEIPTS/i)).not.toBeInTheDocument();
  });

  it('handles invalid time range inputs gracefully with error message', () => {
    render(<App />);

    const startInput = screen.getByLabelText(/Inicio de Ventana/i);
    const endInput = screen.getByLabelText(/Término de Ventana/i);
    const submitBtn = screen.getByRole('button', { name: /Calcular Horarios/i });

    // Enter identical or invalid times (less than 4 minutes duration)
    fireEvent.change(startInput, { target: { value: '01:00' } });
    fireEvent.change(endInput, { target: { value: '01:02' } });
    fireEvent.click(submitBtn);

    expect(screen.getByRole('alert')).toHaveTextContent(/al menos 4 minutos/i);
  });

  it('handles non-Error throw exceptions in schedule calculator', async () => {
    const scheduler = await import('./scheduler');
    vi.spyOn(scheduler, 'buildSchedule').mockImplementationOnce(() => {
      throw 'String error exception';
    });

    render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent('Error de cálculo.');
  });
});
