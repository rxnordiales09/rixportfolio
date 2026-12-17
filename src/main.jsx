import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import App from './App.jsx'
import { ContentProvider } from './content/ContentContext'

// The admin is a separate bundle: public visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'))

const loader = (
  <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading">
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-blue" />
  </div>
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={loader}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <ContentProvider>
              <App />
            </ContentProvider>
          }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
