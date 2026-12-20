import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, X } from 'lucide-react'
import type { PanelContext } from '@/data'
import { EQUIPMENT_TYPE_LABEL, circuitsFeedingEquipment, roomName } from '@/lib/resolve'
import { useMappingStore } from '@/store/mappingStore'
import { ColorDot } from '@/components/ui/Primitives'

/** Carte d'information de l'équipement survolé / touché sur le plan. */
export function EquipmentInspector({
  ctx,
  equipmentId,
  onClose,
}: {
  ctx: PanelContext
  equipmentId: string | null
  onClose: () => void
}) {
  const overrides = useMappingStore((s) => s.overrides)
  const eq = ctx.plan?.equipments.find((e) => e.id === equipmentId)
  const feeders = eq ? circuitsFeedingEquipment(ctx, eq.id, overrides) : []
  return (
    <AnimatePresence>
      {eq && (
        <motion.div
          key={eq.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.18 }}
          className="glass-soft pointer-events-auto absolute bottom-3 left-3 z-10 w-[min(320px,calc(100%-80px))] rounded-2xl p-3.5"
        >
          <button onClick={onClose} className="absolute top-2.5 right-2.5 text-slate-500 hover:text-white" aria-label="Fermer">
            <X className="size-4" />
          </button>
          <div className="pr-6 text-sm font-semibold text-white">{eq.label}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
            <MapPin className="size-3" />
            {roomName(ctx.plan, eq.roomId)} · {EQUIPMENT_TYPE_LABEL[eq.type]}
            {eq.height ? ` · ${eq.height}` : ''}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {feeders.length ? (
              feeders.map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-200">
                  <ColorDot color={c.color} size={6} />
                  {c.deviceId} · {c.name}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">
                {eq.type === 'rj45'
                  ? 'Réseau de communication (VDI) — non alimenté par un disjoncteur.'
                  : eq.type === 'tableau'
                    ? 'Tableau de répartition du logement.'
                    : 'Aucun circuit associé dans les données.'}
              </span>
            )}
          </div>
          {(eq.note || !eq.onPlan) && <div className="mt-2 text-xs text-amber-200/80">{eq.note ?? 'Position indicative.'}</div>}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
