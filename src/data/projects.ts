/** Both guided projects. Slugs of steps are unique across them, so /project/<slug> always finds its project. */
import { documents, tellDocuments } from './documents'
import { project, tell, type Step } from './project'

export type Project = { slug: string; /** folder in /examples */ folder: string; name: string; build: string; line: string; tools: string; steps: Step[]; tell: string[] }
export const projects: Project[] = [
  { slug: 'links', folder: 'shortener', name: 'Link shortener', build: 'Build a link shortener in Python', line: 'One real app, from an empty folder to your own server. Every step ends with something that works.', tools: 'FastAPI, PostgreSQL, Redis, Docker', steps: project, tell },
  { slug: 'documents', folder: 'documents', name: 'Ask my documents', build: 'Build “Ask my documents” in Python', line: 'Upload your files, ask a question, and get an answer that shows its page. Build the link shortener first: this one goes on from there.', tools: 'FastAPI, PostgreSQL, pgvector, a worker, Claude or a free model', steps: documents, tell: tellDocuments },
]
/** The project and the place of a step */
export function findStep(slug: string) {
  for (const p of projects) { const n = p.steps.findIndex((s) => s.slug === slug); if (n >= 0) return { p, n } }
}
