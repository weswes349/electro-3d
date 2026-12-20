import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ScanPage from '@/pages/ScanPage'
import HomePage from '@/pages/HomePage'

// la 3D est chargée à la demande
const ExplorerPage = lazy(() => import('@/pages/ExplorerPage'))

function Loading() {
  return (
    <div className="bg-tech grid h-full place-items-center">
      <div className="flex items-center gap-3 font-mono text-sm text-slate-400">
        <span className="size-2 animate-ping rounded-full bg-volt-400" /> Chargement du jumeau numérique…
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<ScanPage />} />
        <Route path="/tableau/:slug" element={<HomePage />} />
        <Route path="/tableau/:slug/explorer" element={<ExplorerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
