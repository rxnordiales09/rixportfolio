import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { isSupabaseConfigured } from '../lib/config'
import { AuthProvider, useAuth } from './auth'
import { ConfirmProvider, PageLoader, ToastProvider } from './ui'
import AdminLayout from './AdminLayout'
import LoginPage from './pages/LoginPage'
import AccessDenied from './pages/AccessDenied'
import SetupNeeded from './pages/SetupNeeded'
import DashboardPage from './pages/DashboardPage'
import ProjectsPage from './pages/ProjectsPage'
import ProjectEditorPage from './pages/ProjectEditorPage'
import ServicesPage from './pages/ServicesPage'
import AboutPage from './pages/AboutPage'
import TestimonialsPage from './pages/TestimonialsPage'
import SettingsPage from './pages/SettingsPage'
import MediaPage from './pages/MediaPage'

// Routes are relative to /admin (see main.jsx).
export default function AdminApp() {
  useEffect(() => {
    const prev = document.title
    document.title = 'Admin — Portfolio'
    // Keep the admin out of search engines.
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => {
      document.title = prev
      meta.remove()
    }
  }, [])

  if (!isSupabaseConfigured) return <SetupNeeded />

  return (
    <AuthProvider>
      <ToastProvider>
        <ConfirmProvider>
          <Routes>
            <Route path="login" element={<LoginPage />} />
            <Route
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="projects/new" element={<ProjectEditorPage />} />
              <Route path="projects/:id" element={<ProjectEditorPage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="testimonials" element={<TestimonialsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="media" element={<MediaPage />} />
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Routes>
        </ConfirmProvider>
      </ToastProvider>
    </AuthProvider>
  )
}

// UX gate only — the real protection is Row Level Security + storage
// policies in Supabase, which reject any read of drafts or any write from
// someone who isn't in public.admins, no matter what the browser does.
function RequireAdmin({ children }) {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <PageLoader />
  if (status === 'signedOut') return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  if (status === 'denied') return <AccessDenied />
  return children
}
