import type { Circuit, FloorPlan, InstallationDataset, Panel, PanelDevice } from '@/domain/types'
import { building } from './client/building'
import { panel } from './client/panel'
import { plan } from './client/plan'
import { circuits } from './client/circuits'

/**
 * Données du client de ce site (un dépôt GitHub = un client).
 * Pour un nouveau client, seuls les 4 fichiers de src/data/client/ changent (voir NOUVEAU-CLIENT.md).
 * Le modèle accepte plusieurs bâtiments / tableaux : ajouter un dataset ou un tableau ici.
 */
export const datasets: InstallationDataset[] = [
  {
    building,
    panels: [panel],
    plans: [plan],
    circuits,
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

/** tableau ouvert à l'adresse racine du site (celle du QR code) */
export const DEFAULT_PANEL_SLUG = panel.slug
