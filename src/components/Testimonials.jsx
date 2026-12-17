import { useContent } from '../content/ContentContext'
import SectionHeading, { Accent } from './ui/SectionHeading'
import Reveal from './ui/Reveal'

const initials = (name) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)

export default function Testimonials() {
  const { testimonials } = useContent()
  if (testimonials.length === 0) return null

  return (
    <section aria-labelledby="testimonials-title" className="section-y">
      <div className="container-x">
        <SectionHeading
          id="testimonials-title"
          eyebrow="Testimonials"
          lines={['What Clients', <><Accent>Say.</Accent></>]}
        />

        <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={i * 90} className="h-full">
              <figure className="card card-hover flex h-full flex-col p-7 sm:p-8">
                <div className="flex items-center justify-between">
                  <svg width="28" height="22" viewBox="0 0 28 22" fill="none" aria-hidden="true" className="text-blue-bright">
                    <path d="M0 22V13.2C0 5.6 4 1.2 11 0l1.2 3.4C8.2 4.6 6.4 7.2 6.2 10.6H11V22H0Zm16 0V13.2C16 5.6 20 1.2 27 0l1 3.4c-4 1.2-5.8 3.8-6 7.2H27V22H16Z" fill="currentColor" opacity=".9" />
                  </svg>
                  {t.placeholder && (
                    <span className="rounded-full border border-dashed border-line-strong px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-3">
                      Placeholder
                    </span>
                  )}
                </div>
                <blockquote className="mt-7 flex-1 text-[16px] leading-relaxed text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-8 flex items-center gap-3 border-t border-line pt-6">
                  {t.avatar ? (
                    <img src={t.avatar} alt="" loading="lazy" className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-card-2 text-[13px] font-bold text-ink-2" aria-hidden="true">
                      {initials(t.name)}
                    </span>
                  )}
                  <span>
                    <span className="block text-[15px] font-semibold">{t.name}</span>
                    <span className="block text-[13px] text-ink-3">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
