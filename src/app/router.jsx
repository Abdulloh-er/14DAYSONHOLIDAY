import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'

const Overview = lazy(() => import('../pages/Overview/Overview'))
const MissionControl = lazy(() => import('../pages/MissionControl/MissionControl'))
const FocusStudio = lazy(() => import('../pages/FocusStudio/FocusStudio'))
const BuildLab = lazy(() => import('../pages/BuildLab/BuildLab'))
const SpeakingLab = lazy(() => import('../pages/SpeakingLab/SpeakingLab'))
const MovementLog = lazy(() => import('../pages/MovementLog/MovementLog'))
const EvidenceVault = lazy(() => import('../pages/EvidenceVault/EvidenceVault'))
const Analytics = lazy(() => import('../pages/Analytics/Analytics'))
const FinalReport = lazy(() => import('../pages/FinalReport/FinalReport'))
const Settings = lazy(() => import('../pages/Settings/Settings'))

function LazyPage({ children }) {
  return <Suspense fallback={<main className="route-loading"><p>Loading record...</p></main>}>{children}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/overview" replace /> },
      { path: 'overview', element: <LazyPage><Overview /></LazyPage> },
      { path: 'missions', element: <LazyPage><MissionControl /></LazyPage> },
      { path: 'focus', element: <LazyPage><FocusStudio /></LazyPage> },
      { path: 'build', element: <LazyPage><BuildLab /></LazyPage> },
      { path: 'speaking', element: <LazyPage><SpeakingLab /></LazyPage> },
      { path: 'movement', element: <LazyPage><MovementLog /></LazyPage> },
      { path: 'evidence', element: <LazyPage><EvidenceVault /></LazyPage> },
      { path: 'analytics', element: <LazyPage><Analytics /></LazyPage> },
      { path: 'report', element: <LazyPage><FinalReport /></LazyPage> },
      { path: 'settings', element: <LazyPage><Settings /></LazyPage> },
    ],
  },
])
