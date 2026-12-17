import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { ACCEPT, FORMAT_HINT, deleteMedia, findUsage, replaceMedia, uploadMedia, validateFile, describeFile } from '../lib/media'
import { run, supabase } from '../lib/supabase'
import { Btn, EmptyState, IconBtn, PageHeader, PageLoader, formatBytes, formatDate, useConfirm, useToast } from '../ui'

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'image', label: 'Images' },
  { id: 'video', label: 'Videos' },
]

export default function MediaPage() {
  const toast = useToast()
  const confirm = useConfirm()
  const inputRef = useRef(null)
  const replaceRef = useRef(null)
  const [items, setItems] = useState(null)
  const [filter, setFilter] = useState('all')
  const [queue, setQueue] = useState([]) // { key, file, preview, kind, progress, status: uploading|done|error, error }
  const [dragging, setDragging] = useState(false)
  const [replacing, setReplacing] = useState(null) // media row being replaced
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(
    () =>
      run(supabase.from('media').select('*').order('created_at', { ascending: false }))
        .then(setItems)
        .catch((e) => toast.error(e)),
    [toast],
  )
  useEffect(() => {
    load()
  }, [load])

  const patchQueue = (key, patch) => setQueue((q) => q.map((x) => (x.key === key ? { ...x, ...patch } : x)))

  const uploadAll = async (fileList) => {
    const files = Array.from(fileList ?? [])
    const accepted = []
    for (const file of files) {
      const problem = validateFile(file)
      if (problem) toast.error(problem)
      else accepted.push({ key: `${file.name}-${Date.now()}-${Math.random()}`, file, preview: URL.createObjectURL(file), kind: describeFile(file).kind, progress: 0, status: 'uploading' })
    }
    if (!accepted.length) return
    setQueue((q) => [...accepted, ...q])
    // One at a time keeps progress readable and avoids saturating the connection.
    for (const item of accepted) {
      try {
        await uploadMedia(item.file, { onProgress: (p) => patchQueue(item.key, { progress: p }) })
        patchQueue(item.key, { status: 'done', progress: 1 })
        load()
      } catch (e) {
        patchQueue(item.key, { status: 'error', error: e.message })
      }
    }
  }

  const onReplaceFile = async (file) => {
    const item = replacing
    setReplacing(null)
    if (!file || !item) return
    const problem = validateFile(file, item.file_type)
    if (problem) return toast.error(problem)
    const key = `replace-${item.id}-${Date.now()}`
    setQueue((q) => [{ key, file, preview: URL.createObjectURL(file), kind: item.file_type, progress: 0, status: 'uploading', replacing: item.name }, ...q])
    setBusyId(item.id)
    try {
      await replaceMedia(item, file, { onProgress: (p) => patchQueue(key, { progress: p }) })
      patchQueue(key, { status: 'done', progress: 1 })
      toast.success(`Replaced "${item.name}" everywhere it was used.`)
      load()
    } catch (e) {
      patchQueue(key, { status: 'error', error: e.message })
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (item) => {
    setBusyId(item.id)
    let usage = []
    try {
      usage = await findUsage(item.storage_path)
    } catch {
      /* show the generic warning */
    }
    setBusyId(null)
    const ok = await confirm({
      title: 'Delete file?',
      message: usage.length
        ? `"${item.name}" is used as: ${usage.join(', ')}. Deleting it removes it from those places too. This can't be undone.`
        : `"${item.name}" will be permanently deleted. This can't be undone.`,
      confirmLabel: 'Delete file',
      danger: true,
    })
    if (!ok) return
    setBusyId(item.id)
    try {
      await deleteMedia(item)
      toast.success('File deleted.')
      await load()
    } catch (e) {
      toast.error(e)
    } finally {
      setBusyId(null)
    }
  }

  const copyUrl = async (item) => {
    try {
      await navigator.clipboard.writeText(item.url)
      toast.success('Link copied.')
    } catch {
      toast.error("Couldn't copy the link.")
    }
  }

  const visible = (items ?? []).filter((m) => filter === 'all' || m.file_type === filter)

  return (
    <>
      <PageHeader
        title="Media"
        description="Every image and video you've uploaded. Use them in projects, testimonials and your profile."
        actions={
          <Btn icon="upload" onClick={() => inputRef.current.click()}>
            Upload files
          </Btn>
        }
      />

      <input ref={inputRef} type="file" multiple accept={ACCEPT.any} className="sr-only" tabIndex={-1} onChange={(e) => { uploadAll(e.target.files); e.target.value = '' }} />
      <input
        ref={replaceRef}
        type="file"
        accept={replacing ? ACCEPT[replacing.file_type] : ACCEPT.any}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          onReplaceFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {/* Drop zone */}
      <button
        type="button"
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          uploadAll(e.dataTransfer.files)
        }}
        className={`mb-6 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragging ? 'border-blue bg-blue/10' : 'border-line-strong bg-white/[0.015] hover:border-line-blue hover:bg-blue/5'
        }`}
      >
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue/15 text-blue-bright">
          <Icon name="upload" size={22} />
        </span>
        <span className="mt-4 text-[15px] font-semibold">{dragging ? 'Drop to upload' : 'Drag & drop files here, or click to browse'}</span>
        <span className="mt-1 text-[13px] text-ink-3">{FORMAT_HINT.any}</span>
      </button>

      {/* Upload queue */}
      {queue.length > 0 && (
        <section className="card mb-8 overflow-hidden" aria-label="Uploads">
          <header className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="text-[14px] font-semibold">Uploads</h2>
            {queue.every((q) => q.status !== 'uploading') && (
              <Btn
                size="sm"
                variant="ghost"
                onClick={() => {
                  queue.forEach((q) => URL.revokeObjectURL(q.preview))
                  setQueue([])
                }}
              >
                Clear
              </Btn>
            )}
          </header>
          <ul className="divide-y divide-line">
            {queue.map((q) => (
              <li key={q.key} className="flex items-center gap-4 px-5 py-3">
                <span className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-line bg-black/40">
                  {q.kind === 'image' ? <img src={q.preview} alt="" className="h-full w-full object-cover" /> : <video src={q.preview} muted className="h-full w-full object-cover" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3 text-[13.5px]">
                    <span className="truncate font-medium">
                      {q.replacing && <span className="text-ink-3">Replacing {q.replacing} → </span>}
                      {q.file.name}
                    </span>
                    <span className="shrink-0 text-ink-3">{formatBytes(q.file.size)}</span>
                  </div>
                  {q.status === 'uploading' && (
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={Math.round(q.progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`Uploading ${q.file.name}`}>
                        <div className="h-full rounded-full bg-blue transition-[width] duration-200" style={{ width: `${q.progress * 100}%` }} />
                      </div>
                      <span className="w-10 text-right text-[12px] tabular-nums text-ink-2">{Math.round(q.progress * 100)}%</span>
                    </div>
                  )}
                  {q.status === 'done' && <p className="mt-1 text-[13px] font-semibold text-emerald-300">✓ Upload Complete</p>}
                  {q.status === 'error' && <p className="mt-1 text-[13px] text-red-300">Failed: {q.error}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!items ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState icon="image" title="Your library is empty" description="Upload thumbnails, videos and photos to use across your website." />
      ) : (
        <>
          <div role="group" aria-label="Filter media" className="mb-4 inline-flex gap-1 rounded-full border border-line bg-white/[0.02] p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={filter === t.id}
                onClick={() => setFilter(t.id)}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${filter === t.id ? 'bg-blue text-white' : 'text-ink-2 hover:text-ink'}`}
              >
                {t.label} <span className="opacity-60">{items.filter((m) => t.id === 'all' || m.file_type === t.id).length}</span>
              </button>
            ))}
          </div>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((m) => (
              <li key={m.id} className={`card overflow-hidden transition-opacity ${busyId === m.id ? 'opacity-50' : ''}`}>
                <div className="relative aspect-video bg-black/40">
                  {m.file_type === 'image' ? (
                    <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <video src={m.url} controls preload="metadata" playsInline className="h-full w-full object-contain" />
                  )}
                  <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-bg/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-2 backdrop-blur">
                    <Icon name={m.file_type} size={12} />
                    {m.file_type}
                  </span>
                </div>
                <div className="flex items-center gap-2 p-3 pl-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium" title={m.name}>
                      {m.name}
                    </p>
                    <p className="text-[12px] text-ink-3">
                      {formatBytes(m.size)} · {formatDate(m.created_at)}
                    </p>
                  </div>
                  <IconBtn icon="link" label="Copy link" onClick={() => copyUrl(m)} />
                  <IconBtn
                    icon="replace"
                    label="Replace file"
                    disabled={busyId === m.id}
                    onClick={() => {
                      setReplacing(m)
                      // Let the accept attribute update before opening the picker.
                      setTimeout(() => replaceRef.current.click(), 0)
                    }}
                  />
                  <IconBtn icon="trash" label="Delete" variant="danger" disabled={busyId === m.id} onClick={() => remove(m)} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
