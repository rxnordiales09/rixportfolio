import { useContent } from '../content/ContentContext'
import { Accent } from './ui/SectionHeading'
import Reveal from './ui/Reveal'
import Button from './ui/Button'

export default function About() {
  const { profile } = useContent()
  return (
    <section id="about" aria-labelledby="about-title" className="section-y border-t border-line">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[0.85fr_1fr] lg:gap-20">
        {/* Portrait */}
        <Reveal className="mx-auto w-full max-w-[440px] lg:mx-0">
          <div className="card relative overflow-hidden rounded-[20px] p-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] border border-line bg-bg-2">
              {profile.photo ? (
                <img
                  src={profile.photo}
                  alt={`Portrait of ${profile.name}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid-texture absolute inset-0 grid place-items-center [mask-image:none]">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_25%,rgba(47,107,255,0.28),transparent_65%)]" />
                  <span className="relative text-[120px] font-extrabold tracking-[-0.06em] text-white/90" aria-hidden="true">
                    {profile.name.charAt(0)}<span className="text-blue-bright">.</span>
                  </span>
                  <span className="absolute bottom-5 left-5 text-[11px] font-semibold tracking-[0.16em] text-ink-3">
                    PHOTO PLACEHOLDER
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between px-3 py-4">
              <div>
                <p className="text-[15px] font-semibold">{profile.name}</p>
                <p className="text-[13px] text-ink-3">{profile.role}</p>
              </div>
              <p className="text-right text-[12px] text-ink-3">{profile.location}</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="h-px w-6 bg-blue" aria-hidden="true" />
            About Me
          </p>
          <h2 id="about-title" className="heading-lg text-balance">
            <span className="block">Creative Thinking.</span>
            <Accent>Technical Execution.</Accent>
          </h2>
          <p className="mt-8 whitespace-pre-line text-[17px] leading-relaxed text-ink-2">{profile.bio}</p>

          <figure className="mt-10 border-l-2 border-blue pl-6">
            <blockquote className="text-[20px] font-semibold leading-snug tracking-[-0.02em] sm:text-[22px]">
              &ldquo;Good editing is invisible. You don&apos;t notice the cuts — you just keep watching.&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-[13px] font-medium uppercase tracking-[0.14em] text-ink-3">
              Creative philosophy
            </figcaption>
          </figure>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button href="#contact" icon="arrowRight" className="w-full sm:w-auto">
              Let&apos;s Work Together
            </Button>
            <Button href="#work" variant="secondary" className="w-full sm:w-auto">
              See My Work
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
