/**
 * Modèle de données ELECTRO 3D
 *
 * Bâtiment ─┬─ Logement ─── Plan électrique ─┬─ Pièces
 *           │                                 └─ Équipements
 *           └─ Tableau(x) électrique(s) ─── Rangées ─── Appareils (ID, disjoncteurs…)
 *                                                          └─ Circuit ──► Équipements (n)
 *
 * Les correspondances Circuit → Équipements sont des DONNÉES (fichier circuits),
 * modifiables sans toucher au code de rendu, et surchargeables dans l'application
 * (mode « Modifier les correspondances », sauvegardé localement).
 */

export type Vec2 = [number, number]

/* ───────────────────────────── Bâtiment / logement ───────────────────────────── */

export interface Building {
  id: string
  name: string
  residence: string
  programme: string
  address: string
  /** true tant que l'adresse est une adresse de démonstration */
  addressIsFictive: boolean
  dwellings: Dwelling[]
}

export interface Dwelling {
  id: string
  name: string
  floorLabel: string
  planId: string
  panelIds: string[]
}

/* ───────────────────────────── Tableau électrique ───────────────────────────── */

export type InstallationStatus = 'en-service' | 'attention' | 'hors-service'

export interface Panel {
  id: string
  /** utilisé dans l'URL et le QR code : /tableau/:slug */
  slug: string
  code: string
  name: string
  buildingId: string
  dwellingId: string
  enclosure: string
  modulesPerRow: number
  rows: PanelRow[]
  status: InstallationStatus
  statusNote: string
  lastInspection: string
  /** false = tableau listé mais pas encore modélisé */
  modeled: boolean
}

export interface PanelRow {
  index: number
  name: string
  devices: PanelDevice[]
}

export type DeviceKind = 'differentiel' | 'disjoncteur' | 'sonnerie' | 'obturateur'

export type BoardIcon =
  | 'differentiel'
  | 'compteur'
  | 'plaque'
  | 'four'
  | 'lave-linge'
  | 'lave-vaisselle'
  | 'prise'
  | 'radiateur'
  | 'seche-serviettes'
  | 'lampe'
  | 'cloche'
  | 'volet'
  | 'inconnu'

export interface PanelDevice {
  /** Repère tel qu'inscrit sur le tableau (I1, D16…) */
  id: string
  kind: DeviceKind
  /** largeur en modules de 18 mm */
  modules: number
  brand?: string
  range?: string
  /** référence lue sur la photographie (à confirmer) */
  reference?: string
  rating?: number
  curve?: 'B' | 'C' | 'D'
  breakingCapacity?: string
  poles?: string
  sensitivityMa?: number
  rcdType?: 'AC' | 'A' | 'F' | 'B'
  /** Texte exact de l'étiquette du tableau (photo) */
  boardLabel?: string
  boardIcon?: BoardIcon
  /** Repère affiché en haut de l'étiquette ; absent = étiquette sans repère */
  boardTag?: string
  circuitId?: string
  /** Interrupteur différentiel amont */
  parentId?: string
  notes?: string[]
}

/* ───────────────────────────── Circuits ───────────────────────────── */

export type CircuitKind =
  | 'eclairage'
  | 'prises'
  | 'chauffage'
  | 'cuisson'
  | 'electromenager'
  | 'volets'
  | 'mesure'
  | 'sonnerie'
  | 'inconnu'

/**
 * verifie      : correspondance contrôlée sur site
 * demo         : correspondance fictive de démonstration
 * a-identifier : circuit non repéré, aucune correspondance connue
 */
export type MappingStatus = 'verifie' | 'demo' | 'a-identifier'

export interface Circuit {
  id: string
  deviceId: string
  /** Nom interprété du circuit */
  name: string
  kind: CircuitKind
  color: string
  equipmentIds: string[]
  mapping: MappingStatus
  description?: string
}

/* ───────────────────────────── Plan électrique ───────────────────────────── */

export type EquipmentType =
  | 'pc16'
  | 'pc20'
  | 'pc32'
  | 'rj45'
  | 'light'
  | 'applique'
  | 'switch'
  | 'switch-temoin'
  | 'va-et-vient'
  | 'double'
  | 'rayonnant'
  | 'seche-serviettes'
  | 'vr'
  | 'hotte'
  | 'daaf'
  | 'tableau'
  | 'ic'
  | 'sonnerie'

export interface Equipment {
  id: string
  type: EquipmentType
  label: string
  roomId: string
  x: number
  y: number
  /** rotation du symbole en degrés */
  rotation?: number
  height?: string
  /** false = non figuré sur le plan d'origine, position indicative */
  onPlan: boolean
  /** pour les commandes : points lumineux commandés */
  commands?: string[]
  note?: string
}

export interface Room {
  id: string
  name: string
  polygon: Vec2[]
  label: Vec2
  sublabel?: { text: string; at: Vec2 }
  exterior?: boolean
}

export interface Wall {
  from: Vec2
  to: Vec2
  thickness: number
  exterior?: boolean
}

export interface WindowOpening {
  from: Vec2
  to: Vec2
}

export interface DoorLeaf {
  hinge: Vec2
  radius: number
  /** angles en degrés, repère SVG (y vers le bas) */
  closedAngle: number
  openAngle: number
}

export type Furniture =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r?: number; dashed?: boolean }
  | { kind: 'bed'; x: number; y: number; w: number; h: number; pillowsAt: 'top' | 'left' }
  | { kind: 'shower'; x: number; y: number; w: number; h: number }
  | { kind: 'hob'; x: number; y: number; w: number; h: number }
  | { kind: 'sink'; x: number; y: number; w: number; h: number }
  | { kind: 'toilet'; x: number; y: number; rotation: number }
  | { kind: 'circle'; x: number; y: number; r: number }
  | { kind: 'line'; from: Vec2; to: Vec2; dashed?: boolean }

export interface FloorPlan {
  id: string
  reference: string
  title: string
  revision: string
  date: string
  viewBox: [number, number, number, number]
  rooms: Room[]
  walls: Wall[]
  windows: WindowOpening[]
  doors: DoorLeaf[]
  furniture: Furniture[]
  equipments: Equipment[]
  /** point de départ des flux d'énergie animés (le tableau) */
  origin: Vec2
}

/* ───────────────────────────── Agrégat ───────────────────────────── */

export interface InstallationDataset {
  building: Building
  panels: Panel[]
  plans: FloorPlan[]
  circuits: Circuit[]
}
