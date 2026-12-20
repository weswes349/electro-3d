import { useCallback, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Box, Building2, CalendarClock, ChevronRight, CircuitBoard, MapPin, MapPinned, ScanLine, ShieldCheck, TriangleAlert, Zap } from 'lucide-react'
import { findPanelBySlug } from '@/data'
import { IntroSequence } from '@/components/home/IntroSequence'
import { PanelPreview } from '@/components/home/PanelPreview'
import { QrCard } from '@/components/home/QrCard'
import { Logo, StatusPill } from '@/components/ui/Primitives'

const INTRO_KEY = 'electro3d-intro-seen'

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.08 * i, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } }),
}

export default function HomePage() {
  const { slug } = useParams()
  const ctx = useMemo(() => findPanelBySlug(slug), [slug])
  const navigate = useNavigate()
  const [intro, setIntro] = useState(() => sessionStorage.getItem(INTRO_KEY) !== '1')
  const endIntro = useCallback(() => {
    sessionStorage.setItem(INTRO_KEY, '1')
    setIntro(false)
  }, [])

  if (!ctx) return <Navigate to="/" replace />
  const { panel, dataset } = ctx
  const building = dataset.building
  const breakers = ctx.devices.filter((d) => d.kind === 'disjoncteur').length
  const rcds = ctx.devices.filter((d) => d.kind === 'differentiel').length
  const unlabeled = ctx.devices.filter((d) => d.kind === 'disjoncteur' && !d.boardLabel).length
  const otherPanels = dataset.panels.filter((p) => p.id !== panel.id)
  const explore = `/tableau/${panel.slug}/explorer`

  return (
    <div className="bg-tech relative min-h-full overflow-x-hidden">
      <AnimatePresence>{intro && <IntroSequence panelCode={panel.code} onDone={endIntro} />}</AnimatePresence>

      {/* lignes d'énergie décoratives */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-40" preserveAspectRatio="none" viewBox="0 0 1000 1000">
        {[180, 420, 760].map((y, i) => (
          <motion.path
            key={y}
            d={`M-20 ${y} H${300 + i * 80} L${330 + i * 80} ${y - 40} H1020`}
            fill="none"
            stroke="url(#home-line)"
            strokeWidth={1}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: (intro ? 3.1 : 0.2) + i * 0.25, duration: 2.2, ease: 'easeInOut' }}
          />
        ))}
        <defs>
          <linearGradient id="home-line" x1="0" x2="1">
            <stop offset="0" stopColor="#3ee8ff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#3ee8ff" stopOpacity="0.6" />
            <stop offset="1" stopColor="#818cf8" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <motion.div
        initial="hidden"
        animate={intro ? 'hidden' : 'show'}
        className="relative mx-auto flex min-h-full max-w-7xl flex-col px-4 pt-4 pb-10 sm:px-8 sm:pt-6"
      >
        {/* navigation */}
        <motion.nav variants={fadeUp} custom={0} className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="glass-soft inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-300 hover:text-white sm:text-sm">
            <ScanLine className="size-4" /> Scanner un tableau
          </Link>
        </motion.nav>

        <div className="mt-8 grid flex-1 items-center gap-10 lg:mt-4 lg:grid-cols-[1.15fr_1fr]">
          {/* colonne texte */}
          <div>
            <motion.div variants={fadeUp} custom={1} className="flex flex-wrap items-center gap-2">
              <StatusPill status={panel.status} />
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-slate-300">
                Tableau n° {panel.code}
              </span>
            </motion.div>

            <motion.div variants={fadeUp} custom={2} className="mt-6 text-xs font-medium tracking-[0.3em] text-volt-300 uppercase">
              {building.programme}
            </motion.div>
            <motion.h1 variants={fadeUp} custom={3} className="mt-2 text-4xl leading-[1.05] font-semibold tracking-tight text-white sm:text-6xl">
              {building.residence}
              <span className="block bg-gradient-to-r from-volt-300 via-cyan-200 to-indigo-300 bg-clip-text text-transparent">
                Bâtiment A — {ctx.dwellingName.replace('Logement ', '')}
              </span>
            </motion.h1>

            <motion.div variants={fadeUp} custom={4} className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2">
                <MapPin className="size-4 text-slate-500" /> {building.address}
                {building.addressIsFictive && <span className="rounded bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 uppercase">fictive</span>}
              </span>
              <span className="inline-flex items-center gap-2">
                <Building2 className="size-4 text-slate-500" /> {ctx.dwellingName} · 4ᵉ étage
              </span>
            </motion.div>

            {/* statistiques */}
            <motion.div variants={fadeUp} custom={5} className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: <CircuitBoard className="size-4" />, v: breakers, l: 'disjoncteurs' },
                { icon: <ShieldCheck className="size-4" />, v: rcds, l: 'ID 30 mA' },
                { icon: <Box className="size-4" />, v: panel.rows.length, l: 'rangées × 13' },
                { icon: <TriangleAlert className="size-4" />, v: unlabeled, l: 'non repéré', warn: unlabeled > 0 },
              ].map((s) => (
                <div key={s.l} className="glass-soft rounded-2xl px-4 py-3">
                  <div className={s.warn ? 'text-amber-300' : 'text-volt-400'}>{s.icon}</div>
                  <div className="mt-2 font-mono text-2xl font-semibold text-white">{s.v}</div>
                  <div className="text-xs text-slate-400">{s.l}</div>
                </div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} custom={6} className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <CalendarClock className="size-3.5" /> {panel.statusNote} · dernière visite {panel.lastInspection}
            </motion.div>

            {/* actions */}
            <motion.div variants={fadeUp} custom={7} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to={explore}
                className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-volt-400 to-cyan-300 px-7 py-4 text-base font-semibold text-ink-950 shadow-[0_0_40px_-8px_rgba(62,232,255,0.8)] transition active:scale-[0.98]"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <Zap className="size-5" />
                Explorer le tableau électrique
                <ArrowRight className="size-5 transition group-hover:translate-x-1" />
              </Link>
              <Link
                to={`${explore}?vue=plan`}
                className="glass inline-flex items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-base font-medium text-white transition hover:border-volt-400/40 active:scale-[0.98]"
              >
                <MapPinned className="size-5 text-volt-400" />
                Plan électrique
              </Link>
            </motion.div>

            <motion.p variants={fadeUp} custom={8} className="mt-6 max-w-xl text-xs leading-relaxed text-slate-500">
              Prototype de démonstration. Tableau reproduit d’après photographie, plan d’après le document A404 (indice A, 02/05/23).
              Les correspondances disjoncteurs ↔ équipements sont fictives tant qu’elles ne sont pas vérifiées sur site.
            </motion.p>
          </div>

          {/* colonne visuelle */}
          <motion.div variants={fadeUp} custom={4} className="flex flex-col gap-5">
            <div className="glass relative overflow-hidden rounded-[28px] p-6">
              <div className="absolute -top-24 -right-24 size-64 rounded-full bg-volt-400/10 blur-3xl" />
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <div className="text-[11px] tracking-[0.2em] text-slate-400 uppercase">Aperçu</div>
                  <div className="text-sm font-semibold text-white">{panel.enclosure}</div>
                </div>
                <span className="font-mono text-xs text-slate-500">{panel.code}</span>
              </div>
              <PanelPreview ctx={ctx} onPick={(id) => navigate(`${explore}?disjoncteur=${id}`)} />
            </div>
            <QrCard slug={panel.slug} code={panel.code} />
          </motion.div>
        </div>

        {/* autres tableaux du bâtiment */}
        {otherPanels.length > 0 && (
          <motion.div variants={fadeUp} custom={9} className="mt-12">
            <div className="mb-3 text-xs tracking-[0.2em] text-slate-500 uppercase">Autres tableaux · {building.name}</div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {otherPanels.map((p) => (
                <Link key={p.id} to={`/tableau/${p.slug}`} className="glass-soft group flex items-center justify-between rounded-2xl px-4 py-3 transition hover:border-white/20">
                  <div>
                    <div className="font-mono text-sm text-white">{p.code}</div>
                    <div className="text-xs text-slate-400">{p.name}</div>
                  </div>
                  <ChevronRight className="size-4 text-slate-500 transition group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
