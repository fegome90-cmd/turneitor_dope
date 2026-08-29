import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { VerificationModal } from './VerificationModal';

describe('VerificationModal component', () => {
  it('does not render when isOpen is false', () => {
    const { container } = render(<VerificationModal isOpen={false} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders modal with test receipts and closes on button click', () => {
    const onClose = vi.fn();
    render(<VerificationModal isOpen={true} onClose={onClose} />);

    expect(screen.getByText(/VERIFICATION GATE \/\/ RECEIPTS/i)).toBeInTheDocument();
    expect(screen.getByText(/UNIT GATE: PASS/i)).toBeInTheDocument();
    expect(screen.getByText(/EJECUCIÓN DE SUITE TDD/i)).toBeInTheDocument();

    // Check Close buttons (header and footer)
    const closeButtons = screen.getAllByRole('button');
    fireEvent.click(closeButtons[0]);
    expect(onClose).toHaveBeenCalled();
  });
});
