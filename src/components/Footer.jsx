import { navLinks } from '../data/site'
import { useContent } from '../content/ContentContext'
import { SocialLinks } from './Contact'

export default function Footer() {
  const { profile, site } = useContent()
  return (
    <footer className="border-t border-line">
      <div className="container-x flex flex-col gap-10 py-14 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[15px] font-bold tracking-[0.14em]">{profile.name.toUpperCase()}</p>
          <p className="mt-2 text-[14px] text-ink-3">{profile.role}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-[14px] text-ink-2 transition-colors hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <SocialLinks className="justify-start lg:justify-end" />
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-line py-6 text-[13px] text-ink-3 sm:flex-row sm:justify-between">
        <p>{site.footerText}</p>
        <a href="#home" className="transition-colors hover:text-ink">
          Back to top ↑
        </a>
      </div>
    </footer>
  )
}
