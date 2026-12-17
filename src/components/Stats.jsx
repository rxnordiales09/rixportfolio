import { useContent } from '../content/ContentContext'
import Reveal from './ui/Reveal'

export default function Stats() {
  const { stats } = useContent()
  return (
    <section aria-label="Quick stats" className="pb-8">
      <div className="container-x">
        <Reveal className="card grid grid-cols-2 overflow-hidden lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={i}
              className={`px-6 py-8 sm:px-8 sm:py-10 ${i % 2 === 1 ? 'border-l border-line' : ''} ${
                i >= 2 ? 'border-t border-line lg:border-t-0' : ''
              } ${i === 2 ? 'lg:border-l' : ''}`}
            >
              <p className="text-[40px] font-extrabold leading-none tracking-[-0.045em] sm:text-[52px]">
                {s.value.replace(/[+%]/g, '')}
                <span className="text-blue-bright">{s.value.match(/[+%]/g)?.join('')}</span>
              </p>
              <p className="mt-3 text-[14px] text-ink-2">{s.label}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
