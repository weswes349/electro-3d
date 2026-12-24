import type { Panel, PanelDevice } from '@/domain/types'

/**
 * Unités : centimètres. Le plan z = 0 correspond à la face avant du plastron.
 * Les dimensions du coffret suivent les données du tableau (nombre de rangées, modules par rangée).
 */
export const MOD = 1.8
/** largeur utile d'une rangée de `cols` modules de 18 mm */
export const innerWidth = (cols: number) => cols * MOD
export const ROW_PITCH = 12.5
export const FRAME_X = 3.4
export const TOP_MARGIN = 3.2

export const LABEL_H = 3.4
export const WINDOW_H = 4.7
export const NOSE_H = 4.55
/** hauteur visuelle d'un module extrait (corps + câbles) */
export const MODULE_VISUAL_H = 15.4

export function enclosureSize(rows: number, cols: number) {
  return { w: innerWidth(cols) + FRAME_X * 2, h: rows * ROW_PITCH + TOP_MARGIN * 2 }
}

export function rowTop(rowIndex: number, rows: number) {
  return (rows * ROW_PITCH + TOP_MARGIN * 2) / 2 - TOP_MARGIN - rowIndex * ROW_PITCH
}

export const labelY = (rowIndex: number, rows: number) => rowTop(rowIndex, rows) - 0.9 - LABEL_H / 2
export const moduleY = (rowIndex: number, rows: number) => rowTop(rowIndex, rows) - 0.9 - LABEL_H - 0.75 - WINDOW_H / 2

export interface DeviceSlot {
  device: PanelDevice
  row: number
  col: number
  x: number
  y: number
  width: number
}

export function computeSlots(panel: Panel): DeviceSlot[] {
  const rows = panel.rows.length
  const iw = innerWidth(panel.modulesPerRow)
  const slots: DeviceSlot[] = []
  for (const row of panel.rows) {
    let col = 0
    for (const device of row.devices) {
      const width = device.modules * MOD
      slots.push({
        device,
        row: row.index,
        col,
        x: -iw / 2 + col * MOD + width / 2,
        y: moduleY(row.index, rows),
        width,
      })
      col += device.modules
    }
  }
  return slots
}

/* ── petites fonctions d'animation ── */
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
export const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3)
export const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2
export const easeOutBack = (x: number) => {
  const c1 = 1.4
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}
export const smoothstep = (a: number, b: number, t: number) => {
  const x = seg(t, a, b)
  return x * x * (3 - 2 * x)
}

/** Recul et assombrissement du tableau en fonction des progressions de transition. */
export function boardRetreat(t: number, overview: number) {
  const z = Math.min(
    -4 * easeInOutCubic(seg(t, 0, 0.14)) - 3 * easeInOutCubic(seg(t, 0.66, 0.95)),
    -7 * easeInOutCubic(overview),
  )
  const dim = Math.max(
    0.42 * easeInOutCubic(seg(t, 0, 0.14)) + 0.43 * easeInOutCubic(seg(t, 0.66, 0.95)),
    0.82 * easeInOutCubic(overview),
  )
  return { z, dim }
}

/** Jalons de la transition (progression 0 → 1) */
export const TL = {
  focusEnd: 0.12,
  pullEnd: 0.32,
  spinEnd: 0.66,
  parkEnd: 0.92,
  planIn: [0.74, 0.97] as const,
}
