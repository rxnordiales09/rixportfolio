import { tools } from '../data/site'
import Reveal from './ui/Reveal'

export default function Tools() {
  return (
    <section aria-labelledby="tools-title" className="section-y">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="h-px w-6 bg-blue" aria-hidden="true" />
            Toolkit
          </p>
          <h2 id="tools-title" className="text-[34px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-[44px]">
            Tools I Use
          </h2>
          <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-ink-2">
            Industry-standard software for editing, motion, and design — chosen for each project, not out of habit.
          </p>
        </Reveal>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {tools.map((t, i) => (
            <Reveal as="li" key={t.name} delay={i * 50}>
              <div className="card card-hover group flex h-full flex-col p-5">
                <span className="grid h-11 w-11 place-items-center rounded-[10px] border border-line-strong bg-bg text-[15px] font-bold tracking-tight text-ink transition-colors duration-300 group-hover:border-line-blue group-hover:text-blue-bright">
                  {t.mark}
                </span>
                <p className="mt-6 text-[15px] font-semibold tracking-[-0.01em]">{t.name}</p>
                <p className="mt-1 text-[13px] text-ink-3">
                  {t.maker} · {t.use}
                </p>
              </div>
            </Reveal>
          ))}
          <Reveal as="li" delay={tools.length * 50}>
            <div className="flex h-full flex-col justify-end rounded-2xl border border-dashed border-line-strong p-5">
              <p className="text-[15px] font-semibold">Your workflow</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-3">I adapt to your formats, specs, and hand-off process.</p>
            </div>
          </Reveal>
        </ul>
      </div>
    </section>
  )
}
