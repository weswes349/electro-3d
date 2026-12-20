import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ChevronRight, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { PanelContext } from '@/data'
import { useExplorerStore } from '@/store/explorerStore'
import { deviceColor, deviceShortSpec } from '@/lib/resolve'
import { ColorDot, Logo, StatusPill } from '@/components/ui/Primitives'

interface Props {
  ctx: PanelContext
  onBack: () => void
}

export function TopBar({ ctx, onBack }: Props) {
  const phase = useExplorerStore((s) => s.phase)
  const selectedId = useExplorerStore((s) => s.selectedId)
  const device = ctx.devices.find((d) => d.id === selectedId)
  const circuit = ctx.circuits.find((c) => c.id === device?.circuitId)
  const showBack = phase === 'plan' || phase === 'overview' || phase === 'opening' || phase === 'closing'
  const backEnabled = phase === 'plan' || phase === 'overview'

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center gap-3 px-3 pt-3 sm:px-5 sm:pt-4">
      <AnimatePresence mode="wait" initial={false}>
        {showBack ? (
          <motion.button
            key="back"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: backEnabled ? 1 : 0.5, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            onClick={onBack}
            disabled={!backEnabled}
            className="pointer-events-auto group relative flex h-12 shrink-0 items-center gap-2.5 overflow-hidden rounded-2xl whitespace-nowrap border border-volt-400/40 bg-volt-400/15 pr-5 pl-3.5 text-sm font-semibold text-white shadow-[0_0_30px_-6px_rgba(62,232,255,0.6)] backdrop-blur-xl transition hover:bg-volt-400/25 active:scale-[0.97]"
          >
            <span className="grid size-7 place-items-center rounded-lg bg-volt-400 text-ink-950">
              <ArrowLeft className="size-4" />
            </span>
            Retour au tableau
          </motion.button>
        ) : (
          <motion.div key="logo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-auto">
            <Link to={`/tableau/${ctx.panel.slug}`} className="glass-soft flex h-12 items-center gap-3 rounded-2xl pr-4 pl-1.5">
              <Logo compact />
              <Home className="size-4 text-slate-400" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-soft pointer-events-auto hidden h-12 min-w-0 items-center gap-2 rounded-2xl px-4 text-sm text-slate-300 md:flex">
        <span className="truncate">{ctx.dataset.building.residence}</span>
        <ChevronRight className="size-3.5 shrink-0 text-slate-500" />
        <span className="truncate">{ctx.dwellingName}</span>
        <ChevronRight className="size-3.5 shrink-0 text-slate-500" />
        <span className="font-mono text-white">{ctx.panel.code}</span>
      </div>

      <div className="flex-1" />

      {/* indicateur du circuit sélectionné */}
      <AnimatePresence>
        {device && (
          <motion.div
            key={device.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-soft pointer-events-auto hidden h-12 items-center gap-3 rounded-2xl px-4 text-sm sm:flex"
          >
            <ColorDot color={deviceColor(ctx, device)} />
            <span className="font-mono font-semibold text-white">{device.id}</span>
            <span className="max-w-[260px] truncate text-slate-200">
              {device.kind === 'differentiel' ? `Différentiel ${deviceShortSpec(device)}` : circuit?.name ?? 'Non repéré'}
            </span>
            {device.kind === 'disjoncteur' && <span className="font-mono text-xs text-slate-400">{device.curve}{device.rating}</span>}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-auto hidden lg:block">
        <StatusPill status={ctx.panel.status} className="h-12 rounded-2xl px-4" />
      </div>
    </div>
  )
}
