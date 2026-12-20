import { useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from 'react-zoom-pan-pinch'
import { Maximize2, Minus, Plus, ScanSearch } from 'lucide-react'
import type { Equipment, FloorPlan, Vec2 } from '@/domain/types'
import type { Selection } from '@/lib/resolve'
import { PlanSymbol } from './PlanSymbols'

export interface ElectricalPlanProps {
  plan: FloorPlan
  selection: Selection | null
  /** true = équipements allumés (animation d'allumage) */
  energized: boolean
  /** couleurs d'ambiance (vue d'ensemble) : équipement → couleur du circuit */
  ambientColors?: Record<string, string>
  editMode?: boolean
  inspectedId?: string | null
  onInspect?: (id: string | null) => void
  onEquipmentClick?: (eq: Equipment) => void
  focusToken?: number
  focusEquipmentId?: string | null
}

const NEUTRAL = '#8ea3bf'
const WALL = '#c9d4e6'

const polygonPoints = (pts: Vec2[]) => pts.map((p) => p.join(',')).join(' ')

function flowPath(from: Vec2, to: Vec2) {
  const [x1, y1] = from
  const [x2, y2] = to
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const k = Math.min(60, len * 0.22)
  return `M${x1} ${y1} Q${mx - (dy / len) * k} ${my + (dx / len) * k} ${x2} ${y2}`
}

function doorPath(hinge: Vec2, r: number, closed: number, open: number) {
  const rad = (a: number) => (a * Math.PI) / 180
  const [hx, hy] = hinge
  const cx = hx + r * Math.cos(rad(closed))
  const cy = hy + r * Math.sin(rad(closed))
  const ox = hx + r * Math.cos(rad(open))
  const oy = hy + r * Math.sin(rad(open))
  const sweep = open > closed ? 1 : 0
  return {
    leaf: `M${hx} ${hy} L${ox} ${oy}`,
    arc: `M${cx} ${cy} A${r} ${r} 0 0 ${sweep} ${ox} ${oy}`,
  }
}

const isLight = (t: Equipment['type']) => t === 'light' || t === 'applique'
const isCommand = (t: Equipment['type']) => t === 'switch' || t === 'switch-temoin' || t === 'va-et-vient' || t === 'double'
const isHeating = (t: Equipment['type']) => t === 'rayonnant' || t === 'seche-serviettes'

export function ElectricalPlan({
  plan,
  selection,
  energized,
  ambientColors,
  editMode = false,
  inspectedId,
  onInspect,
  onEquipmentClick,
  focusToken = 0,
  focusEquipmentId,
}: ElectricalPlanProps) {
  const tw = useRef<ReactZoomPanPinchRef>(null)
  const [vx, vy, vw, vh] = plan.viewBox

  const litMap = useMemo(() => {
    const m = new Map<string, string>()
    selection?.lit.forEach((l) => m.set(l.equipment.id, l.color))
    return m
  }, [selection])

  const colors = useMemo(() => [...new Set(selection?.lit.map((l) => l.color) ?? [])], [selection])
  const byId = useMemo(() => new Map(plan.equipments.map((e) => [e.id, e])), [plan])

  const focusBox = useMemo(() => {
    const pts = selection?.lit.map((l) => [l.equipment.x, l.equipment.y] as Vec2) ?? []
    if (!pts.length) return null
    const xs = pts.map((p) => p[0])
    const ys = pts.map((p) => p[1])
    const pad = 34
    const x = Math.min(...xs) - pad
    const y = Math.min(...ys) - pad
    return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y }
  }, [selection])

  // recentrage demandé (« voir les équipements associés »)
  useEffect(() => {
    if (!focusToken) return
    const api = tw.current
    if (!api) return
    if (focusBox) api.zoomToElement('plan-focus-box' as unknown as HTMLElement, undefined, 700, 'easeInOutCubic')
    else api.resetTransform(600)
  }, [focusToken, focusBox])

  useEffect(() => {
    if (!focusEquipmentId) return
    tw.current?.zoomToElement(`eq-${focusEquipmentId}` as unknown as HTMLElement, 3.2, 650, 'easeInOutCubic')
  }, [focusEquipmentId])

  const origin = plan.origin

  return (
    <div className="relative h-full w-full overflow-hidden">
      <TransformWrapper
        ref={tw}
        minScale={0.7}
        maxScale={8}
        initialScale={1}
        centerOnInit
        limitToBounds={false}
        wheel={{ step: 0.12 }}
        doubleClick={{ mode: 'zoomIn', step: 0.7 }}
        pinch={{ step: 6 }}
      >
        <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }} contentStyle={{ width: '100%', height: '100%' }}>
          <svg
            viewBox={`${vx} ${vy} ${vw} ${vh}`}
            className="h-full w-full select-none"
            preserveAspectRatio="xMidYMid meet"
            onClick={() => onInspect?.(null)}
          >
            <defs>
              <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="4" height="4" fill="#9fb0c8" />
                <line x1="0" y1="0" x2="0" y2="4" stroke="#5b6b84" strokeWidth="1.6" />
              </pattern>
              <pattern id="deck" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="#1b2740" strokeWidth="1" />
              </pattern>
              <pattern id="floor-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M10 0 L0 0 0 10" fill="none" stroke="#14203a" strokeWidth="0.4" />
              </pattern>
              <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.2" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              {colors.map((c) => (
                <radialGradient key={c} id={`glow-${c.slice(1)}`}>
                  <stop offset="0%" stopColor={c} stopOpacity={0.85} />
                  <stop offset="35%" stopColor={c} stopOpacity={0.32} />
                  <stop offset="100%" stopColor={c} stopOpacity={0} />
                </radialGradient>
              ))}
            </defs>

            {/* ── pièces ── */}
            {plan.rooms.map((room) => (
              <polygon
                key={room.id}
                points={polygonPoints(room.polygon)}
                fill={room.exterior ? 'url(#deck)' : '#0b1324'}
                stroke="none"
              />
            ))}
            {plan.rooms
              .filter((r) => !r.exterior)
              .map((room) => (
                <polygon key={`g-${room.id}`} points={polygonPoints(room.polygon)} fill="url(#floor-grid)" />
              ))}

            {/* pièces concernées par le circuit */}
            <AnimatePresence>
              {energized &&
                selection?.rooms.map((room) => (
                  <motion.polygon
                    key={`hl-${room.id}`}
                    points={polygonPoints(room.polygon)}
                    fill={selection.color}
                    stroke={selection.color}
                    strokeWidth={1.4}
                    initial={{ fillOpacity: 0, strokeOpacity: 0 }}
                    animate={{ fillOpacity: 0.1, strokeOpacity: 0.75 }}
                    exit={{ fillOpacity: 0, strokeOpacity: 0, transition: { duration: 0.3 } }}
                    transition={{ duration: 0.7, delay: 0.15 }}
                    filter="url(#soft-glow)"
                  />
                ))}
            </AnimatePresence>

            {/* ── mobilier (indicatif) ── */}
            <g stroke="#2c3a55" strokeWidth={0.8} fill="none">
              {plan.furniture.map((f, i) => {
                switch (f.kind) {
                  case 'rect':
                    return <rect key={i} x={f.x} y={f.y} width={f.w} height={f.h} rx={f.r ?? 0} strokeDasharray={f.dashed ? '3 2' : undefined} />
                  case 'bed':
                    return (
                      <g key={i}>
                        <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={2} />
                        <rect x={f.x + 6} y={f.y + 4} width={f.w / 2 - 9} height={12} rx={3} />
                        <rect x={f.x + f.w / 2 + 3} y={f.y + 4} width={f.w / 2 - 9} height={12} rx={3} />
                        <line x1={f.x} y1={f.y + 24} x2={f.x + f.w} y2={f.y + 24} />
                      </g>
                    )
                  case 'shower':
                    return (
                      <g key={i}>
                        <rect x={f.x} y={f.y} width={f.w} height={f.h} />
                        <line x1={f.x} y1={f.y + f.h} x2={f.x + f.w} y2={f.y} />
                        <circle cx={f.x + f.w * 0.75} cy={f.y + f.h * 0.75} r={1.8} />
                      </g>
                    )
                  case 'hob':
                    return (
                      <g key={i}>
                        <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={1.5} />
                        <circle cx={f.x + f.w * 0.3} cy={f.y + f.h * 0.3} r={4} />
                        <circle cx={f.x + f.w * 0.7} cy={f.y + f.h * 0.3} r={3.2} />
                        <circle cx={f.x + f.w * 0.3} cy={f.y + f.h * 0.72} r={3.2} />
                        <circle cx={f.x + f.w * 0.7} cy={f.y + f.h * 0.72} r={4} />
                      </g>
                    )
                  case 'sink':
                    return (
                      <g key={i}>
                        <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={3} />
                        <rect x={f.x + 3} y={f.y + 3} width={f.w - 6} height={f.h - 6} rx={3} />
                      </g>
                    )
                  case 'toilet':
                    return (
                      <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.rotation})`}>
                        <rect x={-7} y={10} width={14} height={6} rx={1.5} />
                        <ellipse cx={0} cy={0} rx={6.5} ry={10} />
                      </g>
                    )
                  case 'circle':
                    return <circle key={i} cx={f.x} cy={f.y} r={f.r} strokeDasharray="2 2.5" opacity={0.7} />
                  case 'line':
                    return <line key={i} x1={f.from[0]} y1={f.from[1]} x2={f.to[0]} y2={f.to[1]} strokeDasharray={f.dashed ? '3 2' : undefined} />
                }
              })}
            </g>

            {/* ── portes ── */}
            <g fill="none" stroke="#4b5b78" strokeWidth={0.8}>
              {plan.doors.map((d, i) => {
                const p = doorPath(d.hinge, d.radius, d.closedAngle, d.openAngle)
                return (
                  <g key={i}>
                    <path d={p.arc} strokeDasharray="2.5 2" />
                    <path d={p.leaf} strokeWidth={1.2} />
                  </g>
                )
              })}
            </g>

            {/* ── fenêtres ── */}
            {plan.windows.map((w, i) => (
              <g key={i} stroke="#5fc8ea" strokeWidth={0.8}>
                <line x1={w.from[0]} y1={w.from[1] - 2.6} x2={w.to[0]} y2={w.to[1] - 2.6} />
                <line x1={w.from[0]} y1={w.from[1]} x2={w.to[0]} y2={w.to[1]} />
                <line x1={w.from[0]} y1={w.from[1] + 2.6} x2={w.to[0]} y2={w.to[1] + 2.6} />
              </g>
            ))}

            {/* ── murs ── */}
            <g strokeLinecap="square">
              {plan.walls.map((w, i) => (
                <line
                  key={i}
                  x1={w.from[0]}
                  y1={w.from[1]}
                  x2={w.to[0]}
                  y2={w.to[1]}
                  stroke={w.exterior ? 'url(#hatch)' : WALL}
                  strokeWidth={w.thickness}
                  strokeLinecap="butt"
                />
              ))}
            </g>

            {/* ── libellés des pièces ── */}
            {plan.rooms.map((room) => {
              const hl = energized && selection?.rooms.some((r) => r.id === room.id)
              return (
                <g key={`lbl-${room.id}`} pointerEvents="none">
                  <text
                    x={room.label[0]}
                    y={room.label[1]}
                    textAnchor="middle"
                    fontSize={room.exterior ? 7.5 : 8.5}
                    fontWeight={hl ? 700 : 500}
                    letterSpacing={0.6}
                    fill={hl ? selection!.color : '#5d6f8f'}
                    style={{ textTransform: 'uppercase', transition: 'fill .4s' }}
                    fontFamily="Inter Variable, sans-serif"
                  >
                    {room.name.toUpperCase()}
                  </text>
                  {room.sublabel && (
                    <text
                      x={room.sublabel.at[0]}
                      y={room.sublabel.at[1]}
                      textAnchor="middle"
                      fontSize={6.5}
                      letterSpacing={0.5}
                      fill="#4a5a78"
                      fontFamily="Inter Variable, sans-serif"
                    >
                      {room.sublabel.text.toUpperCase()}
                    </text>
                  )}
                </g>
              )
            })}

            {/* ── liaisons de commande (interrupteur → point lumineux) ── */}
            <g fill="none">
              {plan.equipments
                .filter((e) => e.commands?.length)
                .flatMap((sw) =>
                  sw.commands!.map((target) => {
                    const t = byId.get(target)
                    if (!t) return null
                    const c = energized && litMap.has(sw.id) ? litMap.get(sw.id)! : '#3b4a66'
                    return (
                      <path
                        key={`${sw.id}-${target}`}
                        d={flowPath([sw.x, sw.y], [t.x, t.y])}
                        stroke={c}
                        strokeWidth={0.7}
                        opacity={energized && litMap.has(sw.id) ? 0.9 : 0.8}
                        style={{ transition: 'stroke .4s' }}
                      />
                    )
                  }),
                )}
            </g>

            {/* ── flux d'énergie depuis le tableau ── */}
            <AnimatePresence>
              {energized &&
                selection?.lit
                  .filter((l) => !isCommand(l.equipment.type))
                  .map((l) => {
                    const d = flowPath(origin, [l.equipment.x, l.equipment.y])
                    const delay = Math.hypot(l.equipment.x - origin[0], l.equipment.y - origin[1]) / 700
                    return (
                      <motion.g key={`flow-${l.equipment.id}`} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
                        <motion.path
                          d={d}
                          fill="none"
                          stroke={l.color}
                          strokeWidth={0.9}
                          strokeOpacity={0.35}
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.7, delay, ease: 'easeOut' }}
                        />
                        <motion.path
                          d={d}
                          fill="none"
                          stroke={l.color}
                          strokeWidth={1.3}
                          strokeDasharray="2 10"
                          strokeLinecap="round"
                          className="animate-flow"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.9 }}
                          transition={{ duration: 0.4, delay: delay + 0.6 }}
                          filter="url(#soft-glow)"
                        />
                      </motion.g>
                    )
                  })}
            </AnimatePresence>

            {/* ── effets lumineux par type d'équipement ── */}
            <AnimatePresence>
              {energized &&
                selection?.lit.map((l) => {
                  const e = l.equipment
                  const delay = Math.hypot(e.x - origin[0], e.y - origin[1]) / 700 + 0.55
                  const key = `fx-${e.id}`
                  if (isLight(e.type)) {
                    return (
                      <motion.circle
                        key={key}
                        cx={e.x}
                        cy={e.y}
                        r={e.type === 'applique' ? 38 : 62}
                        fill={`url(#glow-${l.color.slice(1)})`}
                        style={{ mixBlendMode: 'screen' }}
                        pointerEvents="none"
                        initial={{ opacity: 0, scale: 0.3 }}
                        animate={{ opacity: [0, 1, 0.25, 0.95, 0.8], scale: [0.3, 1, 1, 1.05, 1] }}
                        exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.35 } }}
                        transition={{ duration: 1.2, delay, times: [0, 0.2, 0.35, 0.6, 1] }}
                      />
                    )
                  }
                  if (isCommand(e.type)) {
                    return (
                      <motion.circle
                        key={key}
                        cx={e.x}
                        cy={e.y}
                        r={5}
                        fill={l.color}
                        pointerEvents="none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.35 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay }}
                        filter="url(#soft-glow)"
                      />
                    )
                  }
                  if (isHeating(e.type)) {
                    const vertical = e.rotation === 90
                    return (
                      <motion.g
                        key={key}
                        pointerEvents="none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.3 } }}
                        transition={{ delay, duration: 0.5 }}
                      >
                        <rect
                          x={e.x - (vertical ? 9 : 20)}
                          y={e.y - (vertical ? 20 : 9)}
                          width={vertical ? 18 : 40}
                          height={vertical ? 40 : 18}
                          rx={6}
                          fill={l.color}
                          opacity={0.18}
                          filter="url(#soft-glow)"
                        />
                        {[-8, 0, 8].map((o, i) => {
                          const bx = vertical ? e.x + 8 : e.x + o
                          const by = vertical ? e.y + o : e.y + 7
                          const d = vertical
                            ? `M${bx} ${by} q3 -2 6 0 t6 0`
                            : `M${bx} ${by} q-2 3 0 6 t0 6`
                          return (
                            <motion.path
                              key={o}
                              d={d}
                              fill="none"
                              stroke={l.color}
                              strokeWidth={1}
                              strokeLinecap="round"
                              animate={vertical ? { x: [0, 7], opacity: [0, 1, 0] } : { y: [0, 7], opacity: [0, 1, 0] }}
                              transition={{ duration: 1.6, repeat: Infinity, delay: delay + i * 0.35, ease: 'easeOut' }}
                            />
                          )
                        })}
                      </motion.g>
                    )
                  }
                  // prises, VR, hotte, IC… : halo pulsé
                  return (
                    <motion.g key={key} pointerEvents="none" exit={{ opacity: 0, transition: { duration: 0.3 } }}>
                      <motion.circle
                        cx={e.x}
                        cy={e.y}
                        r={7.5}
                        fill={l.color}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.22 }}
                        transition={{ delay, duration: 0.4 }}
                        filter="url(#soft-glow)"
                      />
                      <motion.circle
                        cx={e.x}
                        cy={e.y}
                        r={7.5}
                        fill="none"
                        stroke={l.color}
                        strokeWidth={1.1}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: [0, 0.95, 0], scale: [0.6, 1.7, 2.3] }}
                        transition={{ delay, duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                      />
                    </motion.g>
                  )
                })}
            </AnimatePresence>

            {/* ── symboles ── */}
            {plan.equipments.map((e) => {
              const litColor = litMap.get(e.id)
              const on = energized && Boolean(litColor)
              const color = on ? litColor! : ambientColors?.[e.id] ?? NEUTRAL
              const inspected = inspectedId === e.id
              return (
                <g
                  key={e.id}
                  id={`eq-${e.id}`}
                  transform={`translate(${e.x} ${e.y}) rotate(${e.rotation ?? 0})`}
                  className="cursor-pointer"
                  opacity={e.onPlan ? 1 : 0.75}
                  onClick={(ev) => {
                    ev.stopPropagation()
                    onEquipmentClick?.(e)
                  }}
                  onMouseEnter={() => onInspect?.(e.id)}
                  style={{ transition: 'opacity .3s' }}
                >
                  <circle r={isLight(e.type) ? 10 : 8} fill="transparent" />
                  {(inspected || (editMode && on)) && (
                    <circle
                      r={isLight(e.type) ? 12 : e.type === 'rayonnant' ? 17 : 9.5}
                      fill="none"
                      stroke={editMode ? (on ? color : '#ffffff') : '#ffffff'}
                      strokeWidth={0.8}
                      strokeDasharray={editMode && !on ? '2 2' : undefined}
                      opacity={0.9}
                    />
                  )}
                  <g filter={on ? 'url(#soft-glow)' : undefined}>
                    <PlanSymbol type={e.type} color={color} active={on} indicative={!e.onPlan} />
                  </g>
                </g>
              )
            })}

            {/* repère du tableau */}
            <g pointerEvents="none">
              <circle cx={origin[0]} cy={origin[1]} r={14} fill="none" stroke="#3ee8ff" strokeWidth={0.6} opacity={0.5} className="animate-pulse-soft" style={{ transformOrigin: `${origin[0]}px ${origin[1]}px` }} />
            </g>

            {focusBox && (
              <rect id="plan-focus-box" x={focusBox.x} y={focusBox.y} width={focusBox.w} height={focusBox.h} fill="none" pointerEvents="none" />
            )}
          </svg>
        </TransformComponent>
        <PlanControls api={tw} onFocus={focusBox ? () => tw.current?.zoomToElement('plan-focus-box' as unknown as HTMLElement, undefined, 600) : undefined} />
      </TransformWrapper>
    </div>
  )
}

function PlanControls({ api, onFocus }: { api: React.RefObject<ReactZoomPanPinchRef | null>; onFocus?: () => void }) {
  const btn =
    'grid size-10 place-items-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-95'
  return (
    <div className="glass-soft absolute right-3 bottom-3 z-10 flex flex-col gap-0.5 rounded-2xl p-1">
      <button className={btn} onClick={() => api.current?.zoomIn(0.4)} aria-label="Zoomer">
        <Plus className="size-4" />
      </button>
      <button className={btn} onClick={() => api.current?.zoomOut(0.4)} aria-label="Dézoomer">
        <Minus className="size-4" />
      </button>
      <button className={btn} onClick={() => api.current?.resetTransform(500)} aria-label="Vue entière">
        <Maximize2 className="size-4" />
      </button>
      {onFocus && (
        <button className={btn} onClick={onFocus} aria-label="Cadrer le circuit">
          <ScanSearch className="size-4" />
        </button>
      )}
    </div>
  )
}
