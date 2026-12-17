import { useContent } from '../content/ContentContext'
import Reveal from './ui/Reveal'
import Button from './ui/Button'

export default function FeaturedProject() {
  const project = useContent().projects.find((p) => p.featured)
  if (!project) return null
  const href = project.projectUrl
  const external = { target: '_blank', rel: 'noopener noreferrer' }

  const thumbnail = project.thumbnail ? (
    <img src={project.thumbnail} alt={project.title} loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
  ) : (
    <div className="grid-texture aspect-video w-full [mask-image:none]" />
  )

  return (
    <section aria-labelledby="featured-title" className="pb-24 lg:pb-36">
      <div className="container-x">
        <div className="card overflow-hidden rounded-[20px] p-3 sm:p-4 lg:grid lg:grid-cols-[1.45fr_1fr] lg:items-center lg:gap-4">
          {/* Thumbnail */}
          <Reveal className="relative">
            <div className="pointer-events-none absolute -inset-px rounded-[14px] bg-[radial-gradient(ellipse_at_30%_0%,rgba(47,107,255,0.35),transparent_60%)] opacity-70 blur-xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[14px] border border-line bg-bg">
              <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-ink-3">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-bright" aria-hidden="true" />
                  PREVIEW
                </span>
                <span>4K · 16:9</span>
              </div>
              {href ? (
                <a href={href} {...external} tabIndex={-1} aria-hidden="true" className="block">
                  {thumbnail}
                </a>
              ) : (
                thumbnail
              )}
              <div className="flex items-center gap-4 border-t border-line px-4 py-3" aria-hidden="true">
                <span className="text-[11px] font-medium tabular-nums text-ink-2">00:38</span>
                <span className="relative h-1 flex-1 rounded-full bg-white/10">
                  <span className="absolute inset-y-0 left-0 w-[38%] rounded-full bg-blue" />
                  <span className="absolute left-[38%] top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow" />
                </span>
                <span className="text-[11px] font-medium tabular-nums text-ink-3">01:42</span>
              </div>
            </div>
          </Reveal>

          {/* Info */}
          <Reveal delay={120} className="px-4 pb-6 pt-10 sm:px-6 lg:px-10 lg:py-10">
            <p className="eyebrow">
              01 <span className="text-ink-3">/</span> Featured Project
            </p>
            <h2 id="featured-title" className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-[44px]">
              {project.title}
            </h2>
            <p className="mt-5 text-[16px] leading-relaxed text-ink-2">{project.description}</p>

            <dl className="mt-9 grid grid-cols-2 gap-6 border-t border-line pt-7">
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-3">Year</dt>
                <dd className="mt-2 text-[15px] font-medium">{project.year}</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-3">Tools</dt>
                <dd className="mt-2 space-y-1 text-[15px] font-medium">
                  {project.tools.map((t) => (
                    <span key={t} className="block">
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            {href && (
              <Button href={href} {...external} icon="arrowUpRight" className="mt-10 w-full sm:w-auto" aria-label={`View project: ${project.title} (opens in a new tab)`}>
                View Project
              </Button>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
