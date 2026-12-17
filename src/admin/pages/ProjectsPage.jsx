import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Icon from '../../components/ui/Icon'
import { categoryLabel } from '../../lib/config'
import { run, supabase } from '../lib/supabase'
import { EmptyState, IconBtn, PageHeader, PageLoader, StatusBadge, formatDate, useConfirm, useToast } from '../ui'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'draft', label: 'Drafts' },
]

export default function ProjectsPage() {
  const toast = useToast()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const [projects, setProjects] = useState(null)
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(
    () =>
      run(supabase.from('projects').select('*').order('sort_order').order('created_at', { ascending: false }))
        .then(setProjects)
        .catch((e) => toast.error(e)),
    [toast],
  )
  useEffect(() => {
    load()
  }, [load])

  const act = async (id, fn) => {
    setBusyId(id)
    try {
      await fn()
      await load()
    } catch (e) {
      toast.error(e)
    } finally {
      setBusyId(null)
    }
  }

  const togglePublish = (p) =>
    act(p.id, async () => {
      if (!p.published && !p.thumbnail_url) throw new Error('Add a thumbnail before publishing — open the project to upload one.')
      await run(supabase.from('projects').update({ published: !p.published }).eq('id', p.id).select(), { expectRows: true })
      toast.success(p.published ? `"${p.title}" is now a draft (hidden from the website).` : `"${p.title}" is live on the website.`)
    })

  const duplicate = (p) =>
    act(p.id, async () => {
      // eslint-disable-next-line no-unused-vars
      const { id, created_at, updated_at, ...rest } = p
      const copy = await run(
        supabase.from('projects').insert({ ...rest, title: `${p.title} (copy)`, published: false, featured: false }).select().single(),
      )
      toast.success('Project duplicated as a draft.')
      navigate(`/admin/projects/${copy.id}`)
    })

  const remove = async (p) => {
    const ok = await confirm({
      title: 'Delete project?',
      message: `"${p.title}" will be permanently removed from your portfolio. Its images and videos stay in your Media library.`,
      confirmLabel: 'Delete project',
      danger: true,
    })
    if (!ok) return
    act(p.id, async () => {
      await run(supabase.from('projects').delete().eq('id', p.id).select(), { expectRows: true })
      toast.success('Project deleted.')
    })
  }

  const visible = (projects ?? []).filter((p) => (filter === 'all' ? true : filter === 'published' ? p.published : !p.published))

  return (
    <>
      <PageHeader
        title="Portfolio"
        description="Add, edit and publish the projects shown on your website."
        actions={
          <Link to="/admin/projects/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-blue px-5 text-[14px] font-semibold text-white hover:bg-blue-bright">
            <Icon name="plus" size={17} />
            Add Project
          </Link>
        }
      />

      {!projects ? (
        <PageLoader />
      ) : projects.length === 0 ? (
        <EmptyState
          icon="layers"
          title="No projects yet"
          description="Add your first project — upload a thumbnail and video, write a short description, and publish."
          action={
            <Link to="/admin/projects/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-blue px-5 text-[14px] font-semibold text-white hover:bg-blue-bright">
              <Icon name="plus" size={17} />
              Add Project
            </Link>
          }
        />
      ) : (
        <>
          <div role="group" aria-label="Filter projects" className="mb-4 inline-flex gap-1 rounded-full border border-line bg-white/[0.02] p-1">
            {filters.map((f) => {
              const n = projects.filter((p) => (f.id === 'all' ? true : f.id === 'published' ? p.published : !p.published)).length
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${filter === f.id ? 'bg-blue text-white' : 'text-ink-2 hover:text-ink'}`}
                >
                  {f.label} <span className="opacity-60">{n}</span>
                </button>
              )
            })}
          </div>

          <div className="card overflow-hidden">
            {/* Desktop table */}
            <table className="hidden w-full text-left text-[14px] md:table">
              <thead className="border-b border-line text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-3">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Project</th>
                  <th className="px-3 py-3.5 font-semibold">Category</th>
                  <th className="px-3 py-3.5 font-semibold">Status</th>
                  <th className="px-3 py-3.5 font-semibold">Updated</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((p) => (
                  <tr key={p.id} className={`transition-colors hover:bg-white/[0.015] ${busyId === p.id ? 'opacity-50' : ''}`}>
                    <td className="px-5 py-3">
                      <Link to={`/admin/projects/${p.id}`} className="flex items-center gap-4">
                        <Thumb url={p.thumbnail_url} />
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 font-semibold hover:text-blue-bright">
                            <span className="truncate">{p.title}</span>
                            {p.featured && (
                              <span title="Featured project" className="shrink-0 text-amber-300">
                                <Icon name="star" size={14} />
                                <span className="sr-only">Featured</span>
                              </span>
                            )}
                          </span>
                          <span className="block text-[12.5px] text-ink-3">{[p.client, p.year].filter(Boolean).join(' · ')}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-ink-2">{categoryLabel(p.category)}</td>
                    <td className="px-3 py-3">
                      <StatusBadge published={p.published} />
                    </td>
                    <td className="px-3 py-3 text-ink-2">{formatDate(p.updated_at)}</td>
                    <td className="px-5 py-3">
                      <Actions p={p} busy={busyId === p.id} onEdit={() => navigate(`/admin/projects/${p.id}`)} onDuplicate={duplicate} onToggle={togglePublish} onDelete={remove} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile list */}
            <ul className="divide-y divide-line md:hidden">
              {visible.map((p) => (
                <li key={p.id} className={`p-4 ${busyId === p.id ? 'opacity-50' : ''}`}>
                  <Link to={`/admin/projects/${p.id}`} className="flex items-center gap-3">
                    <Thumb url={p.thumbnail_url} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.title}</span>
                      <span className="block text-[12.5px] text-ink-3">
                        {categoryLabel(p.category)} · {formatDate(p.updated_at)}
                      </span>
                    </span>
                  </Link>
                  <div className="mt-3 flex items-center justify-between">
                    <StatusBadge published={p.published} />
                    <Actions p={p} busy={busyId === p.id} onEdit={() => navigate(`/admin/projects/${p.id}`)} onDuplicate={duplicate} onToggle={togglePublish} onDelete={remove} />
                  </div>
                </li>
              ))}
            </ul>

            {visible.length === 0 && <p className="px-6 py-12 text-center text-[14px] text-ink-3">Nothing here.</p>}
          </div>
        </>
      )}
    </>
  )
}

function Thumb({ url }) {
  return (
    <span className="grid h-12 w-[72px] shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-bg-2 text-ink-3">
      {url ? <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Icon name="image" size={18} />}
    </span>
  )
}

function Actions({ p, busy, onEdit, onDuplicate, onToggle, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <IconBtn icon="edit" label="Edit" onClick={onEdit} disabled={busy} />
      <IconBtn icon="duplicate" label="Duplicate" onClick={() => onDuplicate(p)} disabled={busy} />
      <IconBtn icon={p.published ? 'eyeOff' : 'eye'} label={p.published ? 'Unpublish' : 'Publish'} onClick={() => onToggle(p)} disabled={busy} />
      <IconBtn icon="trash" label="Delete" variant="danger" onClick={() => onDelete(p)} disabled={busy} />
    </div>
  )
}
