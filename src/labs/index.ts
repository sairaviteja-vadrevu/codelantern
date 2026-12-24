import type { ComponentType } from 'react'
import type { LabProps } from './types'
import './labs.css'
import RequestLab from './RequestLab'
import NetworkLab from './NetworkLab'
import NamesLab from './NamesLab'
import VpsLab from './VpsLab'
import SshLab from './SshLab'
import LiveLab from './LiveLab'
import DataLab from './DataLab'
import CacheLab from './CacheLab'
import ScaleLab from './ScaleLab'
import DesignLab from './DesignLab'

export const labs: Record<string, ComponentType<LabProps>> = {
  request: RequestLab, network: NetworkLab, 'names-and-locks': NamesLab, vps: VpsLab, ssh: SshLab,
  'go-live': LiveLab, data: DataLab, cache: CacheLab, scale: ScaleLab, design: DesignLab,
}
