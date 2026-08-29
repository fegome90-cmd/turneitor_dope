import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import posthog from 'posthog-js';
import {
  initTelemetry,
  captureError,
  captureEvent,
  isTelemetryActive,
  resetTelemetryForTesting,
} from './telemetry';

vi.mock('posthog-js', () => ({
  default: {
    init: vi.fn(),
    capture: vi.fn(),
  },
}));

describe('Telemetry & PostHog Module', () => {
  beforeEach(() => {
    resetTelemetryForTesting();
    vi.clearAllMocks();
  });

  afterEach(() => {
    resetTelemetryForTesting();
  });

  it('initializes PostHog with API key and default host', () => {
    const initialized = initTelemetry({
      apiKey: 'test-posthog-key',
      enableDebug: true,
    });

    expect(initialized).toBe(true);
    expect(isTelemetryActive()).toBe(true);
    expect(posthog.init).toHaveBeenCalledWith(
      'test-posthog-key',
      expect.objectContaining({
        api_host: 'https://us.i.posthog.com',
        capture_pageview: true,
      })
    );
  });

  it('does not re-initialize if already initialized', () => {
    initTelemetry({ apiKey: 'key-1' });
    const secondCall = initTelemetry({ apiKey: 'key-2' });

    expect(secondCall).toBe(true);
    expect(posthog.init).toHaveBeenCalledTimes(1);
  });

  it('handles empty API key safely without initializing PostHog', () => {
    const initialized = initTelemetry({ apiKey: '' });
    expect(initialized).toBe(false);
    expect(isTelemetryActive()).toBe(false);
    expect(posthog.init).not.toHaveBeenCalled();
  });

  it('captures errors to PostHog when active', () => {
    initTelemetry({ apiKey: 'test-key' });

    const testError = new Error('Test crash');
    captureError(testError, { extraKey: 'value123' });

    expect(posthog.capture).toHaveBeenCalledWith(
      '$exception',
      expect.objectContaining({
        $exception_message: 'Test crash',
        $exception_type: 'Error',
        extraKey: 'value123',
      })
    );
  });

  it('captures string errors seamlessly', () => {
    initTelemetry({ apiKey: 'test-key' });

    captureError('String error message');

    expect(posthog.capture).toHaveBeenCalledWith(
      '$exception',
      expect.objectContaining({
        $exception_message: 'String error message',
      })
    );
  });

  it('captures custom events to PostHog', () => {
    initTelemetry({ apiKey: 'test-key' });

    captureEvent('shift_copied', { colleagueId: 2 });

    expect(posthog.capture).toHaveBeenCalledWith(
      'shift_copied',
      expect.objectContaining({
        colleagueId: 2,
      })
    );
  });

  it('handles errors gracefully in fallback mode when PostHog is not active', () => {
    expect(isTelemetryActive()).toBe(false);

    expect(() => {
      captureError(new Error('Local error without posthog'));
      captureEvent('test_event', { foo: 'bar' });
    }).not.toThrow();

    expect(posthog.capture).not.toHaveBeenCalled();
  });

  it('catches and logs errors thrown by posthog.capture or init', () => {
    vi.mocked(posthog.init).mockImplementationOnce(() => {
      throw new Error('Init failure');
    });

    const result = initTelemetry({ apiKey: 'faulty-key' });
    expect(result).toBe(false);
  });

  it('handles posthog.capture throwing inside captureError and captureEvent safely', () => {
    initTelemetry({ apiKey: 'test-key' });

    vi.mocked(posthog.capture).mockImplementationOnce(() => {
      throw new Error('Capture network failure');
    });

    expect(() => captureError(new Error('Test error'))).not.toThrow();

    vi.mocked(posthog.capture).mockImplementationOnce(() => {
      throw new Error('Capture event network failure');
    });

    expect(() => captureEvent('test_event', { key: 'val' })).not.toThrow();
  });

  it('supports custom loaded callback with debug mode', () => {
    const debugMock = vi.fn();
    vi.mocked(posthog.init).mockImplementationOnce(((_token: string, config?: { loaded?: (ph: { debug: () => void }) => void }) => {
      if (config?.loaded) {
        config.loaded({ debug: debugMock });
      }
      return {} as ReturnType<typeof posthog.init>;
    }) as unknown as typeof posthog.init);

    initTelemetry({ apiKey: 'debug-key', enableDebug: true });
    expect(debugMock).toHaveBeenCalled();
  });

  it('converts non-error objects into structured errors', () => {
    initTelemetry({ apiKey: 'test-key' });

    captureError({ code: 500, reason: 'internal' });

    expect(posthog.capture).toHaveBeenCalledWith(
      '$exception',
      expect.objectContaining({
        $exception_message: expect.stringContaining('"code":500'),
      })
    );
  });

  it('triggers captureError on global window error and unhandledrejection events', () => {
    initTelemetry({ apiKey: 'test-key' });

    const errorEvent = new ErrorEvent('error', {
      error: new Error('Uncaught browser error'),
      filename: 'main.js',
      lineno: 42,
      colno: 10,
    });
    window.dispatchEvent(errorEvent);

    expect(posthog.capture).toHaveBeenCalledWith(
      '$exception',
      expect.objectContaining({
        $exception_message: 'Uncaught browser error',
        filename: 'main.js',
        lineno: 42,
      })
    );

    const rejectionEvent = new CustomEvent('unhandledrejection', {
      detail: { reason: new Error('Promise reject reason') },
    });
    Object.defineProperty(rejectionEvent, 'reason', {
      value: new Error('Promise reject reason'),
    });
    window.dispatchEvent(rejectionEvent);

    expect(posthog.capture).toHaveBeenCalledWith(
      '$exception',
      expect.objectContaining({
        $exception_message: 'Promise reject reason',
        source: 'window.unhandledrejection',
      })
    );
  });
});
