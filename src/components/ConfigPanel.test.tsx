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

  it('adjusts start and end times using Arrow keys and confirms with Enter', () => {
    const onTimeChange = vi.fn();
    render(<ConfigPanel {...defaultProps} onTimeChange={onTimeChange} />);

    const startInput = screen.getByLabelText(/Inicio de Ventana/i);
    const endInput = screen.getByLabelText(/Término de Ventana/i);

    // ArrowUp on start (01:00 -> 01:15)
    fireEvent.keyDown(startInput, { key: 'ArrowUp' });
    expect(onTimeChange).toHaveBeenCalledWith('01:15', '06:00');

    // ArrowDown on start (01:15 -> 01:00)
    fireEvent.keyDown(startInput, { key: 'ArrowDown' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Shift + ArrowUp on start (01:00 -> 01:30)
    fireEvent.keyDown(startInput, { key: 'ArrowUp', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:30', '06:00');

    // Shift + ArrowDown on start (01:30 -> 01:00)
    fireEvent.keyDown(startInput, { key: 'ArrowDown', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // ArrowRight on start (01:00 -> 01:15)
    fireEvent.keyDown(startInput, { key: 'ArrowRight' });
    expect(onTimeChange).toHaveBeenCalledWith('01:15', '06:00');

    // ArrowLeft on start (01:15 -> 01:00)
    fireEvent.keyDown(startInput, { key: 'ArrowLeft' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Shift + ArrowRight on start (01:00 -> 01:30)
    fireEvent.keyDown(startInput, { key: 'ArrowRight', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:30', '06:00');

    // Shift + ArrowLeft on start (01:30 -> 01:00)
    fireEvent.keyDown(startInput, { key: 'ArrowLeft', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // ArrowUp on end (06:00 -> 06:15)
    fireEvent.keyDown(endInput, { key: 'ArrowUp' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:15');

    // ArrowDown on end (06:15 -> 06:00)
    fireEvent.keyDown(endInput, { key: 'ArrowDown' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Shift + ArrowUp on end (06:00 -> 06:30)
    fireEvent.keyDown(endInput, { key: 'ArrowUp', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:30');

    // Shift + ArrowDown on end (06:30 -> 06:00)
    fireEvent.keyDown(endInput, { key: 'ArrowDown', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Shift + ArrowRight on end (06:00 -> 06:30)
    fireEvent.keyDown(endInput, { key: 'ArrowRight', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:30');

    // Shift + ArrowLeft on end (06:30 -> 06:00)
    fireEvent.keyDown(endInput, { key: 'ArrowLeft', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Non-arrow key
    fireEvent.keyDown(startInput, { key: 'KeyA' });

    // Enter confirms changes on startInput and endInput
    fireEvent.keyDown(startInput, { key: 'Enter' });
    fireEvent.keyDown(endInput, { key: 'Enter' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');
  });

  it('supports global keyboard navigation via window events', () => {
    const onTimeChange = vi.fn();
    render(<ConfigPanel {...defaultProps} onTimeChange={onTimeChange} />);

    // Global ArrowRight (adjusts start time from 01:00 -> 01:15)
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(onTimeChange).toHaveBeenCalledWith('01:15', '06:00');

    // Global ArrowLeft (adjusts start time from 01:15 -> 01:00)
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Global Shift + ArrowRight (adjusts start time by +30m: 01:00 -> 01:30)
    fireEvent.keyDown(window, { key: 'ArrowRight', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:30', '06:00');

    // Global Shift + ArrowLeft (adjusts start time by -30m: 01:30 -> 01:00)
    fireEvent.keyDown(window, { key: 'ArrowLeft', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Global ArrowUp (adjusts end time from 06:00 -> 06:15)
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:15');

    // Global ArrowDown (adjusts end time from 06:15 -> 06:00)
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Global Shift + ArrowUp (+30m: 06:00 -> 06:30)
    fireEvent.keyDown(window, { key: 'ArrowUp', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:30');

    // Global Shift + ArrowDown (-30m: 06:30 -> 06:00)
    fireEvent.keyDown(window, { key: 'ArrowDown', shiftKey: true });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');

    // Global Enter triggers recalculation
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onTimeChange).toHaveBeenCalledWith('01:00', '06:00');
  });

  it('ignores global shortcuts when typing inside other inputs', () => {
    const onTimeChange = vi.fn();
    render(
      <div>
        <input id="other-input" type="text" />
        <ConfigPanel {...defaultProps} onTimeChange={onTimeChange} />
      </div>
    );

    const otherInput = document.getElementById('other-input')!;
    otherInput.focus();

    fireEvent.keyDown(otherInput, { key: 'ArrowUp' });
    expect(onTimeChange).not.toHaveBeenCalled();
  });

  it('handles invalid time input gracefully during arrow key adjustments', () => {
    const onTimeChange = vi.fn();
    render(<ConfigPanel {...defaultProps} startTime="invalid" onTimeChange={onTimeChange} />);

    const startInput = screen.getByLabelText(/Inicio de Ventana/i);
    fireEvent.keyDown(startInput, { key: 'ArrowUp' });
    expect(onTimeChange).toHaveBeenCalledWith('invalid', '06:00');
  });
});
