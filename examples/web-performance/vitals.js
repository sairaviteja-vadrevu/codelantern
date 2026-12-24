import { onCLS, onINP, onLCP } from 'web-vitals'

// Real people, real phones, real networks. Your laptop is too fast.
export function report({ name, value, rating }) {
  const body = JSON.stringify({
    name,                          // LCP, INP or CLS
    value: Math.round(value * 1000) / 1000,
    rating,                        // good, needs-improvement or poor
    page: location.pathname,
  })
  // sendBeacon still works while the page is closing
  navigator.sendBeacon('/api/vitals', body)
}

onLCP(report)
onINP(report)
onCLS(report)
