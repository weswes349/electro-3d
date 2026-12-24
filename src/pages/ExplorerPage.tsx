import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { animate, motion } from 'framer-motion'
import { findPanelBySlug } from '@/data'
import { overviewProgress, transitionProgress, useExplorerStore } from '@/store/explorerStore'
import { BoardScene } from '@/components/board3d/BoardScene'
import { TopBar } from '@/components/explorer/TopBar'
import { BoardHud } from '@/components/explorer/BoardHud'
import { PlanOverlay } from '@/components/explorer/PlanOverlay'
import { useFontsReady } from '@/lib/hooks'
import { Logo } from '@/components/ui/Primitives'

const OPEN_DURATION = 2.9
const CLOSE_DURATION = 2.5

export default function ExplorerPage() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const ctx = useMemo(() => findPanelBySlug(slug), [slug])
  const fontsReady = useFontsReady()
  const locateTimer = useRef<number | undefined>(undefined)
  const deepLinkTimer = useRef<number | undefined>(undefined)

  // remise à zéro à l'entrée / sortie de la page
  useEffect(() => {
    transitionProgress.set(0)
    overviewProgress.set(0)
    useExplorerStore.getState().set({
      phase: 'board',
      selectedId: null,
      hoveredId: null,
      locateId: null,
      overviewCircuitId: null,
      listOpen: false,
      editMode: false,
    })
    return () => {
      document.body.style.cursor = ''
    }
  }, [slug])

  /** Tableau → plan : sortie, rotation, apparition du plan. */
  const openDevice = useCallback((id: string) => {
    const s = useExplorerStore.getState()
    if (s.phase !== 'board') return
    s.set({ selectedId: id, hoveredId: null, locateId: null, phase: 'opening', listOpen: false, editMode: false })
    setParams({ disjoncteur: id }, { replace: true })
    animate(transitionProgress, 1, {
      duration: OPEN_DURATION,
      ease: 'linear',
      onComplete: () => useExplorerStore.getState().set({ phase: 'plan' }),
    })
  }, [setParams])

  /** Plan → tableau : extinction, fondu du plan, rotation inverse, réinsertion. */
  const closeToBoard = useCallback(() => {
    const s = useExplorerStore.getState()
    if (s.phase === 'overview') {
      s.set({ phase: 'closing', editMode: false })
      animate(overviewProgress, 0, {
        duration: 0.8,
        ease: [0.4, 0, 0.2, 1],
        onComplete: () => useExplorerStore.getState().set({ phase: 'board', overviewCircuitId: null }),
      })
      setParams({}, { replace: true })
      return
    }
    if (s.phase !== 'plan') return
    s.set({ phase: 'closing', editMode: false })
    setParams({}, { replace: true })
    // 1. les points lumineux s'éteignent, puis 2. le plan disparaît et le disjoncteur revient
    window.setTimeout(() => {
      animate(transitionProgress, 0, {
        duration: CLOSE_DURATION,
        ease: 'linear',
        onComplete: () => useExplorerStore.getState().set({ phase: 'board', selectedId: null }),
      })
    }, 450)
  }, [setParams])

  const openOverview = useCallback(() => {
    const s = useExplorerStore.getState()
    if (s.phase !== 'board') return
    s.set({ phase: 'overview', listOpen: false, hoveredId: null })
    setParams({ vue: 'plan' }, { replace: true })
    animate(overviewProgress, 1, { duration: 0.9, ease: [0.22, 1, 0.36, 1] })
  }, [setParams])

  const locateOnBoard = useCallback(
    (deviceId: string) => {
      closeToBoard()
      window.clearTimeout(locateTimer.current)
      window.setTimeout(() => useExplorerStore.getState().set({ locateId: deviceId, hoveredId: null }), 700)
      locateTimer.current = window.setTimeout(() => useExplorerStore.getState().set({ locateId: null }), 4800)
    },
    [closeToBoard],
  )

  // liens profonds : ?disjoncteur=D16 ou ?vue=plan
  const deepLinkDone = useRef(false)
  useEffect(() => {
    if (!ctx || !fontsReady || deepLinkDone.current) return
    deepLinkDone.current = true
    const d = params.get('disjoncteur')
    const v = params.get('vue')
    if (d && ctx.devices.some((x) => x.id === d && x.kind !== 'obturateur')) {
      deepLinkTimer.current = window.setTimeout(() => openDevice(d), 2300)
    } else if (v === 'plan') {
      deepLinkTimer.current = window.setTimeout(openOverview, 1500)
    }
  }, [ctx, fontsReady, params, openDevice, openOverview])
  useEffect(() => () => window.clearTimeout(deepLinkTimer.current), [])

  // Échap = retour
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeToBoard()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeToBoard])

  if (!ctx) return <PanelMessage title="Tableau introuvable" text="Ce QR code ne correspond à aucun tableau enregistré." />
  if (!ctx.panel.modeled)
    return <PanelMessage title={`Tableau ${ctx.panel.code}`} text="Ce tableau n’est pas encore modélisé en 3D." />

  return (
    <div className="bg-tech fixed inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: fontsReady ? 1 : 0 }}
        transition={{ duration: 1.2 }}
      >
        {fontsReady && <BoardScene ctx={ctx} onOpen={openDevice} />}
      </motion.div>
      <TopBar ctx={ctx} onBack={closeToBoard} />
      <BoardHud ctx={ctx} onOpen={openDevice} onOverview={openOverview} />
      <PlanOverlay ctx={ctx} onLocateOnBoard={locateOnBoard} />
      {/* vignettage */}
      <div className="pointer-events-none fixed inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(2,4,9,0.65))]" />
    </div>
  )
}

function PanelMessage({ title, text }: { title: string; text: string }) {
  return (
    <div className="bg-tech fixed inset-0 grid place-items-center p-6">
      <div className="glass max-w-sm rounded-3xl p-6 text-center">
        <Logo />
        <h1 className="mt-5 text-lg font-semibold text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-400">{text}</p>
      </div>
    </div>
  )
}
