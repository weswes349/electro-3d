import type { Circuit, CircuitKind, Equipment, FloorPlan, MappingStatus, PanelDevice, Room } from '@/domain/types'
import type { PanelContext } from '@/data'
import { equipmentIdsOf } from '@/store/mappingStore'

export interface LitEquipment {
  equipment: Equipment
  color: string
  circuit: Circuit
}

export interface Selection {
  device: PanelDevice | undefined
  circuits: Circuit[]
  lit: LitEquipment[]
  rooms: Room[]
  color: string
  mapping: MappingStatus | 'mixte'
  /** équipements référencés dans les données mais absents du plan */
  missing: string[]
}

export const NEUTRAL_COLOR = '#e2e8f0'

export function deviceColor(ctx: PanelContext, device: PanelDevice | undefined): string {
  if (!device) return NEUTRAL_COLOR
  if (device.kind === 'differentiel') return '#e2f3ff'
  return ctx.circuits.find((c) => c.id === device.circuitId)?.color ?? NEUTRAL_COLOR
}

export function childDevices(ctx: PanelContext, parentId: string): PanelDevice[] {
  return ctx.devices.filter((d) => d.parentId === parentId)
}

export function circuitsOfDevice(ctx: PanelContext, device: PanelDevice | undefined): Circuit[] {
  if (!device) return []
  if (device.kind === 'differentiel') {
    return childDevices(ctx, device.id)
      .map((d) => ctx.circuits.find((c) => c.id === d.circuitId))
      .filter((c): c is Circuit => Boolean(c))
  }
  const c = ctx.circuits.find((x) => x.id === device.circuitId)
  return c ? [c] : []
}

export function buildSelection(
  ctx: PanelContext,
  circuits: Circuit[],
  overrides: Record<string, string[]>,
  device?: PanelDevice,
): Selection {
  const plan = ctx.plan
  const lit: LitEquipment[] = []
  const missing: string[] = []
  for (const circuit of circuits) {
    for (const id of equipmentIdsOf(circuit, overrides)) {
      const equipment = plan?.equipments.find((e) => e.id === id)
      if (equipment) lit.push({ equipment, color: circuit.color, circuit })
      else missing.push(id)
    }
  }
  // pièces concernées : celles des équipements alimentés (les commandes placées
  // à l'extérieur d'une pièce ne la mettent pas en évidence)
  const COMMANDS = ['switch', 'switch-temoin', 'va-et-vient', 'double']
  const loads = lit.filter((l) => !COMMANDS.includes(l.equipment.type))
  const roomIds = new Set((loads.length ? loads : lit).map((l) => l.equipment.roomId))
  const rooms = plan?.rooms.filter((r) => roomIds.has(r.id)) ?? []
  const statuses = new Set(circuits.map((c) => (overrides[c.id] ? 'demo' : c.mapping)))
  const mapping = statuses.size === 1 ? ([...statuses][0] as MappingStatus) : statuses.size === 0 ? 'a-identifier' : 'mixte'
  const color = device ? deviceColor(ctx, device) : circuits[0]?.color ?? NEUTRAL_COLOR
  return { device, circuits, lit, rooms, color, mapping, missing }
}

export function circuitsFeedingEquipment(
  ctx: PanelContext,
  equipmentId: string,
  overrides: Record<string, string[]>,
): Circuit[] {
  return ctx.circuits.filter((c) => equipmentIdsOf(c, overrides).includes(equipmentId))
}

export function roomName(plan: FloorPlan | undefined, roomId: string): string {
  return plan?.rooms.find((r) => r.id === roomId)?.name ?? roomId
}

export const KIND_LABEL: Record<CircuitKind, string> = {
  eclairage: 'Éclairage',
  prises: 'Prises de courant',
  chauffage: 'Chauffage',
  cuisson: 'Cuisson',
  electromenager: 'Circuit spécialisé',
  volets: 'Volets roulants',
  mesure: 'Mesure / comptage',
  sonnerie: 'Sonnerie',
  inconnu: 'Non identifié',
}

export const MAPPING_LABEL: Record<MappingStatus | 'mixte', string> = {
  verifie: 'Vérifié sur site',
  demo: 'Données de démonstration',
  'a-identifier': 'Circuit à identifier',
  mixte: 'Données mixtes',
}

export const EQUIPMENT_TYPE_LABEL: Record<Equipment['type'], string> = {
  pc16: 'Prise 16 A + T',
  pc20: 'Prise spécialisée 20 A',
  pc32: 'Prise / sortie 32 A',
  rj45: 'Prise RJ45',
  light: 'Point lumineux (pot de centre)',
  applique: 'Applique',
  switch: 'Interrupteur',
  'switch-temoin': 'Interrupteur témoin',
  'va-et-vient': 'Va-et-vient',
  double: 'Double allumage',
  rayonnant: 'Radiateur rayonnant',
  'seche-serviettes': 'Sèche-serviettes',
  vr: 'Alimentation volet roulant',
  hotte: 'Alimentation hotte',
  daaf: 'Détecteur de fumée',
  tableau: 'Tableau électrique',
  ic: 'Indicateur de consommations',
  sonnerie: 'Sonnerie',
}

export function deviceTitle(device: PanelDevice): string {
  switch (device.kind) {
    case 'differentiel':
      return `Interrupteur différentiel ${device.id}`
    case 'sonnerie':
      return 'Module sonnerie'
    case 'disjoncteur':
      return `Disjoncteur ${device.id}`
    default:
      return device.id
  }
}

export function deviceShortSpec(device: PanelDevice): string {
  if (device.kind === 'differentiel') return `${device.rating} A · ${device.sensitivityMa} mA · type ${device.rcdType}`
  if (device.kind === 'disjoncteur') return `${device.curve}${device.rating} · 6 kA`
  if (device.kind === 'sonnerie') return '230 V~ 50 Hz'
  return ''
}

export function rowOfDevice(ctx: PanelContext, deviceId: string): number {
  return ctx.panel.rows.find((r) => r.devices.some((d) => d.id === deviceId))?.index ?? -1
}
