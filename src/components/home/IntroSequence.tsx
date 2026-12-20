import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const PULSE =
  'M0 60 H180 L200 60 L215 20 L232 100 L248 8 L262 112 L276 60 H340 L352 44 L364 76 L376 60 H600'

/** Animation d'ouverture : impulsion électrique, logo, connexion au tableau. */
export function IntroSequence({ panelCode, onDone }: { panelCode: string; onDone: () => void }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStep(1), 900),
      window.setTimeout(() => setStep(2), 1700),
      window.setTimeout(onDone, 3000),
    ]
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [onDone])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-ink-950"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
      transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
      onClick={onDone}
    >
      <div className="absolute inset-0 bg-[radial-gradient(600px_300px_at_50%_50%,rgba(18,200,240,0.14),transparent)]" />
      <svg viewBox="0 0 600 120" className="w-[min(560px,86vw)] overflow-visible">
        <defs>
          <linearGradient id="pulse-g" x1="0" x2="1">
            <stop offset="0" stopColor="#3ee8ff" stopOpacity="0" />
            <stop offset="0.35" stopColor="#3ee8ff" />
            <stop offset="0.7" stopColor="#818cf8" />
            <stop offset="1" stopColor="#818cf8" stopOpacity="0" />
          </linearGradient>
          <filter id="pulse-glow">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <motion.path
          d={PULSE}
          fill="none"
          stroke="url(#pulse-g)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#pulse-glow)"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: 1, opacity: step >= 2 ? 0.25 : 1 }}
          transition={{ pathLength: { duration: 1.1, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.6 } }}
        />
      </svg>

      <motion.div
        initial={{ opacity: 0, y: 14, letterSpacing: '0.6em' }}
        animate={step >= 1 ? { opacity: 1, y: 0, letterSpacing: '0.32em' } : {}}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6 text-3xl font-semibold text-white sm:text-5xl"
      >
        ELECTRO<span className="text-glow text-volt-400"> 3D</span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={step >= 1 ? { opacity: 1 } : {}}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="mt-3 text-xs tracking-[0.35em] text-slate-400 uppercase"
      >
        Jumeau numérique · Maintenance électrique
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={step >= 2 ? { opacity: 1 } : {}}
        className="mt-10 w-[min(320px,80vw)]"
      >
        <div className="mb-2 flex justify-between font-mono text-[11px] text-slate-400">
          <span>Connexion au tableau {panelCode}</span>
          <span className="text-volt-300">OK</span>
        </div>
        <div className="h-[3px] overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-volt-400 to-indigo-400"
            initial={{ width: '0%' }}
            animate={step >= 2 ? { width: '100%' } : {}}
            transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
          />
        </div>
      </motion.div>
      <div className="absolute bottom-6 text-[11px] text-slate-600">Toucher pour passer</div>
    </motion.div>
  )
}
