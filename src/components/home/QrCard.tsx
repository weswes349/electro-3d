import { QRCodeSVG } from 'qrcode.react'
import { Copy, QrCode } from 'lucide-react'
import { useState } from 'react'

export function panelUrl(slug: string) {
  return `${window.location.origin}${import.meta.env.BASE_URL}tableau/${slug}`
}

export function QrCard({ slug, code, compact = false }: { slug: string; code: string; compact?: boolean }) {
  const url = panelUrl(slug)
  const [copied, setCopied] = useState(false)
  return (
    <div className="glass flex items-center gap-4 rounded-3xl p-4">
      <div className="relative shrink-0 overflow-hidden rounded-2xl bg-white p-2.5">
        <QRCodeSVG value={url} size={compact ? 84 : 104} level="M" bgColor="#ffffff" fgColor="#05080f" />
        <div className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-cyan-400/50 to-transparent" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <QrCode className="size-4 text-volt-400" /> QR code du tableau {code}
        </div>
        <p className="mt-1 text-xs text-slate-400">
          À coller à côté du tableau : le scan ouvre directement cette fiche.
        </p>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(url)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1600)
          }}
          className="mt-2 inline-flex max-w-full items-center gap-1.5 truncate rounded-lg bg-white/5 px-2 py-1 font-mono text-[11px] text-slate-300 hover:bg-white/10"
        >
          <Copy className="size-3 shrink-0" />
          <span className="truncate">{copied ? 'Lien copié' : `/tableau/${slug}`}</span>
        </button>
      </div>
    </div>
  )
}
