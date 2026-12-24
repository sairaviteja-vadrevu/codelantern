import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/onest/wght.css'
import '@fontsource-variable/geist-mono/wght.css'
import './styles.css'
import './ui/algo.css'
import Shell from './Shell'
import Home from './pages/Home'
import StoryPage from './pages/StoryPage'
import InterviewPage from './pages/Interview'
import CheatSheet from './pages/CheatSheet'
import Deeper from './pages/Deeper'
import HopPage from './pages/HopPage'
import Algorithms from './pages/Algorithms'
import AlgoPage from './pages/AlgoPage'
import Patterns from './pages/Patterns'
import Glossary from './pages/Glossary'
import NotFound from './pages/NotFound'

// Coming back or reloading keeps your place. Arriving fresh starts at the top.
if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate') {
  try { sessionStorage.removeItem('react-router-scroll-positions') } catch { /* storage blocked */ }
}

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/story/:slug', element: <StoryPage /> },
      { path: '/interview', element: <InterviewPage /> },
      { path: '/cheatsheet', element: <CheatSheet /> },
      { path: '/deeper', element: <Deeper /> },
      { path: '/hop/:slug', element: <HopPage /> },
      { path: '/algorithms', element: <Algorithms /> },
      { path: '/algorithms/:slug', element: <AlgoPage /> },
      { path: '/patterns/:slug?', element: <Patterns /> },
      { path: '/glossary', element: <Glossary /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
