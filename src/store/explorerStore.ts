import { create } from 'zustand'
import { motionValue } from 'framer-motion'

/**
 * Phases de l'explorateur
 *  board    : vue générale du tableau 3D
 *  opening  : disjoncteur extrait → rotation → apparition du plan
 *  plan     : plan affiché, équipements allumés
 *  closing  : extinction → rotation inverse → retour dans le tableau
 *  overview : plan ouvert sans disjoncteur (vue d'ensemble des circuits)
 */
export type ExplorerPhase = 'board' | 'opening' | 'plan' | 'closing' | 'overview'

export interface AnchorRect {
  x: number
  y: number
  width: number
  height: number
}

/** Progression de la transition tableau → plan (0 = tableau, 1 = plan). Pilotée par Framer Motion. */
export const transitionProgress = motionValue(0)
/** Progression de l'ouverture du plan en vue d'ensemble (sans disjoncteur). */
export const overviewProgress = motionValue(0)

interface ExplorerState {
  phase: ExplorerPhase
  selectedId: string | null
  hoveredId: string | null
  /** disjoncteur à faire clignoter dans le tableau (« voir sur le tableau ») */
  locateId: string | null
  overviewCircuitId: string | null
  showCircuitColors: boolean
  listOpen: boolean
  editMode: boolean
  anchor: AnchorRect | null
  /** distance de la caméra en vue de face canonique (calculée par le rig) */
  canonicalDistance: number
  resetViewToken: number
  zoomToken: { dir: 1 | -1; n: number }
  set: (partial: Partial<ExplorerState>) => void
  requestResetView: () => void
  requestZoom: (dir: 1 | -1) => void
}

export const useExplorerStore = create<ExplorerState>((set, get) => ({
  phase: 'board',
  selectedId: null,
  hoveredId: null,
  locateId: null,
  overviewCircuitId: null,
  showCircuitColors: false,
  listOpen: false,
  editMode: false,
  anchor: null,
  canonicalDistance: 100,
  resetViewToken: 0,
  zoomToken: { dir: 1, n: 0 },
  set: (partial) => set(partial),
  requestResetView: () => set({ resetViewToken: get().resetViewToken + 1 }),
  requestZoom: (dir) => set({ zoomToken: { dir, n: get().zoomToken.n + 1 } }),
}))
