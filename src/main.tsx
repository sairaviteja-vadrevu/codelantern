import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/onest/wght.css'
import '@fontsource-variable/geist-mono/wght.css'
import './styles.css'
import './ui/algo.css'
import { startApp } from './app'
import Shell from './Shell'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

// Coming back or reloading keeps your place. Arriving fresh starts at the top.
if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate') {
  try { sessionStorage.removeItem('react-router-scroll-positions') } catch { /* storage blocked */ }
}

// Each page is fetched when it is first opened, so the front page stays light
const page = (get: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await get()).default })
// After a new version goes online, an open tab may ask for a file that is gone. Reload to get the new one.
addEventListener('vite:preloadError', () => location.reload())

const router = createBrowserRouter([
  {
    element: <Shell />,
    hydrateFallbackElement: <></>,
    children: [
      { path: '/', element: <Home /> },
      { path: '/story/:slug', lazy: page(() => import('./pages/StoryPage')) },
      { path: '/project/:step?', lazy: page(() => import('./pages/Project')) },
      { path: '/path', lazy: page(() => import('./pages/Path')) },
      { path: '/interview', lazy: page(() => import('./pages/Interview')) },
      { path: '/me', lazy: page(() => import('./pages/Me')) },
      { path: '/cheatsheet', lazy: page(() => import('./pages/CheatSheet')) },
      { path: '/deeper', lazy: page(() => import('./pages/Deeper')) },
      { path: '/install', lazy: page(() => import('./pages/Install')) },
      { path: '/hop/:slug', lazy: page(() => import('./pages/Moved')) },
      { path: '/algorithms', lazy: page(() => import('./pages/Algorithms')) },
      { path: '/algorithms/:slug', lazy: page(() => import('./pages/AlgoPage')) },
      { path: '/patterns/:slug?', lazy: page(() => import('./pages/Moved')) },
      { path: '/glossary', lazy: page(() => import('./pages/Moved')) },
      { path: '*', element: <NotFound /> },
    ],
  },
])

startApp()
createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
