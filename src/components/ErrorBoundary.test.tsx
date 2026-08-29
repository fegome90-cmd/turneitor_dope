import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';
import * as telemetry from '../telemetry';

const ThrowingComponent = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) {
    throw new Error('Crash from child component');
  }
  return <div>Component rendered successfully</div>;
};

describe('ErrorBoundary Component', () => {
  beforeEach(() => {
    vi.spyOn(telemetry, 'captureError').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('renders children normally when no error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowingComponent shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Component rendered successfully')).toBeInTheDocument();
  });

  it('catches render errors, displays fallback UI, and triggers telemetry captureError', () => {
    render(
      <ErrorBoundary>
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Algo salió mal')).toBeInTheDocument();
    expect(screen.getByText('Crash from child component')).toBeInTheDocument();
    expect(telemetry.captureError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        boundary: 'ErrorBoundary',
      })
    );
  });

  it('renders custom fallback when provided', () => {
    render(
      <ErrorBoundary fallback={<div>Custom Error Screen</div>}>
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom Error Screen')).toBeInTheDocument();
  });

  it('resets state when Reintentar button is clicked', () => {
    let hasFailed = true;

    const DynamicComponent = () => {
      if (hasFailed) {
        throw new Error('Initial dynamic failure');
      }
      return <div>Component recovered successfully</div>;
    };

    render(
      <ErrorBoundary>
        <DynamicComponent />
      </ErrorBoundary>
    );

    expect(screen.getByText('Algo salió mal')).toBeInTheDocument();

    // Fix the underlying issue, then click retry
    hasFailed = false;
    const retryBtn = screen.getByRole('button', { name: /Reintentar/i });
    fireEvent.click(retryBtn);

    expect(screen.getByText('Component recovered successfully')).toBeInTheDocument();
  });

  it('triggers window.location.reload when Recargar is clicked', () => {
    const reloadSpy = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { reload: reloadSpy },
    });

    render(
      <ErrorBoundary>
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    const reloadBtn = screen.getByRole('button', { name: /Recargar/i });
    fireEvent.click(reloadBtn);

    expect(reloadSpy).toHaveBeenCalled();
  });

  it('renders default error fallback text when error has no message', () => {
    const NoMessageComponent = () => {
      const err = new Error();
      err.message = '';
      throw err;
    };

    render(
      <ErrorBoundary>
        <NoMessageComponent />
      </ErrorBoundary>
    );

    expect(screen.getByText('Error inesperado en la aplicación')).toBeInTheDocument();
  });
});
