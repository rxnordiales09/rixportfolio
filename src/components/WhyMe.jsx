import { reasons } from '../data/site'
import SectionHeading, { Accent } from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import Icon from './ui/Icon'

export default function WhyMe() {
  return (
    <section aria-labelledby="why-title" className="section-y border-t border-line bg-bg-2">
      <div className="container-x">
        <SectionHeading
          id="why-title"
          eyebrow="Why Clients Work With Me"
          lines={['Less Back-and-Forth.', <>More <Accent>Results.</Accent></>]}
          align="center"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {reasons.map((r, i) => (
            <Reveal key={r.title} delay={i * 80} className="h-full">
              <div className="card card-hover flex h-full flex-col p-7">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue/10 text-blue-bright ring-1 ring-inset ring-blue/25">
                  <Icon name={r.icon} size={20} />
                </span>
                <h3 className="mt-8 text-[13px] font-bold uppercase tracking-[0.16em]">{r.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{r.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
