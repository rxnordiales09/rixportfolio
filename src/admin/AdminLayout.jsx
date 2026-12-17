import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import Icon from '../components/ui/Icon'
import { useAuth } from './auth'

const nav = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/admin/projects', label: 'Portfolio', icon: 'layers' },
  { to: '/admin/services', label: 'Services', icon: 'spark' },
  { to: '/admin/about', label: 'About Me', icon: 'user' },
  { to: '/admin/testimonials', label: 'Testimonials', icon: 'quote' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
  { to: '/admin/media', label: 'Media', icon: 'image' },
]

export default function AdminLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => setMenuOpen(false), [location.pathname])

  const logout = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 px-3 pb-8 pt-1">
        <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-line-strong bg-card-2 text-[13px] font-extrabold">
          R<span className="text-blue-bright">.</span>
        </span>
        <span className="text-[14px] font-bold tracking-[0.14em]">
          ADMIN <span className="text-ink-3">CMS</span>
        </span>
      </a>

      <nav aria-label="Admin" className="flex-1">
        <ul className="space-y-1">
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-medium transition-colors ${
                    isActive ? 'bg-blue/15 text-ink shadow-[inset_0_0_0_1px_rgba(47,107,255,0.35)]' : 'text-ink-2 hover:bg-white/[0.04] hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon name={item.icon} size={18} className={isActive ? 'text-blue-bright' : ''} />
                    {item.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-1 border-t border-line pt-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-medium text-ink-2 transition-colors hover:bg-white/[0.04] hover:text-ink"
        >
          <Icon name="arrowUpRight" size={18} />
          View website
        </a>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-medium text-ink-2 transition-colors hover:bg-red-500/10 hover:text-red-200"
        >
          <Icon name="logout" size={18} />
          Logout
        </button>
        <p className="truncate px-3 pt-2 text-[12px] text-ink-3" title={user?.email}>
          {user?.email}
        </p>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-bg-2 px-4 py-6 lg:block">{sidebar}</aside>

      {/* Mobile top bar + drawer */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-bg/85 px-4 backdrop-blur-xl lg:hidden">
        <span className="text-[14px] font-bold tracking-[0.14em]">
          ADMIN <span className="text-ink-3">CMS</span>
        </span>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="grid h-10 w-10 place-items-center rounded-full border border-line-strong"
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
        </button>
      </header>
      {menuOpen && (
        <div className="fixed inset-0 top-16 z-30 overflow-y-auto bg-bg-2 px-4 py-6 lg:hidden">{sidebar}</div>
      )}

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-[1100px]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
