import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfigPanel } from './ConfigPanel';

describe('ConfigPanel component', () => {
  const defaultProps = {
    startTime: '01:00',
    endTime: '06:00',
    onTimeChange: vi.fn(),
    errorMessage: null,
  };

  it('renders inputs, buttons, and static rules correctly', () => {
    render(<ConfigPanel {...defaultProps} />);

    expect(screen.getByLabelText(/Inicio de Ventana/i)).toHaveValue('01:00');
    expect(screen.getByLabelText(/Término de Ventana/i)).toHaveValue('06:00');
    expect(screen.getByRole('button', { name: /Calcular Horarios/i })).toBeInTheDocument();
    expect(screen.getByText(/3 colegas/i)).toBeInTheDocument();
  });

  it('submits form with entered values', () => {
    const onTimeChange = vi.fn();
    render(<ConfigPanel {...defaultProps} onTimeChange={onTimeChange} />);

    const startInput = screen.getByLabelText(/Inicio de Ventana/i);
    const endInput = screen.getByLabelText(/Término de Ventana/i);
    const submitBtn = screen.getByRole('button', { name: /Calcular Horarios/i });

    fireEvent.change(startInput, { target: { value: '00:00' } });
    fireEvent.change(endInput, { target: { value: '08:00' } });
    fireEvent.click(submitBtn);

    expect(onTimeChange).toHaveBeenCalledWith('00:00', '08:00');
  });

  it('handles quick adjustment buttons', () => {
    const onTimeChange = vi.fn();
    render(<ConfigPanel {...defaultProps} onTimeChange={onTimeChange} />);

    const plus15Btn = screen.getByRole('button', { name: /\+15m/i });
    fireEvent.click(plus15Btn);

    // 06:00 + 15 min = 06:15
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:15');
  });

  it('handles quick adjustments when end time is invalid without throwing', () => {
    const onTimeChange = vi.fn();
    render(<ConfigPanel {...defaultProps} endTime="invalid" onTimeChange={onTimeChange} />);

    const minus30Btn = screen.getByRole('button', { name: /−30m/i });
    fireEvent.click(minus30Btn);
    // When invalid, it shouldn't call onTimeChange
    expect(onTimeChange).not.toHaveBeenCalled();
  });

  it('handles preset window selection', () => {
    const onTimeChange = vi.fn();
    render(<ConfigPanel {...defaultProps} onTimeChange={onTimeChange} />);

    const presetBtn = screen.getByRole('button', { name: /23:00 → 05:00/i });
    fireEvent.click(presetBtn);

    expect(onTimeChange).toHaveBeenCalledWith('23:00', '05:00');
  });

  it('displays error alert when errorMessage is passed', () => {
    render(<ConfigPanel {...defaultProps} errorMessage="Ventana inválida" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Ventana inválida');
  });
});
