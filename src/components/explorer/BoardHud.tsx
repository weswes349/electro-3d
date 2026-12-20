import { AnimatePresence, motion } from 'framer-motion'
import { List, Map as MapIcon, Minus, Palette, Plus, RotateCcw, X, Hand, MousePointerClick } from 'lucide-react'
import type { PanelContext } from '@/data'
import { useExplorerStore } from '@/store/explorerStore'
import { useMediaQuery } from '@/lib/hooks'
import { CircuitList } from './CircuitList'
import { IconButton } from '@/components/ui/Primitives'

interface Props {
  ctx: PanelContext
  onOpen: (id: string) => void
  onOverview: () => void
}

/** Commandes visibles en vue « tableau ». */
export function BoardHud({ ctx, onOpen, onOverview }: Props) {
  const phase = useExplorerStore((s) => s.phase)
  const listOpen = useExplorerStore((s) => s.listOpen)
  const showColors = useExplorerStore((s) => s.showCircuitColors)
  const hoveredId = useExplorerStore((s) => s.hoveredId)
  const set = useExplorerStore((s) => s.set)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const visible = phase === 'board'
  const touch = useMediaQuery('(pointer: coarse)')

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="hud"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ delay: 0.15 }}
          className="pointer-events-none fixed inset-0 z-10"
        >
          {/* commandes de vue */}
          <div className="glass-soft pointer-events-auto absolute top-1/2 right-3 flex -translate-y-1/2 flex-col gap-1 rounded-2xl p-1 sm:right-5">
            <IconButton label="Liste des circuits" active={listOpen} onClick={() => set({ listOpen: !listOpen })}>
              <List className="size-5" />
            </IconButton>
            <IconButton label="Couleurs des circuits" active={showColors} onClick={() => set({ showCircuitColors: !showColors })}>
              <Palette className="size-5" />
            </IconButton>
            <IconButton label="Plan électrique (vue d’ensemble)" onClick={onOverview}>
              <MapIcon className="size-5" />
            </IconButton>
            <div className="mx-2 my-1 h-px bg-white/10" />
            <IconButton label="Zoomer" onClick={() => useExplorerStore.getState().requestZoom(1)}>
              <Plus className="size-5" />
            </IconButton>
            <IconButton label="Dézoomer" onClick={() => useExplorerStore.getState().requestZoom(-1)}>
              <Minus className="size-5" />
            </IconButton>
            <IconButton label="Vue générale" onClick={() => useExplorerStore.getState().requestResetView()}>
              <RotateCcw className="size-5" />
            </IconButton>
          </div>

          {/* aide */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.6, duration: 0.6 }}
            className="absolute inset-x-0 bottom-5 flex justify-center px-4"
          >
            <div className="glass-soft flex items-center gap-3 rounded-full px-4 py-2 text-xs text-slate-300 sm:text-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-volt-400 opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-volt-400" />
              </span>
              {touch ? (
                <span className="flex items-center gap-2">
                  <Hand className="size-4 text-slate-400" /> Touchez un disjoncteur · glissez pour pivoter · pincez pour zoomer
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <MousePointerClick className="size-4 text-slate-400" /> Cliquez sur un disjoncteur · glissez pour tourner autour · molette pour zoomer
                </span>
              )}
            </div>
          </motion.div>

          {/* tiroir des circuits */}
          <AnimatePresence>
            {listOpen && (
              <motion.div
                key="drawer"
                initial={isDesktop ? { x: -40, opacity: 0 } : { y: 40, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                exit={isDesktop ? { x: -40, opacity: 0 } : { y: 40, opacity: 0 }}
                transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                className={
                  isDesktop
                    ? 'glass pointer-events-auto absolute top-[84px] bottom-20 left-5 flex w-[340px] flex-col rounded-3xl p-4'
                    : 'glass pointer-events-auto absolute inset-x-2 bottom-2 flex max-h-[55vh] flex-col rounded-3xl p-4'
                }
              >
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-white">Départs du tableau</div>
                    <div className="text-xs text-slate-400">
                      {ctx.devices.filter((d) => d.kind === 'disjoncteur').length} disjoncteurs ·{' '}
                      {ctx.devices.filter((d) => d.kind === 'differentiel').length} différentiels 30 mA
                    </div>
                  </div>
                  <button onClick={() => set({ listOpen: false })} className="text-slate-400 hover:text-white" aria-label="Fermer">
                    <X className="size-5" />
                  </button>
                </div>
                <CircuitList
                  ctx={ctx}
                  activeId={hoveredId}
                  onHover={(id) => set({ hoveredId: id })}
                  onPick={(d) => onOpen(d.id)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
