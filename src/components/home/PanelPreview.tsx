import { useState } from 'react'
import { motion } from 'framer-motion'
import type { PanelContext } from '@/data'
import { deviceColor } from '@/lib/resolve'

/** Aperçu 2D interactif du tableau (page d'accueil). */
export function PanelPreview({ ctx, onPick }: { ctx: PanelContext; onPick: (deviceId: string) => void }) {
  const [hover, setHover] = useState<string | null>(null)
  const hovered = ctx.devices.find((d) => d.id === hover)
  const hoveredCircuit = ctx.circuits.find((c) => c.id === hovered?.circuitId)

  return (
    <div className="relative">
      <div className="mx-auto w-full max-w-[340px] rounded-[22px] bg-gradient-to-b from-[#f4f5f6] to-[#e3e5e8] p-3 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.08)]">
        {ctx.panel.rows.map((row, ri) => (
          <div key={row.index} className="mb-2 last:mb-0">
            <div className="mb-1 h-3 rounded-sm border border-[#b9c6ea]/70 bg-[#d3daf0]/80" />
            <div className="flex gap-[2px] rounded-md bg-[#2a2d33] p-[3px]">
              {row.devices.map((d, di) => {
                const color = deviceColor(ctx, d)
                const blank = d.kind === 'obturateur'
                return (
                  <motion.button
                    key={d.id}
                    disabled={blank}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + ri * 0.12 + di * 0.025 }}
                    onMouseEnter={() => !blank && setHover(d.id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => !blank && setHover(d.id)}
                    onClick={() => onPick(d.id)}
                    className="relative h-11 rounded-[3px] transition-transform enabled:hover:-translate-y-0.5 enabled:cursor-pointer"
                    style={{
                      flex: d.modules,
                      background: blank ? '#f3f4f5' : 'linear-gradient(#9aa0a8 0 38%, #e8e9eb 38%)',
                      boxShadow: hover === d.id ? `0 0 0 2px ${color}, 0 0 18px ${color}` : undefined,
                    }}
                    aria-label={blank ? undefined : `${d.id}`}
                  >
                    {!blank && (
                      <>
                        <span
                          className="absolute top-[3px] left-1/2 h-3 -translate-x-1/2 rounded-[2px]"
                          style={{ width: d.modules > 1 ? '40%' : '55%', background: d.kind === 'differentiel' ? '#8b8e93' : '#18191b' }}
                        />
                        <span className="absolute inset-x-[3px] bottom-[3px] h-[3px] rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
                      </>
                    )}
                  </motion.button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 h-10 text-center text-sm">
        {hovered ? (
          <span className="text-slate-200">
            <span className="font-mono font-semibold text-white">{hovered.id}</span>
            <span className="mx-2 text-slate-500">·</span>
            {hovered.kind === 'differentiel' ? 'Interrupteur différentiel 63 A 30 mA' : hoveredCircuit?.name ?? 'Non repéré'}
          </span>
        ) : (
          <span className="text-slate-500">Survolez un module pour l’identifier · cliquez pour l’ouvrir en 3D</span>
        )}
      </div>
    </div>
  )
}
