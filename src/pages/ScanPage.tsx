import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { CircleCheck, ScanLine, Smartphone } from 'lucide-react'
import { datasets, DEFAULT_PANEL_SLUG } from '@/data'
import { panelUrl } from '@/components/home/QrCard'
import { Logo } from '@/components/ui/Primitives'

/** Simulation du scan d'un QR code de tableau (fonctionnement futur sur le terrain). */
export default function ScanPage() {
  const navigate = useNavigate()
  const [state, setState] = useState<'idle' | 'scanning' | 'found'>('idle')
  const target = DEFAULT_PANEL_SLUG

  const simulate = () => {
    if (state !== 'idle') return
    setState('scanning')
    window.setTimeout(() => setState('found'), 1500)
    window.setTimeout(() => navigate(`/tableau/${target}`), 2300)
  }

  return (
    <div className="bg-tech min-h-full">
      <div className="mx-auto flex min-h-full max-w-6xl flex-col px-4 py-6 sm:px-8">
        <Logo />
        <div className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-2">
          <div className="min-w-0">
            <div className="text-xs font-medium tracking-[0.3em] text-volt-300 uppercase">Accès terrain</div>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Scannez le QR code
              <span className="block text-slate-400">collé à côté du tableau.</span>
            </h1>
            <p className="mt-5 max-w-md text-slate-400">
              Chaque tableau possède un QR code unique. Le scan ouvre directement sa fiche, son modèle 3D et le plan électrique du
              logement, sans recherche ni identifiant à saisir.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={simulate}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-volt-400 to-cyan-300 px-6 py-3.5 font-semibold text-ink-950 shadow-[0_0_40px_-8px_rgba(62,232,255,0.8)] active:scale-[0.98]"
              >
                <ScanLine className="size-5" /> Simuler le scan
              </button>
              <Link to={`/tableau/${target}`} className="glass inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm text-white">
                Ouvrir sans scanner
              </Link>
            </div>

            <div className="mt-10 space-y-2">
              <div className="text-xs tracking-[0.2em] text-slate-500 uppercase">Tableaux enregistrés</div>
              {datasets.flatMap((ds) =>
                ds.panels.map((p) => (
                  <Link
                    key={p.id}
                    to={`/tableau/${p.slug}`}
                    className="glass-soft flex items-center gap-4 rounded-2xl p-3 transition hover:border-white/20"
                  >
                    <div className="rounded-lg bg-white p-1.5">
                      <QRCodeSVG value={panelUrl(p.slug)} size={44} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-sm text-white">{p.code}</div>
                      <div className="truncate text-xs text-slate-400">
                        {ds.building.name} · {p.name}
                      </div>
                      <div className="truncate font-mono text-[11px] text-slate-500">/tableau/{p.slug}</div>
                    </div>
                  </Link>
                )),
              )}
            </div>
          </div>

          {/* téléphone */}
          <div className="flex justify-center">
            <div className="relative h-[560px] w-[280px] rounded-[44px] border border-white/15 bg-black p-3 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9),0_0_0_8px_rgba(255,255,255,0.03)]">
              <div className="absolute top-4 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />
              <div className="relative h-full overflow-hidden rounded-[34px] bg-[radial-gradient(circle_at_50%_40%,#1d2a40,#05080f)]">
                <div className="absolute inset-x-0 top-12 text-center text-xs text-slate-400">
                  <Smartphone className="mx-auto mb-1 size-4" /> Appareil photo
                </div>
                <div className="absolute top-1/2 left-1/2 size-48 -translate-x-1/2 -translate-y-1/2">
                  <div className="absolute inset-0 grid place-items-center rounded-2xl bg-white/95 p-4">
                    <QRCodeSVG value={panelUrl(target)} size={150} />
                  </div>
                  {['top-0 left-0 border-t-4 border-l-4', 'top-0 right-0 border-t-4 border-r-4', 'bottom-0 left-0 border-b-4 border-l-4', 'bottom-0 right-0 border-b-4 border-r-4'].map((c) => (
                    <div key={c} className={`absolute size-8 -m-3 rounded-md border-volt-400 ${c}`} />
                  ))}
                  <AnimatePresence>
                    {state === 'scanning' && (
                      <motion.div
                        className="absolute inset-x-0 h-1 bg-volt-400 shadow-[0_0_20px_4px_rgba(62,232,255,0.8)]"
                        initial={{ top: '0%' }}
                        animate={{ top: ['0%', '100%', '0%'] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.4, ease: 'easeInOut' }}
                      />
                    )}
                  </AnimatePresence>
                  <AnimatePresence>
                    {state === 'found' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-0 grid place-items-center rounded-2xl bg-emerald-500/85 text-white"
                      >
                        <div className="text-center">
                          <CircleCheck className="mx-auto size-12" />
                          <div className="mt-2 text-sm font-semibold">TD-A404 identifié</div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="absolute inset-x-0 bottom-10 text-center text-[11px] text-slate-500">Cadrez le QR code du tableau</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
