// Google Analytics 4 (property "ForgeSystems Website"). The measurement ID is
// public by design. VITE_GA_MEASUREMENT_ID overrides it if set.

declare global {
  interface Window {
    dataLayer: unknown[]
    gtag: (...args: unknown[]) => void
  }
}

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-B1K9SGSSKH'

// Only count visits on the real site, not localhost or Vercel preview URLs.
function isProductionHost() {
  const host = window.location.hostname
  return host === 'theforgesystems.com' || host.endsWith('.theforgesystems.com')
}

export function initAnalytics() {
  if (typeof window === 'undefined' || !GA_ID || !isProductionHost()) return

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', GA_ID)

  trackContactClicks()
}

function track(event: string, params: Record<string, string>) {
  if (window.gtag) window.gtag('event', event, params)
}

// One listener for the whole page: counts clicks on booking and email links
// as leads, so they can be marked as key events (conversions) in GA4.
function trackContactClicks() {
  document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest?.('a')
    if (!link) return
    const href = link.getAttribute('href') ?? ''
    const label = (link.textContent ?? '').trim().slice(0, 60)
    if (href.includes('wa.me') || href.includes('calendly.com') || href.includes('cal.com')) {
      track('generate_lead', { method: 'book_call', link_text: label })
    } else if (href.startsWith('mailto:')) {
      track('generate_lead', { method: 'email', link_text: label })
    }
  })
}
