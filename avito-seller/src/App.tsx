import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useThemeStore } from './store'
import Layout from './components/Layout'
import AdsListPage from './pages/AdsListPage'
import AdViewPage from './pages/AdViewPage'
import AdEditPage from './pages/AdEditPage'

export default function App() {
  const dark = useThemeStore((s) => s.dark)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/ads" replace />} />
          <Route path="ads" element={<AdsListPage />} />
          <Route path="ads/:id" element={<AdViewPage />} />
          <Route path="ads/:id/edit" element={<AdEditPage />} />
          <Route path="*" element={<Navigate to="/ads" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
