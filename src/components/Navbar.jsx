import { useEffect, useRef, useState } from 'react'
import { navLinks } from '../data/site'
import { useContent } from '../content/ContentContext'
import Icon from './ui/Icon'
import Button from './ui/Button'

export default function Navbar() {
  const { profile } = useContent()
  const [firstName, ...restName] = profile.name.toUpperCase().split(' ')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('#home')
  const toggleRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the nav item for the section currently in view
  useEffect(() => {
    const sections = navLinks.map((l) => document.querySelector(l.href)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  // Mobile menu: lock scroll, close on Escape / resize to desktop
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector('a')?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    const mq = window.matchMedia('(min-width: 1024px)')
    const onMq = () => mq.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  const solid = scrolled || open

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        solid
          ? 'border-b border-line bg-bg/75 backdrop-blur-xl backdrop-saturate-150'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-blue focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <nav aria-label="Primary" className="container-x flex h-[72px] items-center justify-between">
        <a href="#home" className="group flex items-center gap-2.5" aria-label={`${profile.name}, home`}>
          <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-line-strong bg-card-2 text-[13px] font-extrabold tracking-tight">
            {firstName.charAt(0)}<span className="text-blue-bright">.</span>
          </span>
          <span className="text-[15px] font-bold tracking-[0.14em]">
            {firstName}
            {restName.length > 0 && <span className="hidden text-ink-2 sm:inline"> {restName.join(' ')}</span>}
          </span>
        </a>

        <ul className="hidden items-center gap-1 rounded-full border border-line bg-white/[0.02] p-1 lg:flex">
          {navLinks.map((l) => {
            const isActive = active === l.href
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`block rounded-full px-4 py-2 text-[14px] font-medium transition-colors duration-300 ${
                    isActive ? 'bg-white/[0.07] text-ink' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Button href="#contact" icon="arrowRight" className="hidden h-10! px-5! text-[14px]! sm:inline-flex">
            Let&apos;s Work
          </Button>
          <button
            ref={toggleRef}
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!open}
        className="h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-bg lg:hidden"
      >
        <div className="container-x flex h-full flex-col justify-between pb-10 pt-8">
          <ul className="flex flex-col">
            {navLinks.map((l, i) => (
              <li
                key={l.href}
                className="animate-rise border-b border-line"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between py-5 text-[28px] font-bold tracking-[-0.03em]"
                >
                  {l.label}
                  <Icon name="arrowUpRight" size={22} className="text-ink-3" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-3">
            <Button href="#contact" icon="arrowRight" onClick={() => setOpen(false)} className="w-full">
              Let&apos;s Work Together
            </Button>
            <p className="text-center text-sm text-ink-3">{profile.email}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
