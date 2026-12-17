import { processSteps } from '../data/site'
import SectionHeading, { Accent } from './ui/SectionHeading'
import Reveal from './ui/Reveal'

export default function Process() {
  return (
    <section aria-labelledby="process-title" className="section-y border-t border-line bg-bg-2">
      <div className="container-x">
        <SectionHeading
          id="process-title"
          eyebrow="My Process"
          lines={['From Raw Idea', <>To <Accent>Final Cut.</Accent></>]}
          aside={
            <p className="max-w-sm text-[16px] leading-relaxed text-ink-2">
              A clear four-step workflow, so you always know where your project stands.
            </p>
          }
        />

        <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {processSteps.map((s, i) => (
            <Reveal as="li" key={s.number} delay={i * 90} className="h-full">
              <div className="card card-hover group flex h-full flex-col p-7">
                <div className="flex items-center gap-3">
                  <span className="text-[44px] font-extrabold leading-none tracking-[-0.05em] text-blue-bright">
                    {s.number}
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-r from-line-blue to-transparent" aria-hidden="true" />
                </div>
                <h3 className="mt-12 text-[13px] font-bold uppercase tracking-[0.18em]">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{s.description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
