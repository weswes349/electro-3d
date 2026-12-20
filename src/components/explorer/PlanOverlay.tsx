import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useTransform } from 'framer-motion'
import { ChevronUp, Layers, MapPinned } from 'lucide-react'
import type { PanelContext } from '@/data'
import type { Equipment, PanelDevice } from '@/domain/types'
import { overviewProgress, transitionProgress, useExplorerStore } from '@/store/explorerStore'
import { useMappingStore, equipmentIdsOf } from '@/store/mappingStore'
import { buildSelection, circuitsOfDevice, deviceShortSpec, KIND_LABEL } from '@/lib/resolve'
import { useAnchorRect, useMediaQuery } from '@/lib/hooks'
import { ElectricalPlan } from '@/components/plan/ElectricalPlan'
import { DeviceInfoPanel } from './DeviceInfoPanel'
import { EquipmentInspector } from './EquipmentInspector'
import { CircuitList } from './CircuitList'
import { ColorDot, MappingBadge, cx } from '@/components/ui/Primitives'
import { TL } from '@/components/board3d/layout'

interface Props {
  ctx: PanelContext
  onLocateOnBoard: (deviceId: string) => void
}

/** Calque du plan électrique : apparaît pendant la transition cinématique. */
export function PlanOverlay({ ctx, onLocateOnBoard }: Props) {
  const phase = useExplorerStore((s) => s.phase)
  const selectedId = useExplorerStore((s) => s.selectedId)
  const editMode = useExplorerStore((s) => s.editMode)
  const overviewCircuitId = useExplorerStore((s) => s.overviewCircuitId)
  const overrides = useMappingStore((s) => s.overrides)
  const toggleEquipment = useMappingStore((s) => s.toggleEquipment)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const anchorRef = useRef<HTMLDivElement>(null)
  const [inspected, setInspected] = useState<string | null>(null)
  const [focusToken, setFocusToken] = useState(0)
  const [focusEq, setFocusEq] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [interactive, setInteractive] = useState(false)

  const mode: 'device' | 'overview' = selectedId ? 'device' : 'overview'
  const device = ctx.devices.find((d) => d.id === selectedId)

  // opacité pilotée par la progression de la transition (ou de la vue d'ensemble)
  const opacity = useTransform(() => {
    const t = transitionProgress.get()
    const a = Math.min(1, Math.max(0, (t - TL.planIn[0]) / (TL.planIn[1] - TL.planIn[0])))
    return Math.max(a, overviewProgress.get())
  })
  const planScale = useTransform(opacity, [0, 1], [0.94, 1])
  const planBlur = useTransform(opacity, (v) => `blur(${(1 - v) * 14}px)`)
  const planY = useTransform(opacity, [0, 1], [24, 0])
  useMotionValueEvent(opacity, 'change', (v) => setInteractive(v > 0.85))

  useAnchorRect(anchorRef, mode === 'device')

  const selection = useMemo(() => {
    if (mode === 'device' && device) return buildSelection(ctx, circuitsOfDevice(ctx, device), overrides, device)
    if (mode === 'overview' && overviewCircuitId) {
      const c = ctx.circuits.find((x) => x.id === overviewCircuitId)
      if (c) return buildSelection(ctx, [c], overrides, ctx.devices.find((d) => d.id === c.deviceId))
    }
    return null
  }, [mode, device, ctx, overrides, overviewCircuitId])

  const ambientColors = useMemo(() => {
    if (mode !== 'overview' || overviewCircuitId) return undefined
    const m: Record<string, string> = {}
    for (const c of ctx.circuits) for (const id of equipmentIdsOf(c, overrides)) m[id] ??= c.color
    return m
  }, [mode, overviewCircuitId, ctx.circuits, overrides])

  const energized = (phase === 'plan' && mode === 'device') || (phase === 'overview' && Boolean(overviewCircuitId))

  // sur petit écran, le plan se cadre automatiquement sur le circuit allumé
  useEffect(() => {
    if (!energized || isDesktop || !selection?.lit.length) return
    const t = window.setTimeout(() => setFocusToken((n) => n + 1), 1400)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [energized, isDesktop, selection?.device?.id, overviewCircuitId])

  const singleCircuit = selection?.circuits.length === 1 ? selection.circuits[0] : undefined
  const onEquipmentClick = (eq: Equipment) => {
    if (editMode && singleCircuit) toggleEquipment(singleCircuit, eq.id)
    setInspected(eq.id)
  }

  const showEquipments = () => {
    setFocusToken((n) => n + 1)
    setSheetOpen(false)
  }
  const focusEquipment = (id: string) => {
    setFocusEq(null)
    requestAnimationFrame(() => setFocusEq(id))
    setInspected(id)
    setSheetOpen(false)
  }

  if (!ctx.plan) return null

  const planCard = (
    <motion.section
      style={{ scale: planScale, filter: planBlur, y: planY }}
      className="glass relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl"
    >
      <header className="flex items-center justify-between gap-3 border-b border-white/5 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] tracking-[0.2em] text-slate-400 uppercase">
            <MapPinned className="size-3.5 text-volt-400" /> Plan électrique {ctx.plan.reference}
          </div>
          <div className="truncate text-sm text-slate-300">
            {ctx.dataset.building.programme} · {ctx.dwellingName} · {ctx.plan.revision} du {ctx.plan.date}
          </div>
        </div>
        {selection && (
          <div className="hidden items-center gap-2 sm:flex">
            <MappingBadge status={selection.mapping} />
          </div>
        )}
      </header>
      <div className="relative min-h-0 flex-1">
        <ElectricalPlan
          plan={ctx.plan}
          selection={selection}
          energized={energized}
          ambientColors={ambientColors}
          editMode={editMode && Boolean(singleCircuit)}
          inspectedId={inspected}
          onInspect={setInspected}
          onEquipmentClick={onEquipmentClick}
          focusToken={focusToken}
          focusEquipmentId={focusEq}
        />
        <EquipmentInspector ctx={ctx} equipmentId={inspected} onClose={() => setInspected(null)} />
        {editMode && singleCircuit && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-volt-400/40 bg-volt-400/15 px-4 py-1.5 text-xs font-medium text-volt-200">
            Mode édition — {singleCircuit.deviceId} · {singleCircuit.name}
          </div>
        )}
        <AnimatePresence>
          {selection && energized && selection.lit.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 top-6 mx-auto w-fit rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-200"
            >
              Aucun équipement associé à ce départ — circuit à identifier sur site.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  )

  const circuitHeader = device && selection && (
    <div className="pointer-events-none flex min-w-0 flex-col justify-end">
      <div className="text-[11px] tracking-[0.2em] text-slate-400 uppercase">Circuit sélectionné</div>
      <div className="mt-1 flex items-center gap-2">
        <ColorDot color={selection.color} size={9} />
        <span className="font-mono text-sm font-semibold text-white">{device.id}</span>
        <span className="font-mono text-xs text-slate-400">{deviceShortSpec(device)}</span>
      </div>
      <div className="mt-0.5 truncate text-base font-semibold text-white">
        {device.kind === 'differentiel' ? `${selection.circuits.length} circuits protégés` : selection.circuits[0]?.name ?? 'Non identifié'}
      </div>
      {selection.circuits[0] && device.kind !== 'differentiel' && (
        <div className="text-xs text-slate-400">{KIND_LABEL[selection.circuits[0].kind]}</div>
      )}
    </div>
  )

  /* ───────────── vue d'ensemble (sans disjoncteur) ───────────── */
  const overviewAside = (
    <motion.aside style={{ opacity }} className="glass flex min-h-0 flex-col rounded-3xl p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
        <Layers className="size-4 text-volt-400" /> Circuits du tableau {ctx.panel.code}
      </div>
      <p className="mb-3 text-xs text-slate-400">Sélectionnez un circuit pour l’afficher sur le plan. Correspondances de démonstration.</p>
      <CircuitList
        ctx={ctx}
        compact
        activeId={ctx.circuits.find((c) => c.id === overviewCircuitId)?.deviceId ?? null}
        onPick={(d: PanelDevice) => {
          if (d.kind === 'differentiel') return
          const s = useExplorerStore.getState()
          s.set({ overviewCircuitId: s.overviewCircuitId === d.circuitId ? null : d.circuitId ?? null })
          setFocusToken((n) => n + 1)
        }}
      />
      {overviewCircuitId && (
        <button
          onClick={() => {
            const c = ctx.circuits.find((x) => x.id === overviewCircuitId)
            if (c) onLocateOnBoard(c.deviceId)
          }}
          className="mt-3 rounded-2xl border border-volt-400/30 bg-volt-400/10 px-4 py-2.5 text-sm font-medium text-volt-200 transition hover:bg-volt-400/20"
        >
          Repérer ce disjoncteur sur le tableau
        </button>
      )}
    </motion.aside>
  )

  return (
    <div className={cx('fixed inset-0 z-20 flex flex-col px-3 pt-[76px] pb-3 sm:px-4 sm:pb-4', !interactive && 'pointer-events-none')}>
      {isDesktop ? (
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(320px,380px)_1fr] gap-4">
          {mode === 'device' ? (
            <div className="flex min-h-0 flex-col gap-3">
              <div ref={anchorRef} className="relative h-[30vh] min-h-[190px] shrink-0">
                <div className="absolute inset-x-0 bottom-0 flex justify-center">
                  <motion.div style={{ opacity }} className="rounded-full border border-white/10 bg-ink-900/60 px-3 py-1 text-[11px] text-slate-400 backdrop-blur">
                    Disjoncteur extrait du tableau
                  </motion.div>
                </div>
              </div>
              {device && selection && (
                <motion.div style={{ opacity }} className="flex min-h-0 flex-1">
                  <DeviceInfoPanel
                    ctx={ctx}
                    device={device}
                    selection={selection}
                    onShowEquipments={showEquipments}
                    onFocusEquipment={focusEquipment}
                    className="flex-1"
                  />
                </motion.div>
              )}
            </div>
          ) : (
            overviewAside
          )}
          <motion.div style={{ opacity }} className="flex min-h-0">
            {planCard}
          </motion.div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5">
          {mode === 'device' ? (
            <div className="flex h-[128px] shrink-0 items-stretch gap-3">
              <div ref={anchorRef} className="w-[92px] shrink-0" />
              <motion.div style={{ opacity }} className="flex min-w-0 flex-1 items-end pb-1">
                {circuitHeader}
              </motion.div>
            </div>
          ) : null}
          <motion.div style={{ opacity }} className="flex min-h-0 flex-1">
            {planCard}
          </motion.div>
          {mode === 'device' && device && selection && (
            <>
              <motion.button
                style={{ opacity }}
                onClick={() => setSheetOpen(true)}
                className="glass flex shrink-0 items-center justify-between rounded-2xl px-4 py-3 text-left"
              >
                <span className="text-sm text-slate-200">
                  Fiche {device.id} · <span className="text-slate-400">{selection.lit.length} équipement(s)</span>
                </span>
                <ChevronUp className="size-4 text-slate-400" />
              </motion.button>
              <AnimatePresence>
                {sheetOpen && (
                  <motion.div
                    className="fixed inset-0 z-40 flex flex-col justify-end bg-black/50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSheetOpen(false)}
                  >
                    <motion.div
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      exit={{ y: '100%' }}
                      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                      className="flex max-h-[82vh] min-h-0 flex-col"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-white/30" />
                      <DeviceInfoPanel
                        ctx={ctx}
                        device={device}
                        selection={selection}
                        onShowEquipments={showEquipments}
                        onFocusEquipment={focusEquipment}
                        className="rounded-b-none"
                      />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
          {mode === 'overview' && <div className="max-h-[34vh] min-h-0 shrink-0">{overviewAside}</div>}
        </div>
      )}
    </div>
  )
}
