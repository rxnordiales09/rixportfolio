import Reveal from './Reveal'

// Eyebrow label + large heading (+ optional intro copy / right-side slot).
// Pass `lines` as an array; wrap words to highlight in <Accent>.
export default function SectionHeading({ id, eyebrow, lines, intro, aside, align = 'left' }) {
  const centered = align === 'center'
  return (
    <div
      className={`mb-14 flex flex-col gap-8 lg:mb-20 ${
        centered ? 'items-center text-center' : 'lg:flex-row lg:items-end lg:justify-between'
      }`}
    >
      <Reveal className={centered ? 'max-w-3xl' : 'max-w-2xl'}>
        <p className="eyebrow mb-5 flex items-center gap-3">
          <span className="h-px w-6 bg-blue" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 id={id} className="heading-lg text-balance">
          {lines.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </h2>
        {intro && <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-2">{intro}</p>}
      </Reveal>
      {aside && <Reveal delay={120}>{aside}</Reveal>}
    </div>
  )
}

export const Accent = ({ children }) => <span className="text-accent">{children}</span>
