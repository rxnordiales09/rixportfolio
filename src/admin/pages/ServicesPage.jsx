import { useCallback, useEffect, useState } from 'react'
import Icon, { serviceIcons } from '../../components/ui/Icon'
import { run, supabase } from '../lib/supabase'
import { Btn, EmptyState, IconBtn, Modal, PageHeader, PageLoader, StatusBadge, Switch, TagInput, TextArea, TextInput, useConfirm, useToast } from '../ui'

const blank = { title: '', description: '', icon: 'spark', tags: [], published: true }

export default function ServicesPage() {
  const toast = useToast()
  const confirm = useConfirm()
  const [items, setItems] = useState(null)
  const [editing, setEditing] = useState(null) // null | { ...service } (no id = new)
  const [busy, setBusy] = useState(false)

  const load = useCallback(
    () =>
      run(supabase.from('services').select('*').order('sort_order').order('created_at'))
        .then(setItems)
        .catch((e) => toast.error(e)),
    [toast],
  )
  useEffect(() => {
    load()
  }, [load])

  const guard = async (fn) => {
    setBusy(true)
    try {
      await fn()
      await load()
    } catch (e) {
      toast.error(e)
    } finally {
      setBusy(false)
    }
  }

  // Swap with the neighbour, then rewrite sort_order as 1..n.
  const move = (index, dir) =>
    guard(async () => {
      const next = [...items]
      ;[next[index], next[index + dir]] = [next[index + dir], next[index]]
      setItems(next)
      await Promise.all(
        next.map((s, i) => (s.sort_order === i + 1 ? null : run(supabase.from('services').update({ sort_order: i + 1 }).eq('id', s.id)))),
      )
    })

  const togglePublish = (s) =>
    guard(async () => {
      await run(supabase.from('services').update({ published: !s.published }).eq('id', s.id).select(), { expectRows: true })
      toast.success(s.published ? `"${s.title}" hidden from the website.` : `"${s.title}" is live on the website.`)
    })

  const remove = async (s) => {
    const ok = await confirm({ title: 'Delete service?', message: `"${s.title}" will be permanently removed.`, confirmLabel: 'Delete', danger: true })
    if (ok)
      guard(async () => {
        await run(supabase.from('services').delete().eq('id', s.id).select(), { expectRows: true })
        toast.success('Service deleted.')
      })
  }

  const save = () =>
    guard(async () => {
      const { id, title, description, icon, tags, published } = editing
      if (!title.trim()) throw new Error('Give the service a title.')
      const payload = { title: title.trim(), description, icon, tags, published }
      if (id) {
        await run(supabase.from('services').update(payload).eq('id', id).select(), { expectRows: true })
      } else {
        const maxOrder = Math.max(0, ...items.map((s) => s.sort_order))
        await run(supabase.from('services').insert({ ...payload, sort_order: maxOrder + 1 }))
      }
      setEditing(null)
      toast.success(id ? 'Service updated.' : 'Service added.')
    })

  return (
    <>
      <PageHeader
        title="Services"
        description="What you offer. Use the arrows to change the order they appear on the website."
        actions={
          <Btn icon="plus" onClick={() => setEditing({ ...blank })}>
            Add Service
          </Btn>
        }
      />

      {!items ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState icon="spark" title="No services yet" description="Add the services you offer to show them on your website." action={<Btn icon="plus" onClick={() => setEditing({ ...blank })}>Add Service</Btn>} />
      ) : (
        <ul className="space-y-3">
          {items.map((s, i) => (
            <li key={s.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-white/[0.03] text-blue-bright">
                  <Icon name={s.icon} size={20} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[16px] font-semibold">{s.title}</h2>
                    <StatusBadge published={s.published} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-[14px] text-ink-2">{s.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-0.5">
                <IconBtn icon="chevronUp" label="Move up" disabled={busy || i === 0} onClick={() => move(i, -1)} />
                <IconBtn icon="chevronDown" label="Move down" disabled={busy || i === items.length - 1} onClick={() => move(i, 1)} />
                <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
                <IconBtn icon="edit" label="Edit" disabled={busy} onClick={() => setEditing({ ...s })} />
                <IconBtn icon={s.published ? 'eyeOff' : 'eye'} label={s.published ? 'Unpublish' : 'Publish'} disabled={busy} onClick={() => togglePublish(s)} />
                <IconBtn icon="trash" label="Delete" variant="danger" disabled={busy} onClick={() => remove(s)} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => !busy && setEditing(null)}
        title={editing?.id ? 'Edit Service' : 'Add Service'}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setEditing(null)} disabled={busy}>
              Cancel
            </Btn>
            <Btn onClick={save} loading={busy}>
              {editing?.id ? 'Save Changes' : 'Add Service'}
            </Btn>
          </>
        }
      >
        {editing && (
          <div className="space-y-5">
            <TextInput label="Title *" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="e.g. Video Editing" />
            <TextArea label="Description" rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            <div>
              <p className="mb-2 text-[13px] font-semibold text-ink-2">Icon</p>
              <div role="radiogroup" aria-label="Icon" className="flex flex-wrap gap-2">
                {serviceIcons.map((name) => (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={editing.icon === name}
                    aria-label={name}
                    onClick={() => setEditing({ ...editing, icon: name })}
                    className={`grid h-11 w-11 place-items-center rounded-xl border transition-colors ${
                      editing.icon === name ? 'border-blue bg-blue/15 text-blue-bright' : 'border-line-strong text-ink-2 hover:border-line-blue hover:text-ink'
                    }`}
                  >
                    <Icon name={name} size={20} />
                  </button>
                ))}
              </div>
            </div>
            <TagInput label="Tags" hint="Short labels shown under the description." value={editing.tags} onChange={(tags) => setEditing({ ...editing, tags })} placeholder="e.g. YouTube" />
            <Switch label="Published" description="Show this service on the website" checked={editing.published} onChange={(published) => setEditing({ ...editing, published })} />
          </div>
        )}
      </Modal>
    </>
  )
}
