import pkg from '../../../examples/package.json'
import { cache } from './cache'
import { data } from './data'
import { design } from './design'
import { frontend } from './frontend'
import { goLive } from './go-live'
import { grow } from './grow'
import { names } from './names-and-locks'
import { network } from './network'
import { request } from './request'
import { scale } from './scale'
import { school } from './school'
import { ssh } from './ssh'
import type { Extra } from './types'
import { vps } from './vps'

export type { Example, Extra, Interview } from './types'

const deps: Record<string, string> = pkg.dependencies
export const version = (p: string) => `${p} ${deps[p].replace('^', '')}`

/** Keyed by chapter slug */
export const extras: Record<string, Extra | undefined> = {
  request, network, 'names-and-locks': names, vps, ssh, 'go-live': goLive, data, cache, scale, design, ...school, ...grow, ...frontend,
}
