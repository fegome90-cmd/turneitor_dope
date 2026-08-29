import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { TurnadasIcon } from './TurnadasIcon';

describe('TurnadasIcon component', () => {
  it('renders svg with default class and accessibility label', () => {
    const { container } = render(<TurnadasIcon />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('aria-label', 'Ícono Turnadas nocturnas');
    expect(svg).toHaveClass('w-9', 'h-9');
  });

  it('accepts custom className', () => {
    const { container } = render(<TurnadasIcon className="w-12 h-12 custom-class" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('w-12', 'h-12', 'custom-class');
  });
});
