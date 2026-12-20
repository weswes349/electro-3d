import { useState } from 'react'
import { Search } from 'lucide-react'
import type { PanelContext } from '@/data'
import type { PanelDevice } from '@/domain/types'
import { childDevices, deviceColor, deviceShortSpec } from '@/lib/resolve'
import { ColorDot, cx } from '@/components/ui/Primitives'

interface Props {
  ctx: PanelContext
  activeId?: string | null
  onHover?: (id: string | null) => void
  onPick: (device: PanelDevice) => void
  compact?: boolean
}

/** Liste des départs, groupés par interrupteur différentiel. */
export function CircuitList({ ctx, activeId, onHover, onPick, compact = false }: Props) {
  const [q, setQ] = useState('')
  const rcds = ctx.devices.filter((d) => d.kind === 'differentiel')
  const nameOf = (d: PanelDevice) => ctx.circuits.find((c) => c.id === d.circuitId)?.name ?? d.boardLabel ?? 'Non repéré'
  const match = (d: PanelDevice) => {
    if (!q.trim()) return true
    const s = `${d.id} ${nameOf(d)} ${d.boardLabel ?? ''}`.toLowerCase()
    return s.includes(q.trim().toLowerCase())
  }

  return (
    <div className="flex min-h-0 flex-col">
      <label className="mb-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-300 focus-within:border-volt-400/40">
        <Search className="size-4 text-slate-500" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher un circuit, un repère…"
          className="w-full bg-transparent outline-none placeholder:text-slate-500"
        />
      </label>
      <div className="scrollbar-thin min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        {rcds.map((rcd) => {
          const children = childDevices(ctx, rcd.id).filter(match)
          if (!children.length && !match(rcd)) return null
          return (
            <div key={rcd.id}>
              <button
                onClick={() => onPick(rcd)}
                onMouseEnter={() => onHover?.(rcd.id)}
                onMouseLeave={() => onHover?.(null)}
                className={cx(
                  'flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-[11px] font-medium tracking-[0.14em] text-slate-400 uppercase transition hover:bg-white/5 hover:text-white',
                  activeId === rcd.id && 'bg-white/10 text-white',
                )}
              >
                <span className="font-mono text-slate-300">{rcd.id}</span>
                <span className="flex-1">Différentiel {deviceShortSpec(rcd)}</span>
              </button>
              <div className="mt-1 space-y-0.5">
                {children.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => onPick(d)}
                    onMouseEnter={() => onHover?.(d.id)}
                    onMouseLeave={() => onHover?.(null)}
                    className={cx(
                      'flex w-full items-center gap-3 rounded-xl px-2.5 text-left transition hover:bg-white/[0.06]',
                      compact ? 'py-1.5' : 'py-2',
                      activeId === d.id && 'bg-white/10 ring-1 ring-white/10',
                    )}
                  >
                    <ColorDot color={deviceColor(ctx, d)} size={8} />
                    <span className="w-9 font-mono text-xs text-slate-400">{d.id}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-100">{nameOf(d)}</span>
                    <span className="font-mono text-[11px] text-slate-500">{deviceShortSpec(d).split(' · ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
