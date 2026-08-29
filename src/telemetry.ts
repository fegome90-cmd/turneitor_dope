import posthog from 'posthog-js';

export interface TelemetryConfig {
  apiKey?: string;
  apiHost?: string;
  enableDebug?: boolean;
}

let isInitialized = false;
let globalHandlersAttached = false;

export function initTelemetry(config?: TelemetryConfig): boolean {
  if (isInitialized) {
    return true;
  }

  const env =
    typeof import.meta !== 'undefined'
      ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      : undefined;

  const apiKey =
    config?.apiKey ||
    env?.VITE_POSTHOG_KEY ||
    '';

  const apiHost =
    config?.apiHost ||
    env?.VITE_POSTHOG_HOST ||
    'https://us.i.posthog.com';

  if (apiKey && apiKey.trim() !== '') {
    try {
      posthog.init(apiKey.trim(), {
        api_host: apiHost.trim(),
        autocapture: false,
        capture_pageview: true,
        capture_pageleave: true,
        disable_session_recording: false,
        persistence: 'localStorage+cookie',
        loaded: (ph) => {
          if (config?.enableDebug) {
            ph.debug();
          }
        },
      });
      isInitialized = true;
    } catch (err) {
      console.warn('[Telemetry] Error initializing PostHog:', err);
    }
  }

  // Attach global uncaught error and rejection handlers once
  if (!globalHandlersAttached && typeof window !== 'undefined') {
    window.addEventListener('error', (event) => {
      captureError(event.error || event.message, {
        source: 'window.onerror',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      captureError(event.reason || 'Unhandled Promise Rejection', {
        source: 'window.unhandledrejection',
      });
    });

    globalHandlersAttached = true;
  }

  return isInitialized;
}

export function isTelemetryActive(): boolean {
  return isInitialized;
}

export function captureError(
  error: unknown,
  extraProperties?: Record<string, unknown>
): void {
  const errorObj =
    error instanceof Error
      ? error
      : new Error(typeof error === 'string' ? error : JSON.stringify(error));

  const payload = {
    $exception_message: errorObj.message,
    $exception_type: errorObj.name,
    $exception_stack_trace_raw: errorObj.stack,
    timestamp: new Date().toISOString(),
    url: typeof window !== 'undefined' ? window.location.href : '',
    ...extraProperties,
  };

  if (isInitialized) {
    try {
      posthog.capture('$exception', payload);
    } catch (err) {
      console.warn('[Telemetry] Failed to capture error to PostHog:', err);
    }
  } else {
    // Graceful fallback for local development or when PostHog key is unconfigured
    if (process.env.NODE_ENV !== 'test') {
      console.warn('[Telemetry:Fallback] Error captured:', payload);
    }
  }
}

export function captureEvent(
  eventName: string,
  properties?: Record<string, unknown>
): void {
  const payload = {
    timestamp: new Date().toISOString(),
    ...properties,
  };

  if (isInitialized) {
    try {
      posthog.capture(eventName, payload);
    } catch (err) {
      console.warn(`[Telemetry] Failed to capture event "${eventName}":`, err);
    }
  } else {
    if (process.env.NODE_ENV !== 'test') {
      console.debug(`[Telemetry:Fallback] Event "${eventName}":`, payload);
    }
  }
}

export function resetTelemetryForTesting(): void {
  isInitialized = false;
  globalHandlersAttached = false;
}
