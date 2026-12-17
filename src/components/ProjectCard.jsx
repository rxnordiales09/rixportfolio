import { categoryLabel } from '../lib/config'
import Icon from './ui/Icon'

// The whole card links to the project's external URL (Drive, Dropbox,
// Frame.io…) in a new tab. Without a URL the card is plain, with no link.
export default function ProjectCard({ project }) {
  const href = project.projectUrl
  const Wrapper = href ? 'a' : 'div'
  const linkProps = href
    ? {
        href,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': `View project: ${project.title} (opens in a new tab)`,
      }
    : {}

  return (
    <article className={`card group flex h-full flex-col overflow-hidden ${href ? 'card-hover' : ''}`}>
      <Wrapper {...linkProps} className="flex h-full flex-col text-left focus-visible:outline-offset-[-2px]">
        <div className="relative m-2 aspect-[16/10] overflow-hidden rounded-[11px] border border-line bg-bg-2">
          {project.thumbnail ? (
            <img
              src={project.thumbnail}
              alt=""
              loading="lazy"
              decoding="async"
              width="1600"
              height="1000"
              className={`h-full w-full object-cover ${href ? 'transition-transform duration-[900ms] ease-out-soft group-hover:scale-[1.045]' : ''}`}
            />
          ) : (
            <div className="grid-texture h-full w-full [mask-image:none]" />
          )}
          {/* Hover overlay */}
          {href && (
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-bg/90 via-bg/20 to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span className="inline-flex translate-y-2 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md transition-transform duration-500 ease-out-soft group-hover:translate-y-0">
                <Icon name="arrowUpRight" size={16} />
                Open project
              </span>
            </div>
          )}
          <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-bg/70 px-3 py-1 text-[11px] font-semibold tracking-wide text-ink-2 backdrop-blur-md">
            {categoryLabel(project.category)}
          </span>
        </div>

        <div className="flex flex-1 flex-col px-5 pb-6 pt-4 sm:px-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-[20px] font-bold tracking-[-0.025em]">{project.title}</h3>
            <span className="text-[13px] text-ink-3">{project.year}</span>
          </div>
          <p className="mt-2 line-clamp-2 text-[14.5px] leading-relaxed text-ink-2">{project.description}</p>
          {href && (
            <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-semibold text-ink transition-colors duration-300 group-hover:text-blue-bright">
              View Project
              <Icon name="arrowRight" size={16} className="transition-transform duration-300 ease-out-soft group-hover:translate-x-1" />
            </span>
          )}
        </div>
      </Wrapper>
    </article>
  )
}
