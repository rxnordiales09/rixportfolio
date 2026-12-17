import { useState } from 'react'
import { useContent } from '../content/ContentContext'
import { Accent } from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import Button from './ui/Button'
import Icon from './ui/Icon'

export default function Contact() {
  const { profile, socials } = useContent()
  const [copied, setCopied] = useState(false)
  const messengers = socials.filter((s) => s.message)

  const projectMail = `mailto:${profile.email}?subject=${encodeURIComponent('New project inquiry')}&body=${encodeURIComponent(
    `Hi ${profile.shortName},\n\nProject type:\nDeadline:\nBudget:\nLinks / references:\n\nA bit about the project:\n`,
  )}`

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="pb-24 pt-8 lg:pb-32">
      <div className="container-x">
        <Reveal className="card relative overflow-hidden rounded-[24px] px-6 py-16 text-center sm:px-12 lg:py-28">
          <div className="grid-texture pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(47,107,255,0.3),transparent)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-3xl">
            {profile.available && (
              <p className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-line bg-white/[0.03] px-4 py-1.5 text-[13px] text-ink-2">
                <span className="h-2 w-2 animate-pulse-dot rounded-full bg-emerald-400" aria-hidden="true" />
                {profile.availabilityText}
              </p>
            )}
            <h2 id="contact-title" className="heading-xl text-balance">
              <span className="block">Have A Project</span>
              <Accent>In Mind?</Accent>
            </h2>
            {profile.ctaText && (
              <p className="mx-auto mt-7 max-w-xl text-[17px] leading-relaxed text-ink-2 sm:text-[18px]">{profile.ctaText}</p>
            )}

            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href={projectMail} icon="arrowRight" className="w-full sm:w-auto">
                Start A Project
              </Button>
              <Button href={`mailto:${profile.email}`} variant="secondary" className="w-full sm:w-auto">
                <Icon name="mail" size={18} />
                Email Me
              </Button>
            </div>

            {messengers.length > 0 && (
              <div className="mt-3 flex flex-col justify-center gap-3 sm:flex-row">
                {messengers.map((m) => (
                  <Button key={m.icon} href={m.href} variant="secondary" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                    <Icon name={m.icon} size={18} />
                    {m.message}
                  </Button>
                ))}
              </div>
            )}

            <div className="mt-12 flex flex-col items-center gap-6">
              <button
                type="button"
                onClick={copyEmail}
                className="group inline-flex items-center gap-2 text-[16px] font-medium text-ink transition-colors hover:text-blue-bright sm:text-[18px]"
                aria-label={`Copy email address ${profile.email}`}
              >
                {profile.email}
                <Icon name={copied ? 'check' : 'copy'} size={16} className={copied ? 'text-emerald-400' : 'text-ink-3 group-hover:text-blue-bright'} />
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? 'Email address copied' : ''}
              </span>
              {profile.phone && (
                <a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} className="-mt-3 text-[15px] text-ink-2 transition-colors hover:text-ink">
                  {profile.phone}
                </a>
              )}
              <SocialLinks />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export function SocialLinks({ className = '' }) {
  const { socials } = useContent()
  if (socials.length === 0) return null
  return (
    <ul className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      {socials.map((s) => (
        <li key={s.name}>
          <a
            href={s.href}
            target={s.href.startsWith('http') ? '_blank' : undefined}
            rel="noopener noreferrer"
            aria-label={s.name}
            title={s.name}
            className="grid h-11 w-11 place-items-center rounded-full border border-line-strong text-ink-2 transition-[color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-line-blue hover:text-ink"
          >
            <Icon name={s.icon} size={18} />
          </a>
        </li>
      ))}
    </ul>
  )
}
