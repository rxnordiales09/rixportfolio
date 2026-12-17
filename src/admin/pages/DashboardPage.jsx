import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Icon from '../../components/ui/Icon'
import { categoryLabel } from '../../lib/config'
import { run, supabase } from '../lib/supabase'
import { Notice, PageHeader, Spinner, StatusBadge, formatDate, useToast } from '../ui'

const count = async (table, filter) => {
  let q = supabase.from(table).select('*', { count: 'exact', head: true })
  if (filter) q = filter(q)
  const { count: n, error } = await q
  if (error) throw new Error(error.message)
  return n ?? 0
}

export default function DashboardPage() {
  const toast = useToast()
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [placeholderEmail, setPlaceholderEmail] = useState(false)

  useEffect(() => {
    Promise.all([
      count('projects'),
      count('projects', (q) => q.eq('published', true)),
      count('projects', (q) => q.eq('published', false)),
      count('media'),
      run(supabase.from('projects').select('id,title,category,published,thumbnail_url,updated_at').order('updated_at', { ascending: false }).limit(5)),
      run(supabase.from('settings').select('email').eq('id', 1).maybeSingle()),
    ])
      .then(([total, published, drafts, media, rec, settings]) => {
        setStats({ total, published, drafts, media })
        setRecent(rec)
        setPlaceholderEmail(!settings?.email || settings.email === 'your@email.com')
      })
      .catch((e) => toast.error(e))
  }, [toast])

  const cards = [
    { label: 'Total Projects', value: stats?.total, icon: 'layers' },
    { label: 'Published', value: stats?.published, icon: 'eye' },
    { label: 'Drafts', value: stats?.drafts, icon: 'edit' },
    { label: 'Total Media', value: stats?.media, icon: 'image' },
  ]

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="An overview of your portfolio."
        actions={
          <Link to="/admin/projects/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-blue px-5 text-[14px] font-semibold text-white hover:bg-blue-bright">
            <Icon name="plus" size={17} />
            Add Project
          </Link>
        }
      />

      {placeholderEmail && (
        <div className="mb-6">
          <Notice tone="warn">
            Your public contact email is still a placeholder.{' '}
            <Link to="/admin/about" className="font-semibold underline underline-offset-2">
              Update it in About Me
            </Link>
            .
          </Notice>
        </div>
      )}

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {cards.map((c) => (
          <li key={c.label} className="card p-5 sm:p-6">
            <div className="flex items-start justify-between">
              <p className="text-[34px] font-bold leading-none tracking-[-0.04em] tabular-nums sm:text-[40px]">
                {stats ? c.value : <Spinner size={22} className="text-ink-3" />}
              </p>
              <Icon name={c.icon} size={18} className="text-blue-bright" />
            </div>
            <p className="mt-3 text-[13px] font-medium text-ink-2">{c.label}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className="card overflow-hidden">
          <header className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
            <h2 className="text-[16px] font-semibold">Recently edited</h2>
            <Link to="/admin/projects" className="text-[13px] font-semibold text-blue-bright hover:underline">
              All projects
            </Link>
          </header>
          {recent.length === 0 ? (
            <p className="px-6 py-10 text-center text-[14px] text-ink-3">{stats ? 'No projects yet.' : 'Loading…'}</p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((p) => (
                <li key={p.id}>
                  <Link to={`/admin/projects/${p.id}`} className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-white/[0.02] sm:px-6">
                    <span className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-line bg-bg-2">
                      {p.thumbnail_url && <img src={p.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14.5px] font-medium">{p.title}</span>
                      <span className="block text-[12.5px] text-ink-3">
                        {categoryLabel(p.category)} · {formatDate(p.updated_at)}
                      </span>
                    </span>
                    <StatusBadge published={p.published} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-[16px] font-semibold">Quick actions</h2>
          <ul className="mt-4 space-y-2">
            {[
              { to: '/admin/projects/new', icon: 'plus', label: 'Add a project' },
              { to: '/admin/media', icon: 'upload', label: 'Upload media' },
              { to: '/admin/about', icon: 'user', label: 'Edit profile & socials' },
              { to: '/admin/services', icon: 'spark', label: 'Edit services' },
            ].map((a) => (
              <li key={a.to}>
                <Link to={a.to} className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-[14px] font-medium transition-colors hover:border-line-blue hover:bg-blue/5">
                  <Icon name={a.icon} size={17} className="text-blue-bright" />
                  {a.label}
                  <Icon name="arrowRight" size={16} className="ml-auto text-ink-3" />
                </Link>
              </li>
            ))}
            <li>
              <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-[14px] font-medium transition-colors hover:border-line-blue hover:bg-blue/5">
                <Icon name="eye" size={17} className="text-blue-bright" />
                View live website
                <Icon name="arrowUpRight" size={16} className="ml-auto text-ink-3" />
              </a>
            </li>
          </ul>
        </section>
      </div>
    </>
  )
}
