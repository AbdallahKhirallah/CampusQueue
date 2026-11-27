import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { HomePage } from './pages/HomePage'
import { MapsPage } from './pages/MapsPage'
import { ServiceDetailPage } from './pages/ServiceDetailPage'
import { ShuttlePage } from './pages/ShuttlePage'
import { AppProvider } from './state/AppProvider'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="service/:id" element={<ServiceDetailPage />} />
            <Route path="shuttle" element={<ShuttlePage />} />
            <Route path="maps" element={<MapsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
