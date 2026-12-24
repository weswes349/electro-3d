import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { DEFAULT_PANEL_SLUG } from '@/data'
import ExplorerPage from '@/pages/ExplorerPage'

/** Anciennes adresses « …/explorer » : redirigées vers la page du tableau (paramètres conservés). */
function LegacyExplorerRedirect() {
  const { slug } = useParams()
  const { search } = useLocation()
  return <Navigate to={`/tableau/${slug}${search}`} replace />
}

export default function App() {
  return (
    <Routes>
      {/* l'adresse du QR code ouvre directement le tableau électrique en 3D */}
      <Route path="/" element={<Navigate to={`/tableau/${DEFAULT_PANEL_SLUG}`} replace />} />
      <Route path="/tableau/:slug" element={<ExplorerPage />} />
      <Route path="/tableau/:slug/explorer" element={<LegacyExplorerRedirect />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
