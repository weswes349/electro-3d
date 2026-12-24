import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Circuit } from '@/domain/types'

/**
 * Surcharges locales des correspondances circuit → équipements.
 * Les données de référence restent dans src/data ; seules les différences
 * sont stockées (localStorage), et peuvent être exportées en JSON.
 */
interface MappingState {
  overrides: Record<string, string[]>
  toggleEquipment: (circuit: Circuit, equipmentId: string) => void
  resetCircuit: (circuitId: string) => void
  resetAll: () => void
}

export const useMappingStore = create<MappingState>()(
  persist(
    (set, get) => ({
      overrides: {},
      toggleEquipment: (circuit, equipmentId) => {
        const current = get().overrides[circuit.id] ?? circuit.equipmentIds
        const next = current.includes(equipmentId)
          ? current.filter((id) => id !== equipmentId)
          : [...current, equipmentId]
        const same =
          next.length === circuit.equipmentIds.length && next.every((id) => circuit.equipmentIds.includes(id))
        const overrides = { ...get().overrides }
        if (same) delete overrides[circuit.id]
        else overrides[circuit.id] = next
        set({ overrides })
      },
      resetCircuit: (circuitId) => {
        const overrides = { ...get().overrides }
        delete overrides[circuitId]
        set({ overrides })
      },
      resetAll: () => set({ overrides: {} }),
    }),
    // un stockage par site : tous les dépôts clients partagent le même domaine github.io
    { name: `electro3d-mapping-overrides:${import.meta.env.BASE_URL}` },
  ),
)

export function equipmentIdsOf(circuit: Circuit, overrides: Record<string, string[]>): string[] {
  return overrides[circuit.id] ?? circuit.equipmentIds
}
