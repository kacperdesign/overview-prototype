import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Shell } from './components/Shell'
import { Overview } from './pages/Overview'
import { DepartmentPage, SitePage, UnitPage } from './pages/SiteFlow'
import { TypePage, TypeSitePage } from './pages/TypeFlow'
import { FiltersProvider } from './state/filters'
import { ToastProvider } from './state/toast'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <FiltersProvider>
          <ScrollToTop />
          <Shell>
            <Routes>
              <Route path="/" element={<Navigate to="/overview" replace />} />
              <Route path="/overview" element={<Overview mode="site" />} />
              <Route path="/overview/types" element={<Overview mode="type" />} />
              <Route path="/overview/sites/:siteId" element={<SitePage />} />
              <Route path="/overview/sites/:siteId/:deptId" element={<DepartmentPage />} />
              <Route path="/overview/sites/:siteId/:deptId/:unitId" element={<UnitPage />} />
              <Route path="/overview/types/:typeId" element={<TypePage />} />
              <Route path="/overview/types/:typeId/:siteId" element={<TypeSitePage />} />
              <Route path="*" element={<Navigate to="/overview" replace />} />
            </Routes>
          </Shell>
        </FiltersProvider>
      </ToastProvider>
    </HashRouter>
  )
}
