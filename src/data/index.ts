import type { Circuit, FloorPlan, InstallationDataset, Panel, PanelDevice } from '@/domain/types'
import { buildingJonquilleA } from './jonquille/building'
import { panelA404, panelServicesGeneraux } from './jonquille/panel-a404'
import { planA404 } from './jonquille/plan-a404'
import { circuitsA404 } from './jonquille/circuits-a404'

/** Registre des installations. Ajouter un bâtiment = ajouter un dataset ici. */
export const datasets: InstallationDataset[] = [
  {
    building: buildingJonquilleA,
    panels: [panelA404, panelServicesGeneraux],
    plans: [planA404],
    circuits: circuitsA404,
  },
]

export interface PanelContext {
  dataset: InstallationDataset
  panel: Panel
  plan: FloorPlan | undefined
  circuits: Circuit[]
  devices: PanelDevice[]
  dwellingName: string
}

export function findPanelBySlug(slug: string | undefined): PanelContext | undefined {
  if (!slug) return undefined
  for (const dataset of datasets) {
    const panel = dataset.panels.find((p) => p.slug === slug)
    if (!panel) continue
    const dwelling = dataset.building.dwellings.find((d) => d.id === panel.dwellingId)
    const plan = dataset.plans.find((p) => p.id === dwelling?.planId)
    const devices = panel.rows.flatMap((r) => r.devices)
    const deviceIds = new Set(devices.map((d) => d.id))
    return {
      dataset,
      panel,
      plan,
      circuits: dataset.circuits.filter((c) => deviceIds.has(c.deviceId)),
      devices,
      dwellingName: dwelling?.name ?? '',
    }
  }
  return undefined
}

export const DEFAULT_PANEL_SLUG = panelA404.slug
