import pkg from '../../../examples/package.json'
import pip from '../../../examples/requirements.txt?raw'
import { ai } from './ai'
import { ask } from './ask'
import { cache } from './cache'
import { data } from './data'
import { design } from './design'
import { frontend } from './frontend'
import { goLive } from './go-live'
import { grow } from './grow'
import { names } from './names-and-locks'
import { network } from './network'
import { python, pythonAnswers } from './python'
import { request } from './request'
import { safe } from './safe'
import { scale } from './scale'
import { school } from './school'
import { ssh } from './ssh'
import type { Lang } from '../../store'
import { together } from './together'
import type { Extra } from './types'
import { vps } from './vps'

export type { Example, Extra, Interview } from './types'

const deps: Record<string, string> = pkg.dependencies
const pips = Object.fromEntries(pip.trim().split('\n').map((l) => l.replace(/\[.*?\]/, '').split('==')))
export const version = (p: string, lang: Lang = 'js') => `${p} ${lang === 'py' ? pips[p] : deps[p].replace('^', '')}`

/** Keyed by chapter slug */
export const extras: Record<string, Extra | undefined> = {
  request, network, 'names-and-locks': names, vps, ssh, 'go-live': goLive, data, cache, scale, design, ...school, ...safe, ...grow, ...frontend, ...ask, ...together, ...ai,
}

for (const [slug, list] of Object.entries(python))
  for (const [id, py] of Object.entries(list)) extras[slug]!.examples.find((e) => e.id === id)!.py = py
for (const [slug, list] of Object.entries(pythonAnswers))
  for (const [file, py] of Object.entries(list)) extras[slug]!.interview.find((x) => x.code?.name === file)!.py = py
