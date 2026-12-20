import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Crosshair, Download, Eye, Pencil, RotateCcw, TriangleAlert } from 'lucide-react'
import type { PanelContext } from '@/data'
import type { PanelDevice } from '@/domain/types'
import {
  EQUIPMENT_TYPE_LABEL,
  KIND_LABEL,
  childDevices,
  deviceTitle,
  roomName,
  rowOfDevice,
  type Selection,
} from '@/lib/resolve'
import { ColorDot, MappingBadge, cx } from '@/components/ui/Primitives'
import { useMappingStore } from '@/store/mappingStore'
import { useExplorerStore } from '@/store/explorerStore'

interface Props {
  ctx: PanelContext
  device: PanelDevice
  selection: Selection
  onShowEquipments: () => void
  onFocusEquipment: (id: string) => void
  className?: string
}

function protectionLabel(d: PanelDevice) {
  if (d.kind === 'differentiel') return `Interrupteur différentiel ${d.poles} · type ${d.rcdType} · ${d.sensitivityMa} mA`
  if (d.kind === 'disjoncteur') return `Disjoncteur divisionnaire ${d.poles} · courbe ${d.curve} · ${d.breakingCapacity}`
  if (d.kind === 'sonnerie') return 'Sonnerie modulaire 230 V~'
  return '—'
}

function ratingLabel(d: PanelDevice) {
  if (d.kind === 'differentiel') return `${d.rating} A · ${d.sensitivityMa} mA`
  if (d.kind === 'disjoncteur') return `${d.curve}${d.rating} — ${d.rating} A`
  return '—'
}

export function DeviceInfoPanel({ ctx, device, selection, onShowEquipments, onFocusEquipment, className }: Props) {
  const [listOpen, setListOpen] = useState(true)
  const editMode = useExplorerStore((s) => s.editMode)
  const overrides = useMappingStore((s) => s.overrides)
  const resetCircuit = useMappingStore((s) => s.resetCircuit)
  const row = rowOfDevice(ctx, device.id)
  const parent = ctx.devices.find((d) => d.id === device.parentId)
  const circuit = selection.circuits.length === 1 ? selection.circuits[0] : undefined
  const isRcd = device.kind === 'differentiel'
  const rooms = selection.rooms.map((r) => r.name)
  const modified = circuit ? Boolean(overrides[circuit.id]) : false

  const exportJson = () => {
    const data = ctx.circuits.map((c) => ({
      id: c.id,
      deviceId: c.deviceId,
      name: c.name,
      mapping: overrides[c.id] ? 'demo' : c.mapping,
      equipmentIds: overrides[c.id] ?? c.equipmentIds,
    }))
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `correspondances-${ctx.panel.code}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const fields: [string, React.ReactNode][] = [
    ['Référence', <span key="r">{device.brand} {device.range}{device.reference ? <span className="text-slate-400"> · réf. {device.reference}</span> : null}</span>],
    ['Protection', protectionLabel(device)],
    ['Calibre', ratingLabel(device)],
    ['Rangée', row > 0 ? `Rangée ${row}${parent ? ` — en aval de ${parent.id} (ID ${parent.rating} A ${parent.sensitivityMa} mA type ${parent.rcdType})` : ''}` : '—'],
    ['Étiquette tableau', device.boardLabel ? `« ${device.boardLabel} »` : <span key="e" className="text-rose-300">Aucune étiquette</span>],
    ['Pièce(s)', rooms.length ? rooms.join(', ') : '—'],
  ]

  return (
    <div className={cx('glass flex min-h-0 flex-col rounded-3xl', className)}>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-5">
        {/* en-tête */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium tracking-[0.2em] text-slate-400 uppercase">
              {isRcd ? 'Interrupteur différentiel' : device.kind === 'sonnerie' ? 'Module' : 'Disjoncteur'}
            </div>
            <div className="mt-1 flex items-center gap-3">
              <span className="font-mono text-4xl font-bold tracking-tight text-white" style={{ textShadow: `0 0 24px ${selection.color}90` }}>
                {device.id}
              </span>
              <ColorDot color={selection.color} size={12} />
            </div>
          </div>
          <MappingBadge status={selection.mapping} />
        </div>

        <div className="mt-3 text-lg leading-snug font-semibold text-white">
          {isRcd ? `Protection de ${selection.circuits.length} circuits` : circuit?.name ?? 'Circuit non identifié'}
        </div>
        {circuit && (
          <div className="mt-1 text-sm text-slate-400">
            {KIND_LABEL[circuit.kind]}
            {circuit.description ? ` — ${circuit.description}` : ''}
          </div>
        )}

        <div className="hairline my-4" />

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
          {fields.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-slate-400">{k}</dt>
              <dd className="text-slate-100">{v}</dd>
            </div>
          ))}
        </dl>

        {/* circuits en aval d'un différentiel */}
        {isRcd && (
          <div className="mt-4 space-y-1.5">
            {childDevices(ctx, device.id).map((d) => {
              const c = ctx.circuits.find((x) => x.id === d.circuitId)
              return (
                <div key={d.id} className="flex items-center gap-2.5 rounded-xl bg-white/[0.03] px-3 py-2 text-sm">
                  <ColorDot color={c?.color ?? '#94a3b8'} size={8} />
                  <span className="w-9 font-mono text-xs text-slate-400">{d.id}</span>
                  <span className="flex-1 truncate text-slate-100">{c?.name ?? 'Non repéré'}</span>
                  <span className="font-mono text-xs text-slate-500">
                    {d.kind === 'disjoncteur' ? `${d.curve}${d.rating}` : ''}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {/* équipements alimentés */}
        <div className="mt-5">
          <button
            onClick={() => setListOpen((v) => !v)}
            className="flex w-full items-center justify-between text-left text-sm font-medium text-slate-200"
          >
            <span>
              Équipements alimentés
              <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 font-mono text-xs text-slate-300">{selection.lit.length}</span>
            </span>
            <ChevronDown className={cx('size-4 text-slate-400 transition', listOpen && 'rotate-180')} />
          </button>
          <AnimatePresence initial={false}>
            {listOpen && (
              <motion.ul
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-2 space-y-1 overflow-hidden"
              >
                {selection.lit.length === 0 && (
                  <li className="rounded-xl border border-dashed border-white/10 px-3 py-3 text-sm text-slate-400">
                    Aucun équipement associé. {device.notes?.length ? '' : 'Correspondance à définir.'}
                  </li>
                )}
                {selection.lit.map((l) => (
                  <li key={l.equipment.id}>
                    <button
                      onClick={() => onFocusEquipment(l.equipment.id)}
                      className="group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/[0.06]"
                    >
                      <ColorDot color={l.color} size={7} />
                      <span className="flex-1">
                        <span className="block text-slate-100">{l.equipment.label}</span>
                        <span className="block text-xs text-slate-500">
                          {EQUIPMENT_TYPE_LABEL[l.equipment.type]} · {roomName(ctx.plan, l.equipment.roomId)}
                          {l.equipment.height ? ` · ${l.equipment.height}` : ''}
                          {!l.equipment.onPlan ? ' · position indicative' : ''}
                        </span>
                      </span>
                      <Crosshair className="size-3.5 text-slate-500 opacity-0 transition group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        {/* observations */}
        <div className="mt-5 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-200">
            <TriangleAlert className="size-4" />
            Observations de maintenance
          </div>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
            {(device.notes ?? []).map((n) => (
              <li key={n}>• {n}</li>
            ))}
            {isRcd && <li>• Tester le bouton « T » une fois par mois (déclenchement attendu).</li>}
            {device.kind === 'disjoncteur' && !device.notes?.length && <li>• RAS — aucune anomalie relevée (démonstration).</li>}
            <li className="text-amber-200/80">
              • Statut : {selection.mapping === 'verifie' ? 'correspondances vérifiées.' : 'information de démonstration — raccordements à confirmer sur site.'}
            </li>
          </ul>
        </div>

        {/* édition des correspondances */}
        {circuit && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <button
              onClick={() => useExplorerStore.getState().set({ editMode: !editMode })}
              className={cx(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 transition',
                editMode ? 'border-volt-400/50 bg-volt-400/15 text-volt-200' : 'border-white/10 text-slate-300 hover:bg-white/5',
              )}
            >
              <Pencil className="size-3.5" />
              {editMode ? 'Terminer la modification' : 'Modifier les correspondances'}
            </button>
            {modified && (
              <button
                onClick={() => resetCircuit(circuit.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-slate-300 hover:bg-white/5"
              >
                <RotateCcw className="size-3.5" /> Réinitialiser
              </button>
            )}
            <button
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-slate-300 hover:bg-white/5"
            >
              <Download className="size-3.5" /> Exporter JSON
            </button>
            {editMode && (
              <p className="w-full pt-1 text-slate-400">
                Touchez un symbole du plan pour l’ajouter ou le retirer du circuit {device.id}. Modifications enregistrées sur cet appareil.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-white/5 p-4">
        <button
          onClick={onShowEquipments}
          className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl px-4 py-3 text-sm font-semibold text-ink-950 transition active:scale-[0.98]"
          style={{ background: `linear-gradient(135deg, ${selection.color}, #ffffff)` }}
        >
          <Eye className="size-4" />
          Voir les équipements associés
        </button>
        <div className="mt-2 text-center text-[11px] text-slate-500">{deviceTitle(device)} · {ctx.panel.code}</div>
      </div>
    </div>
  )
}
