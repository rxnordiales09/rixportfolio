import { useCallback, useEffect, useState } from 'react'
import MediaField from '../components/MediaField'
import { run, supabase } from '../lib/supabase'
import { Btn, EmptyState, IconBtn, Modal, PageHeader, PageLoader, StatusBadge, Switch, TextArea, TextInput, useConfirm, useToast } from '../ui'

const blank = { name: '', company: '', role: '', quote: '', avatar_url: '', avatar_path: null, published: true }

const initials = (name) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)

export default function TestimonialsPage() {
  const toast = useToast()
  const confirm = useConfirm()
  const [items, setItems] = useState(null)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(
    () =>
      run(supabase.from('testimonials').select('*').order('sort_order').order('created_at'))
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

  const togglePublish = (t) =>
    guard(async () => {
      await run(supabase.from('testimonials').update({ published: !t.published }).eq('id', t.id).select(), { expectRows: true })
      toast.success(t.published ? 'Testimonial hidden from the website.' : 'Testimonial is live on the website.')
    })

  const remove = async (t) => {
    const ok = await confirm({ title: 'Delete testimonial?', message: `The testimonial from ${t.name} will be permanently removed.`, confirmLabel: 'Delete', danger: true })
    if (ok)
      guard(async () => {
        await run(supabase.from('testimonials').delete().eq('id', t.id).select(), { expectRows: true })
        toast.success('Testimonial deleted.')
      })
  }

  const save = () =>
    guard(async () => {
      const { id, name, company, role, quote, avatar_url, avatar_path, published } = editing
      if (!name.trim() || !quote.trim()) throw new Error('Client name and quote are required.')
      const payload = { name: name.trim(), company, role, quote: quote.trim(), avatar_url, avatar_path, published }
      if (id) {
        await run(supabase.from('testimonials').update(payload).eq('id', id).select(), { expectRows: true })
      } else {
        const maxOrder = Math.max(0, ...items.map((t) => t.sort_order))
        await run(supabase.from('testimonials').insert({ ...payload, sort_order: maxOrder + 1 }))
      }
      setEditing(null)
      toast.success(id ? 'Testimonial updated.' : 'Testimonial added.')
    })

  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Client feedback shown on your website. The section is hidden when nothing is published."
        actions={
          <Btn icon="plus" onClick={() => setEditing({ ...blank })}>
            Add Testimonial
          </Btn>
        }
      />

      {!items ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState icon="quote" title="No testimonials yet" description="Add feedback from happy clients to build trust." action={<Btn icon="plus" onClick={() => setEditing({ ...blank })}>Add Testimonial</Btn>} />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((t) => (
            <li key={t.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {t.avatar_url ? (
                    <img src={t.avatar_url} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-strong bg-card-2 text-[13px] font-bold text-ink-2">{initials(t.name)}</span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{t.name}</p>
                    <p className="truncate text-[13px] text-ink-3">{[t.role, t.company].filter(Boolean).join(', ')}</p>
                  </div>
                </div>
                <StatusBadge published={t.published} />
              </div>
              <p className="mt-4 line-clamp-3 flex-1 text-[14px] leading-relaxed text-ink-2">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-4 flex justify-end gap-0.5 border-t border-line pt-3">
                <IconBtn icon="edit" label="Edit" disabled={busy} onClick={() => setEditing({ ...t })} />
                <IconBtn icon={t.published ? 'eyeOff' : 'eye'} label={t.published ? 'Unpublish' : 'Publish'} disabled={busy} onClick={() => togglePublish(t)} />
                <IconBtn icon="trash" label="Delete" variant="danger" disabled={busy} onClick={() => remove(t)} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => !busy && setEditing(null)}
        title={editing?.id ? 'Edit Testimonial' : 'Add Testimonial'}
        width={620}
        footer={
          <>
            <Btn variant="secondary" onClick={() => setEditing(null)} disabled={busy}>
              Cancel
            </Btn>
            <Btn onClick={save} loading={busy}>
              {editing?.id ? 'Save Changes' : 'Add Testimonial'}
            </Btn>
          </>
        }
      >
        {editing && (
          <div className="space-y-5">
            <TextInput label="Client Name *" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Company" value={editing.company} onChange={(e) => setEditing({ ...editing, company: e.target.value })} />
              <TextInput label="Role" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} placeholder="e.g. Marketing Lead" />
            </div>
            <TextArea label="Quote *" rows={4} value={editing.quote} onChange={(e) => setEditing({ ...editing, quote: e.target.value })} />
            <MediaField
              kind="image"
              label="Profile Image (optional)"
              aspect="aspect-[16/7]"
              value={{ url: editing.avatar_url, path: editing.avatar_path }}
              onChange={({ url, path }) => setEditing((e) => ({ ...e, avatar_url: url, avatar_path: path }))}
            />
            <Switch label="Published" description="Show this testimonial on the website" checked={editing.published} onChange={(published) => setEditing({ ...editing, published })} />
          </div>
        )}
      </Modal>
    </>
  )
}
