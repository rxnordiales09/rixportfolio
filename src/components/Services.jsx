import { useContent } from '../content/ContentContext'
import SectionHeading, { Accent } from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import Icon from './ui/Icon'

export default function Services() {
  const { services } = useContent()
  return (
    <section id="services" aria-labelledby="services-title" className="section-y">
      <div className="container-x">
        <SectionHeading
          id="services-title"
          eyebrow="What I Do"
          lines={['Creative Work Built To', <>Make An <Accent>Impact.</Accent></>]}
          aside={
            <p className="max-w-sm text-[16px] leading-relaxed text-ink-2">
              End-to-end visual content — from the first cut to the final export, designed to perform on every
              platform.
            </p>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
          {services.map((s, i) => (
            <Reveal key={s.id} delay={i * 80} className="h-full">
              <a
                href="#contact"
                className="card card-hover group flex h-full flex-col p-7 sm:p-9"
                aria-label={`${s.title} — start a project`}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-white/[0.03] text-blue-bright transition-colors duration-300 group-hover:border-line-blue group-hover:bg-blue/10">
                    <Icon name={s.icon} size={22} />
                  </span>
                  <span className="text-[13px] font-semibold text-ink-3">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-10 text-[24px] font-bold tracking-[-0.03em] sm:text-[26px]">{s.title}</h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-2">{s.description}</p>
                <div className="mt-8 flex items-center justify-between gap-4 pt-2">
                  <ul className="flex flex-wrap gap-2" aria-label="Includes">
                    {s.tags.map((t) => (
                      <li key={t} className="rounded-full border border-line px-3 py-1 text-[12px] font-medium text-ink-2">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <Icon
                    name="arrowRight"
                    size={20}
                    className="shrink-0 text-ink-3 transition-[transform,color] duration-300 ease-out-soft group-hover:translate-x-1 group-hover:text-blue-bright"
                  />
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
