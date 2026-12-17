import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Icon from '../../components/ui/Icon'
import { categories, toolPresets } from '../../lib/config'
import MediaField from '../components/MediaField'
import { run, supabase } from '../lib/supabase'
import { Btn, Notice, PageLoader, Panel, Select, StatusBadge, Switch, TagInput, TextArea, TextInput, useConfirm, useToast } from '../ui'

const blank = {
  title: '',
  category: 'video',
  client: '',
  year: String(new Date().getFullYear()),
  description: '',
  tools: [],
  thumbnail_url: '',
  thumbnail_path: null,
  project_url: '',
  featured: false,
  published: false,
}
const editable = Object.keys(blank)

// Returns a normalised https URL, '' when empty, or null when invalid.
// Accepts any web link: Google Drive, Dropbox, OneDrive, Frame.io, YouTube…
function normaliseLink(input) {
  let url = input.trim()
  if (!url) return ''
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(url)) url = `https://${url}`
  try {
    const u = new URL(url)
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.') || /\s/.test(url)) return null
    return u.href
  } catch {
    return null
  }
}

export default function ProjectEditorPage() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const toast = useToast()
  const confirm = useConfirm()
  const [form, setForm] = useState(isNew ? blank : null)
  const [saved, setSaved] = useState(isNew ? blank : null) // last saved state, for "unsaved changes"
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isNew) {
      setForm(blank)
      setSaved(blank)
      return
    }
    run(supabase.from('projects').select('*').eq('id', id).maybeSingle())
      .then((row) => {
        if (!row) {
          toast.error('That project no longer exists.')
          return navigate('/admin/projects', { replace: true })
        }
        const f = Object.fromEntries(editable.map((k) => [k, row[k] ?? blank[k]]))
        setForm(f)
        setSaved(f)
      })
      .catch((e) => toast.error(e))
  }, [id, isNew, navigate, toast])

  const dirty = form && saved && JSON.stringify(form) !== JSON.stringify(saved)
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  if (!form) return <PageLoader />

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }))
    setErrors({})
  }

  const save = async () => {
    const errs = {}
    if (!form.title.trim()) errs.title = 'Give your project a title.'
    if (form.published && !form.thumbnail_url) errs.thumbnail = 'A thumbnail is required to publish — upload one or switch off "Published".'
    const projectUrl = normaliseLink(form.project_url)
    if (projectUrl === null) errs.project_url = 'That doesn’t look like a valid link. Copy the full share link, e.g. https://drive.google.com/…'
    if (Object.keys(errs).length) {
      setErrors(errs)
      toast.error(Object.values(errs)[0])
      return
    }

    setSaving(true)
    try {
      const payload = { ...form, title: form.title.trim(), project_url: projectUrl }
      // Only one project can be featured: un-feature the others first.
      if (payload.featured) {
        let q = supabase.from('projects').update({ featured: false }).eq('featured', true)
        if (!isNew) q = q.neq('id', id)
        await run(q)
      }
      const row = isNew
        ? await run(supabase.from('projects').insert(payload).select().single())
        : await run(supabase.from('projects').update(payload).eq('id', id).select().single())
      const f = Object.fromEntries(editable.map((k) => [k, row[k] ?? blank[k]]))
      setForm(f)
      setSaved(f)
      toast.success(
        row.published
          ? saved.published
            ? 'Changes saved — the website is updated.'
            : `"${row.title}" is now live on your website.`
          : 'Saved as draft (not visible on the website).',
      )
      if (isNew) navigate(`/admin/projects/${row.id}`, { replace: true })
    } catch (e) {
      toast.error(e)
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    const ok = await confirm({
      title: 'Delete project?',
      message: `"${form.title || 'This project'}" will be permanently removed. Its images and videos stay in your Media library.`,
      confirmLabel: 'Delete project',
      danger: true,
    })
    if (!ok) return
    try {
      await run(supabase.from('projects').delete().eq('id', id).select(), { expectRows: true })
      toast.success('Project deleted.')
      navigate('/admin/projects', { replace: true })
    } catch (e) {
      toast.error(e)
    }
  }

  const saveLabel = form.published ? (saved.published ? 'Save Changes' : 'Save & Publish') : 'Save Draft'

  return (
    <div className="pb-24">
      <Link to="/admin/projects" className="mb-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink-2 hover:text-ink">
        <Icon name="arrowRight" size={15} className="rotate-180" />
        All projects
      </Link>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h1 className="text-[28px] font-bold tracking-[-0.035em] sm:text-[32px]">{isNew ? 'Add Project' : 'Edit Project'}</h1>
        {!isNew && <StatusBadge published={saved.published} />}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="space-y-5">
          <Panel title="Details">
            <div className="grid gap-5">
              <TextInput
                label="Project Title *"
                value={form.title}
                onChange={(e) => set({ title: e.target.value })}
                placeholder="e.g. High-Converting VSL Edit"
                error={errors.title}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Select
                  label="Category"
                  value={form.category}
                  onChange={(e) => set({ category: e.target.value })}
                  options={categories.map((c) => ({ value: c.id, label: c.label }))}
                />
                <TextInput label="Year" value={form.year} onChange={(e) => set({ year: e.target.value })} placeholder="2026" inputMode="numeric" />
              </div>
              <TextInput label="Client" value={form.client} onChange={(e) => set({ client: e.target.value })} placeholder="Client or brand name" />
              <TextArea
                label="Description"
                rows={5}
                value={form.description}
                onChange={(e) => set({ description: e.target.value })}
                placeholder="One or two sentences about the project, the goal and what you did."
              />
              <TagInput label="Tools Used" value={form.tools} onChange={(tools) => set({ tools })} presets={toolPresets} placeholder="Add a tool" />
            </div>
          </Panel>

          <Panel title="Project Link" description="Visitors who click this project are taken straight here, in a new tab.">
            <div className="flex items-start gap-3">
              <span className="mt-[29px] grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line-strong text-blue-bright">
                <Icon name="link" size={18} />
              </span>
              <TextInput
                className="min-w-0 flex-1"
                label="Project Link"
                value={form.project_url}
                onChange={(e) => set({ project_url: e.target.value })}
                placeholder="https://drive.google.com/…"
                inputMode="url"
                hint="Paste the cloud storage or project URL where this project can be viewed (Google Drive, Dropbox, OneDrive, Frame.io, YouTube, Vimeo…). Make sure its sharing is set to “Anyone with the link”."
                error={errors.project_url}
              />
            </div>
            {normaliseLink(form.project_url) ? (
              <a
                href={normaliseLink(form.project_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-14 mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-blue-bright hover:underline"
              >
                Test link
                <Icon name="arrowUpRight" size={14} />
              </a>
            ) : (
              !form.project_url.trim() && (
                <p className="ml-14 mt-3 text-[13px] text-ink-3">No link: the project shows on your site without a “View Project” button.</p>
              )
            )}
          </Panel>
        </div>

        <div className="space-y-5 lg:sticky lg:top-8">
          <Panel title="Visibility">
            <div className="space-y-5">
              <Switch
                label="Published"
                description={form.published ? 'Visible on your website' : 'Hidden — only you can see it'}
                checked={form.published}
                onChange={(published) => set({ published })}
              />
              <Switch
                label="Featured Project"
                description="Shown large near the top of the site (only one at a time)"
                checked={form.featured}
                onChange={(featured) => set({ featured })}
              />
            </div>
          </Panel>

          <Panel title="Project Thumbnail" description="Shown on the project card. 16:10 or 16:9 works best.">
            <MediaField kind="image" value={{ url: form.thumbnail_url, path: form.thumbnail_path }} onChange={({ url, path }) => set({ thumbnail_url: url, thumbnail_path: path })} />
            {errors.thumbnail && (
              <div className="mt-3">
                <Notice tone="error">{errors.thumbnail}</Notice>
              </div>
            )}
          </Panel>
        </div>
      </div>

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/85 backdrop-blur-xl lg:left-[256px]">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-12">
          <p className="text-[13px] text-ink-3">{dirty ? 'You have unsaved changes' : isNew ? 'New project' : 'All changes saved'}</p>
          <div className="flex gap-2">
            {!isNew && (
              <Btn variant="dangerGhost" icon="trash" onClick={remove} disabled={saving}>
                <span className="hidden sm:inline">Delete</span>
              </Btn>
            )}
            <Btn onClick={save} loading={saving} icon={form.published ? 'check' : undefined} disabled={!dirty && !isNew}>
              {saveLabel}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
