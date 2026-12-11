type EventPayload = Record<string, string | number | boolean>;

type AnalyticsSender = (name: string, data?: EventPayload) => void;

let analyticsSender: AnalyticsSender | null = null;

/**
 * Registers the runtime analytics transport (wired from main/App with @vercel/analytics).
 */
export function registerAnalyticsSender(sender: AnalyticsSender) {
  analyticsSender = sender;
}

/**
 * Tracks a portfolio conversion or interaction event safely without throwing
 * if analytics is unavailable or blocked by a browser extension.
 */
export function trackEvent(name: string, data?: EventPayload) {
  try {
    analyticsSender?.(name, data);
  } catch {
    // Never let telemetry failures disrupt user interactions.
  }
}
