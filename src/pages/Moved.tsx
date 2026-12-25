import { Navigate, useLocation, useParams } from 'react-router'
import { patterns } from '../data/patterns'

/** Old addresses from when lessons, patterns and the glossary had their own pages */
export default function Moved() {
  const { slug } = useParams(), { pathname, search, hash } = useLocation()
  const part: Record<string, string> = { '#code': '#examples', '#check': '#quiz', '#interview': '#interview' }
  const p = patterns.find((x) => x.slug === slug)
  const to = pathname.startsWith('/hop/') ? `/story/${slug}${search}${part[hash] ?? '#play'}`
    : p ? `/story/${p.topic}?problem=${p.slug}#problem`
    : pathname.startsWith('/glossary') ? '/cheatsheet' : '/deeper'
  return <Navigate to={to} replace />
}
