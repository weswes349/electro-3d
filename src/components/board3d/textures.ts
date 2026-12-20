import * as THREE from 'three'
import type { BoardIcon, PanelDevice, PanelRow } from '@/domain/types'

/**
 * Textures générées par canvas : faces avant des appareils, étiquettes de
 * repérage, halos lumineux. Aucune ressource réseau n'est nécessaire.
 */

const cache = new Map<string, THREE.CanvasTexture>()
const FONT = '"Inter Variable", Inter, "Segoe UI", Arial, sans-serif'

function canvasTexture(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  cache.set(key, tex)
  return tex
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/* ───────────────────────────── Icônes d'étiquettes ───────────────────────────── */

export function drawIcon(ctx: CanvasRenderingContext2D, icon: BoardIcon, cx: number, cy: number, s: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = '#2b2f38'
  ctx.fillStyle = '#2b2f38'
  ctx.lineWidth = s * 0.075
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const h = s / 2
  switch (icon) {
    case 'differentiel': {
      // éclair barré + personne
      ctx.beginPath()
      ctx.moveTo(-h * 0.55, -h * 0.75)
      ctx.lineTo(-h * 0.85, 0)
      ctx.lineTo(-h * 0.45, 0)
      ctx.lineTo(-h * 0.75, h * 0.75)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-h * 1.0, h * 0.55)
      ctx.lineTo(-h * 0.2, -h * 0.55)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(h * 0.45, 0, h * 0.62, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(h * 0.45, -h * 0.22, h * 0.15, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(h * 0.45, -h * 0.05)
      ctx.lineTo(h * 0.45, h * 0.3)
      ctx.moveTo(h * 0.2, h * 0.08)
      ctx.lineTo(h * 0.7, h * 0.08)
      ctx.moveTo(h * 0.45, h * 0.3)
      ctx.lineTo(h * 0.28, h * 0.5)
      ctx.moveTo(h * 0.45, h * 0.3)
      ctx.lineTo(h * 0.62, h * 0.5)
      ctx.stroke()
      break
    }
    case 'compteur': {
      roundRect(ctx, -h * 0.8, -h * 0.65, h * 1.6, h * 1.1, h * 0.12)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, h * 0.15, h * 0.5, Math.PI * 1.1, Math.PI * 1.9)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, h * 0.15)
      ctx.lineTo(h * 0.3, -h * 0.3)
      ctx.stroke()
      for (let i = 0; i < 5; i++) ctx.fillRect(-h * 0.7 + i * h * 0.32, h * 0.62, h * 0.18, h * 0.18)
      break
    }
    case 'plaque': {
      roundRect(ctx, -h * 0.85, -h * 0.75, h * 1.7, h * 1.5, h * 0.12)
      ctx.stroke()
      for (const [x, y, r] of [[-0.4, -0.35, 0.28], [0.4, -0.35, 0.22], [-0.4, 0.35, 0.22], [0.4, 0.35, 0.28]]) {
        ctx.beginPath()
        ctx.arc(x * h, y * h, r * h, 0, Math.PI * 2)
        ctx.stroke()
      }
      break
    }
    case 'four': {
      roundRect(ctx, -h * 0.85, -h * 0.75, h * 1.7, h * 1.5, h * 0.1)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-h * 0.85, -h * 0.4)
      ctx.lineTo(h * 0.85, -h * 0.4)
      ctx.stroke()
      ctx.strokeRect(-h * 0.55, -h * 0.15, h * 1.1, h * 0.7)
      for (let i = 0; i < 3; i++) {
        ctx.beginPath()
        ctx.arc(-h * 0.45 + i * h * 0.3, -h * 0.58, h * 0.07, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.beginPath()
      for (let i = 0; i < 3; i++) {
        const x = -h * 0.3 + i * h * 0.3
        ctx.moveTo(x, h * 0.4)
        ctx.quadraticCurveTo(x + h * 0.12, h * 0.2, x, h * 0.05)
      }
      ctx.stroke()
      break
    }
    case 'lave-linge':
    case 'lave-vaisselle': {
      roundRect(ctx, -h * 0.75, -h * 0.8, h * 1.5, h * 1.6, h * 0.12)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-h * 0.75, -h * 0.45)
      ctx.lineTo(h * 0.75, -h * 0.45)
      ctx.stroke()
      if (icon === 'lave-linge') {
        ctx.beginPath()
        ctx.arc(0, h * 0.18, h * 0.45, 0, Math.PI * 2)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(0, h * 0.18, h * 0.25, 0.2, Math.PI - 0.2)
        ctx.stroke()
      } else {
        for (let i = 0; i < 4; i++) {
          ctx.beginPath()
          ctx.moveTo(-h * 0.45 + i * h * 0.3, h * 0.6)
          ctx.lineTo(-h * 0.45 + i * h * 0.3, -h * 0.15)
          ctx.stroke()
        }
      }
      ctx.beginPath()
      ctx.arc(h * 0.45, -h * 0.62, h * 0.08, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'prise': {
      roundRect(ctx, -h * 0.8, -h * 0.8, h * 1.6, h * 1.6, h * 0.25)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, h * 0.55, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(-h * 0.24, 0, h * 0.1, 0, Math.PI * 2)
      ctx.arc(h * 0.24, 0, h * 0.1, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(-h * 0.05, -h * 0.55, h * 0.1, h * 0.2)
      break
    }
    case 'radiateur': {
      roundRect(ctx, -h * 0.85, -h * 0.25, h * 1.7, h * 0.95, h * 0.08)
      ctx.stroke()
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.moveTo(-h * 0.6 + i * h * 0.3, -h * 0.1)
        ctx.lineTo(-h * 0.6 + i * h * 0.3, h * 0.55)
        ctx.stroke()
      }
      ctx.beginPath()
      for (let i = 0; i < 3; i++) {
        const x = -h * 0.45 + i * h * 0.45
        ctx.moveTo(x, -h * 0.4)
        ctx.bezierCurveTo(x + h * 0.15, -h * 0.55, x - h * 0.15, -h * 0.7, x, -h * 0.85)
      }
      ctx.stroke()
      break
    }
    case 'seche-serviettes': {
      ctx.beginPath()
      ctx.moveTo(-h * 0.55, -h * 0.85)
      ctx.lineTo(-h * 0.55, h * 0.85)
      ctx.moveTo(h * 0.55, -h * 0.85)
      ctx.lineTo(h * 0.55, h * 0.85)
      for (let i = 0; i < 6; i++) {
        const y = -h * 0.7 + i * h * 0.28
        ctx.moveTo(-h * 0.55, y)
        ctx.lineTo(h * 0.55, y)
      }
      ctx.stroke()
      break
    }
    case 'lampe': {
      ctx.beginPath()
      ctx.arc(0, -h * 0.15, h * 0.42, Math.PI * 0.8, Math.PI * 2.2)
      ctx.lineTo(h * 0.2, h * 0.45)
      ctx.lineTo(-h * 0.2, h * 0.45)
      ctx.closePath()
      ctx.stroke()
      ctx.fillRect(-h * 0.22, h * 0.55, h * 0.44, h * 0.12)
      ctx.beginPath()
      for (const a of [-2.6, -2.1, -1.57, -1.04, -0.5]) {
        ctx.moveTo(Math.cos(a) * h * 0.6, -h * 0.15 + Math.sin(a) * h * 0.6)
        ctx.lineTo(Math.cos(a) * h * 0.85, -h * 0.15 + Math.sin(a) * h * 0.85)
      }
      ctx.stroke()
      break
    }
    case 'cloche': {
      ctx.beginPath()
      ctx.moveTo(-h * 0.6, h * 0.45)
      ctx.quadraticCurveTo(-h * 0.45, h * 0.2, -h * 0.45, -h * 0.15)
      ctx.quadraticCurveTo(-h * 0.4, -h * 0.65, 0, -h * 0.68)
      ctx.quadraticCurveTo(h * 0.4, -h * 0.65, h * 0.45, -h * 0.15)
      ctx.quadraticCurveTo(h * 0.45, h * 0.2, h * 0.6, h * 0.45)
      ctx.closePath()
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, h * 0.58, h * 0.12, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'volet': {
      ctx.strokeRect(-h * 0.7, -h * 0.85, h * 1.4, h * 1.7)
      ctx.fillRect(-h * 0.7, -h * 0.85, h * 1.4, h * 0.28)
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.moveTo(-h * 0.7, -h * 0.35 + i * h * 0.28)
        ctx.lineTo(h * 0.7, -h * 0.35 + i * h * 0.28)
        ctx.stroke()
      }
      break
    }
    case 'inconnu': {
      ctx.font = `700 ${s * 0.9}px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('?', 0, h * 0.05)
      break
    }
  }
  ctx.restore()
}

/* ───────────────────────────── Étiquettes de rangée ───────────────────────────── */

const CELL = 180

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else line = test
  }
  if (line) lines.push(line)
  return lines.slice(0, 2)
}

export function labelStripTexture(row: PanelRow, cols: number) {
  const w = cols * CELL
  const h = Math.round((3.3 / 1.8) * CELL)
  return canvasTexture(`label-${row.index}-${row.devices.map((d) => d.id).join('.')}`, w, h, (ctx) => {
    // fond papier légèrement bleuté (photo)
    const bg = ctx.createLinearGradient(0, 0, 0, h)
    bg.addColorStop(0, '#d7ddf2')
    bg.addColorStop(1, '#c8cfea')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    let col = 0
    for (const d of row.devices) {
      const cw = d.modules * CELL
      const x = col * CELL
      if (d.kind !== 'obturateur') {
        ctx.fillStyle = '#cdd4ec'
        ctx.fillRect(x, 0, cw, h)
        ctx.strokeStyle = '#8d96ad'
        ctx.lineWidth = 3
        ctx.strokeRect(x + 1.5, 1.5, cw - 3, h - 3)
        ctx.beginPath()
        ctx.moveTo(x, 74)
        ctx.lineTo(x + cw, 74)
        ctx.moveTo(x, 222)
        ctx.lineTo(x + cw, 222)
        ctx.lineWidth = 1.5
        ctx.stroke()

        ctx.fillStyle = '#23262d'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        if (d.boardTag) {
          ctx.font = `600 32px ${FONT}`
          ctx.fillText(d.boardTag, x + cw / 2, 40)
        }
        if (d.boardIcon) drawIcon(ctx, d.boardIcon, x + cw / 2, 140, 82)
        ctx.fillRect(x + cw / 2 - 34, 196, 68, 7)
        if (d.boardLabel) {
          ctx.font = `600 24px ${FONT}`
          const lines = wrapText(ctx, d.boardLabel, cw - 18)
          lines.forEach((l, i) => ctx.fillText(l, x + cw / 2, lines.length === 1 ? 268 : 252 + i * 30))
        }
      }
      col += d.modules
    }
  })
}

/* ───────────────────────────── Faces avant ───────────────────────────── */

const PX = 200 // pixels par cm

function legrand(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, width: number) {
  ctx.fillStyle = '#c8102e'
  ctx.fillRect(x, y + size * 0.32, width, size * 0.09)
  ctx.fillStyle = '#2b2d31'
  ctx.font = `italic 800 ${size}px ${FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('legrand', x + 4, y)
}

function faceBase(ctx: CanvasRenderingContext2D, w: number, h: number, coverH: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#eceef1')
  g.addColorStop(1, '#dcdfe3')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  // capot translucide gris (partie haute)
  const c = ctx.createLinearGradient(0, 0, 0, coverH)
  c.addColorStop(0, 'rgba(118,124,133,0.78)')
  c.addColorStop(0.5, 'rgba(146,152,161,0.62)')
  c.addColorStop(1, 'rgba(118,124,133,0.72)')
  ctx.fillStyle = c
  ctx.fillRect(0, 0, w, coverH)
  ctx.fillStyle = 'rgba(255,255,255,0.18)'
  ctx.fillRect(0, 6, w, 10)
  // séparations latérales
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  ctx.fillRect(0, 0, 3, h)
  ctx.fillRect(w - 3, 0, 3, h)
}

function onStrip(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  ctx.fillStyle = '#c8102e'
  roundRect(ctx, x, y, w, 46, 6)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = `700 26px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('I  ·  On', x + w / 2, y + 24)
}

export function breakerFaceTexture(device: PanelDevice, widthCm: number) {
  const w = Math.round(widthCm * PX)
  const h = Math.round(4.5 * PX)
  return canvasTexture(`face-${device.id}-${w}`, w, h, (ctx) => {
    faceBase(ctx, w, h, 380)
    // logement du levier
    ctx.fillStyle = '#25272b'
    roundRect(ctx, w * 0.18, 110, w * 0.64, 250, 14)
    ctx.fill()
    onStrip(ctx, w * 0.14, 384, w * 0.72)

    ctx.fillStyle = '#2b2d31'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.font = `700 40px ${FONT}`
    ctx.fillText('DNX³', 22, 500)
    ctx.font = `800 96px ${FONT}`
    ctx.fillText(`${device.curve ?? 'C'}${device.rating ?? ''}`, 18, 600)
    ctx.lineWidth = 3
    ctx.strokeStyle = '#2b2d31'
    ctx.strokeRect(22, 628, 150, 40)
    ctx.font = `600 26px ${FONT}`
    ctx.fillText('4500 ③', 30, 658)
    ctx.font = `800 34px ${FONT}`
    ctx.fillText('6kA', w - 96, 660)
    // référence verticale
    ctx.save()
    ctx.translate(w - 22, 560)
    ctx.rotate(-Math.PI / 2)
    ctx.font = `600 22px ${FONT}`
    ctx.fillText((device.reference ?? '').slice(0, 7), 0, 0)
    ctx.restore()
    legrand(ctx, 16, 812, 52, w - 32)
  })
}

export function rcdFaceTexture(device: PanelDevice, widthCm: number) {
  const w = Math.round(widthCm * PX)
  const h = Math.round(4.5 * PX)
  return canvasTexture(`rcd-${device.id}-${w}`, w, h, (ctx) => {
    faceBase(ctx, w, h, 380)
    ctx.fillStyle = '#3a3c41'
    roundRect(ctx, 46, 100, w * 0.42, 262, 16)
    ctx.fill()
    onStrip(ctx, 46, 384, w * 0.42)

    ctx.fillStyle = '#1f2024'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.font = `600 34px ${FONT}`
    ctx.fillText('IΔn', w * 0.56, 200)
    ctx.font = `800 64px ${FONT}`
    ctx.fillText('30mA', w * 0.56, 262)
    // symbole du type
    const bx = w * 0.58
    const by = 290
    ctx.lineWidth = 3
    ctx.strokeStyle = '#1f2024'
    ctx.strokeRect(bx, by, 110, 64)
    ctx.beginPath()
    for (let i = 0; i <= 60; i++) {
      const x = bx + 10 + i * 1.5
      const y = by + 32 - Math.sin((i / 60) * Math.PI * 2) * 16
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    if (device.rcdType === 'A') {
      ctx.beginPath()
      for (let k = 0; k < 2; k++) {
        const x0 = bx + 12 + k * 46
        ctx.moveTo(x0, by + 58)
        ctx.quadraticCurveTo(x0 + 11, by + 36, x0 + 22, by + 58)
      }
      ctx.stroke()
    }
    // engrenage « Hpi »
    ctx.beginPath()
    ctx.arc(w * 0.9, 322, 18, 0, Math.PI * 2)
    ctx.stroke()

    ctx.font = `600 36px ${FONT}`
    ctx.fillText('DX³-ID', 30, 520)
    ctx.font = `800 104px ${FONT}`
    ctx.fillText('63A', 26, 628)
    ctx.strokeRect(30, 650, 130, 36)
    ctx.font = `600 24px ${FONT}`
    ctx.fillText('6000', 54, 678)

    ctx.font = `500 20px ${FONT}`
    ctx.fillText('Test frequently', w * 0.6, 520)
    ctx.fillText('Tester souvent', w * 0.6, 546)
    ctx.fillStyle = '#9b9ea4'
    roundRect(ctx, w * 0.62, 590, 150, 120, 10)
    ctx.fill()
    ctx.fillStyle = '#1f2024'
    ctx.font = `800 44px ${FONT}`
    ctx.fillText('T', w * 0.62 + 62, 668)
    legrand(ctx, 20, 812, 54, w * 0.5)
  })
}

export function bellFaceTexture(widthCm: number) {
  const w = Math.round(widthCm * PX)
  const h = Math.round(4.5 * PX)
  return canvasTexture(`bell-${w}`, w, h, (ctx) => {
    faceBase(ctx, w, h, 0)
    ctx.fillStyle = '#e4e6e9'
    ctx.fillRect(0, 0, w, 420)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#5b5f66'
      roundRect(ctx, w * 0.2, 90 + i * 46, w * 0.6, 22, 10)
      ctx.fill()
    }
    ctx.fillStyle = '#2b2d31'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.font = `800 48px ${FONT}`
    ctx.fillText('230V~', 22, 560)
    ctx.font = `600 34px ${FONT}`
    ctx.fillText('50 Hz', 22, 616)
    drawIcon(ctx, 'cloche', w - 70, 600, 56)
    legrand(ctx, 16, 812, 52, w - 32)
  })
}

/* ───────────────────────────── Effets ───────────────────────────── */

/** Halo radial blanc (teinté par la couleur du matériau). */
export function glowTexture() {
  return canvasTexture('glow', 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.25, 'rgba(255,255,255,0.55)')
    g.addColorStop(0.6, 'rgba(255,255,255,0.12)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })
}

/** Cadre lumineux (contour d'un module sélectionné). */
export function frameGlowTexture() {
  return canvasTexture('frame-glow', 256, 512, (ctx, w, h) => {
    ctx.shadowColor = 'rgba(255,255,255,1)'
    ctx.shadowBlur = 38
    ctx.strokeStyle = 'rgba(255,255,255,1)'
    ctx.lineWidth = 10
    roundRect(ctx, 46, 46, w - 92, h - 92, 18)
    ctx.stroke()
    ctx.shadowBlur = 12
    ctx.lineWidth = 4
    ctx.stroke()
  })
}

/** Ligne de balayage horizontale. */
export function scanTexture() {
  return canvasTexture('scan', 512, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(0.5, 'rgba(255,255,255,1)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })
}

/** Mur technique : dégradé + grille. */
export function wallTexture() {
  return canvasTexture('wall', 2048, 2048, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.46, 0, w / 2, h / 2, w * 0.62)
    g.addColorStop(0, '#1a2437')
    g.addColorStop(0.45, '#0e1524')
    g.addColorStop(1, '#05080f')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(120,200,255,0.035)'
    ctx.lineWidth = 1.5
    const step = 48
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    // fondu vers les bords
    const v = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.62)
    v.addColorStop(0, 'rgba(5,8,15,0)')
    v.addColorStop(1, 'rgba(5,8,15,1)')
    ctx.fillStyle = v
    ctx.fillRect(0, 0, w, h)
  })
}

/** Ombre portée douce du coffret sur le mur. */
export function shadowTexture() {
  return canvasTexture('shadow', 256, 512, (ctx, w, h) => {
    ctx.filter = 'blur(28px)'
    ctx.fillStyle = 'rgba(0,0,0,0.85)'
    roundRect(ctx, 46, 46, w - 92, h - 92, 20)
    ctx.fill()
  })
}

/** Autocollant « tester » (sous chaque interrupteur différentiel). */
export function testStickerTexture() {
  return canvasTexture('sticker', 300, 120, (ctx, w, h) => {
    ctx.fillStyle = '#f7f7f7'
    roundRect(ctx, 2, 2, w - 4, h - 4, 10)
    ctx.fill()
    ctx.strokeStyle = '#c8102e'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.fillStyle = '#c8102e'
    ctx.fillRect(18, 22, 90, 70)
    ctx.fillStyle = '#fff'
    ctx.fillRect(30, 34, 66, 46)
    ctx.fillStyle = '#c8102e'
    ctx.font = `700 26px ${FONT}`
    ctx.fillText('TEST', 128, 52)
    ctx.font = `500 20px ${FONT}`
    ctx.fillText('1 × / mois', 128, 84)
  })
}
