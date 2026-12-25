/** The site as an app: installing it, working without a connection, and moving to a new version. */
import { useSyncExternalStore } from 'react'

type Offer = Event & { prompt: () => Promise<{ outcome: string }> }
type App = { /** Chrome and Edge let a button install it */ offer: Offer | null; /** a new version is waiting */ fresh: boolean; /** opened from its own icon */ installed: boolean }

let app: App = { offer: null, fresh: false, installed: false }
const heard = new Set<() => void>()
const set = (a: Partial<App>) => { app = { ...app, ...a }; heard.forEach((f) => f()) }
export const useApp = () => useSyncExternalStore((f) => { heard.add(f); return () => heard.delete(f) }, () => app)

let waiting: ServiceWorker | null = null

export function startApp() {
  const own = matchMedia('(display-mode: standalone)')
  const look = () => {
    const installed = own.matches || (navigator as { standalone?: boolean }).standalone === true
    set({ installed })
    // Ask the browser not to clear the progress when it needs room
    if (installed) navigator.storage?.persist?.().catch(() => {})
  }
  look()
  own.addEventListener('change', look)
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); set({ offer: e as Offer }) })
  addEventListener('appinstalled', () => set({ offer: null }))

  // While developing, saved files would hide every change
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  let had = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) location.reload(); had = true })
  addEventListener('load', async () => {
    const reg = await navigator.serviceWorker.register('/sw.js').catch(() => null)
    if (!reg) return
    const ready = (w: ServiceWorker | null) => { if (w && navigator.serviceWorker.controller) { waiting = w; set({ fresh: true }) } }
    ready(reg.waiting)
    reg.addEventListener('updatefound', () => {
      const w = reg.installing
      w?.addEventListener('statechange', () => { if (w.state === 'installed') ready(w) })
    })
    // An installed app can stay open for days
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}) })
  })
}

export const install = async () => { const { offer } = app; set({ offer: null }); await offer?.prompt() }
export const update = () => waiting?.postMessage('update')

/** Are Python and PostgreSQL saved on this device? With `get`, save them. Null when nothing can be saved here. */
export async function heavy(get = false): Promise<boolean | null> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return null
  const reg = await navigator.serviceWorker.ready
  return new Promise((done) => {
    const { port1, port2 } = new MessageChannel()
    port1.onmessage = (e) => done(e.data)
    reg.active!.postMessage(get ? 'heavy' : 'heavy?', [port2])
  })
}
