import { useContent } from '../content/ContentContext'
import Button from './ui/Button'
import HeroVisual from './HeroVisual'

export default function Hero() {
  const { profile } = useContent()
  return (
    <section id="home" aria-labelledby="hero-title" className="relative overflow-hidden pb-20 pt-[128px] lg:pb-28 lg:pt-[168px]">
      <div className="grid-texture pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] -z-10 h-[640px] w-[820px] rounded-full bg-[radial-gradient(closest-side,rgba(47,107,255,0.16),transparent)]"
        aria-hidden="true"
      />

      <div className="container-x grid items-center gap-16 lg:grid-cols-[1.02fr_1fr] lg:gap-12 xl:gap-20">
        <div>
          <p className="eyebrow animate-rise mb-7 flex items-center gap-3">
            <span className="h-px w-6 bg-blue" aria-hidden="true" />
            Video Editor <span className="text-ink-3">•</span> Graphic Designer
          </p>

          <h1 id="hero-title" className="heading-xl animate-rise text-balance [animation-delay:80ms]">
            I Turn Ideas Into <span className="text-accent">Visuals</span> That Get Attention.
          </h1>

          <p className="animate-rise mt-7 max-w-[520px] text-[17px] leading-relaxed text-ink-2 [animation-delay:160ms] sm:text-[18px]">
            I create high-quality video edits and graphic designs for brands, creators, and businesses that
            want to stand out.
          </p>

          <div className="animate-rise mt-10 flex flex-col gap-3 [animation-delay:240ms] sm:flex-row">
            <Button href="#work" icon="arrowRight" className="w-full sm:w-auto">
              View My Work
            </Button>
            <Button href="#contact" variant="secondary" className="w-full sm:w-auto">
              Let&apos;s Work Together
            </Button>
          </div>

          {profile.available && (
            <p className="animate-rise mt-9 inline-flex items-center gap-2.5 text-[14px] text-ink-2 [animation-delay:320ms]">
              <span className="relative h-2 w-2 animate-pulse-dot rounded-full bg-emerald-400" aria-hidden="true" />
              {profile.availabilityText}
            </p>
          )}
        </div>

        <div className="animate-fade [animation-delay:250ms]">
          <HeroVisual />
        </div>
      </div>
    </section>
  )
}
