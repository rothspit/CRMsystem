/**
 * GA4 helpers for the public site.
 * Measurement ID comes from NEXT_PUBLIC_GA_MEASUREMENT_ID (e.g. G-XXXXXXXX).
 * When unset, all calls are no-ops so local/dev stays quiet.
 */

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || ''

export function isAnalyticsEnabled(): boolean {
  return /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID)
}

type GtagArgs = [string, ...unknown[]]

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: GtagArgs) => void
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (typeof window === 'undefined') return
  if (!isAnalyticsEnabled() || typeof window.gtag !== 'function') return
  window.gtag('event', eventName, params)
}

/** Common CTA events used across the sticky bar and reserve modal. */
export function trackCta(action: string, detail?: Record<string, string | undefined>): void {
  trackEvent('cta_click', {
    cta_action: action,
    ...detail,
  })
}
