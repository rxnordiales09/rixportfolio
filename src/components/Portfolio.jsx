import { useState } from 'react'
import { categories } from '../lib/config'
import { useContent } from '../content/ContentContext'
import SectionHeading, { Accent } from './ui/SectionHeading'
import ProjectCard from './ProjectCard'
import Reveal from './ui/Reveal'

export default function Portfolio() {
  const { projects } = useContent()
  const [filter, setFilter] = useState('all')
  // The featured project gets its own section, so it's left out of the grid.
  const gridProjects = projects.filter((p) => !p.featured)
  const visible = filter === 'all' ? gridProjects : gridProjects.filter((p) => p.category === filter)
  // Only show filter tabs that have projects in them.
  const tabs = [{ id: 'all', label: 'All' }, ...categories.filter((c) => gridProjects.some((p) => p.category === c.id))]

  return (
    <section id="work" aria-labelledby="work-title" className="section-y">
      <div className="container-x">
        <SectionHeading
          id="work-title"
          eyebrow="Selected Work"
          lines={['Work That Speaks', <>For <Accent>Itself.</Accent></>]}
        />

        <Reveal className="-mx-5 mb-10 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0">
          <div role="group" aria-label="Filter projects" className="inline-flex gap-1 rounded-full border border-line bg-white/[0.02] p-1">
            {tabs.map((c) => {
              const count = c.id === 'all' ? gridProjects.length : gridProjects.filter((p) => p.category === c.id).length
              const active = filter === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(c.id)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors duration-300 sm:px-5 ${
                    active ? 'bg-blue text-white' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {c.label}
                  <span className={`text-[11px] ${active ? 'text-white/70' : 'text-ink-3'}`}>{count}</span>
                </button>
              )
            })}
          </div>
        </Reveal>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5" aria-live="polite">
          {visible.map((p, i) => (
            <li key={`${filter}-${p.id}`} className="animate-fade" style={{ animationDelay: `${i * 60}ms` }}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
        {visible.length === 0 && <p className="py-16 text-center text-ink-3">No projects in this category yet.</p>}
      </div>
    </section>
  )
}
