import type { ReactNode } from 'react'
import type { InstallationStatus, MappingStatus } from '@/domain/types'
import { MAPPING_LABEL } from '@/lib/resolve'

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-volt-400/25 to-indigo-500/25 ring-1 ring-volt-400/40">
        <svg viewBox="0 0 24 24" className="size-5" fill="none">
          <path d="M13.5 2 5 13.5h6L9.8 22 19 9.8h-6.2z" fill="url(#lg)" />
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#8ff5ff" />
              <stop offset="1" stopColor="#818cf8" />
            </linearGradient>
          </defs>
        </svg>
        <span className="absolute inset-0 rounded-xl shadow-[0_0_24px_rgba(62,232,255,0.35)]" />
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-semibold tracking-[0.18em] text-white">
            ELECTRO<span className="text-volt-400"> 3D</span>
          </div>
          <div className="mt-1 text-[10px] tracking-[0.22em] text-slate-400 uppercase">Jumeau numérique</div>
        </div>
      )}
    </div>
  )
}

const STATUS_STYLE: Record<InstallationStatus, { dot: string; text: string; label: string }> = {
  'en-service': { dot: 'bg-emerald-400', text: 'text-emerald-300', label: 'En service' },
  attention: { dot: 'bg-amber-400', text: 'text-amber-300', label: 'En service · à vérifier' },
  'hors-service': { dot: 'bg-rose-500', text: 'text-rose-300', label: 'Hors service' },
}

export function StatusPill({ status, className }: { status: InstallationStatus; className?: string }) {
  const s = STATUS_STYLE[status]
  return (
    <span className={cx('inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium', s.text, className)}>
      <span className="relative flex size-2">
        <span className={cx('absolute inline-flex size-full animate-ping rounded-full opacity-60', s.dot)} />
        <span className={cx('relative inline-flex size-2 rounded-full', s.dot)} />
      </span>
      {s.label}
    </span>
  )
}

export function MappingBadge({ status }: { status: MappingStatus | 'mixte' }) {
  const style =
    status === 'verifie'
      ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
      : status === 'a-identifier'
        ? 'border-rose-400/30 bg-rose-400/10 text-rose-300'
        : 'border-amber-400/30 bg-amber-400/10 text-amber-200'
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium', style)}>
      <span className="size-1.5 rounded-full bg-current" />
      {MAPPING_LABEL[status]}
    </span>
  )
}

export function ColorDot({ color, size = 10, glow = true }: { color: string; size?: number; glow?: boolean }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, background: color, boxShadow: glow ? `0 0 ${size}px ${color}` : undefined }}
    />
  )
}

export function IconButton({
  children,
  label,
  onClick,
  active = false,
  className,
}: {
  children: ReactNode
  label: string
  onClick?: () => void
  active?: boolean
  className?: string
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={cx(
        'grid size-11 place-items-center rounded-xl transition active:scale-95',
        active ? 'bg-volt-400/15 text-volt-300 ring-1 ring-volt-400/40' : 'text-slate-300 hover:bg-white/10 hover:text-white',
        className,
      )}
    >
      {children}
    </button>
  )
}
