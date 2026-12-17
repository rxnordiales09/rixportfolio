import { useEffect, useState } from 'react'
import { run, supabase } from '../lib/supabase'
import { Modal, Spinner, formatBytes } from '../ui'

// Pick an existing file from the media library.
export default function MediaPicker({ open, kind, onClose, onPick }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setItems(null)
    setError('')
    run(supabase.from('media').select('*').eq('file_type', kind).order('created_at', { ascending: false }))
      .then(setItems)
      .catch((e) => setError(e.message))
  }, [open, kind])

  return (
    <Modal open={open} onClose={onClose} title={`Choose ${kind === 'image' ? 'an image' : 'a video'} from your library`} width={820}>
      {error ? (
        <p className="text-red-300">{error}</p>
      ) : !items ? (
        <div className="grid place-items-center py-16 text-blue-bright">
          <Spinner size={26} />
        </div>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-ink-2">No {kind}s in your library yet. Close this and upload one.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => onPick(m)}
                className="group w-full overflow-hidden rounded-xl border border-line text-left transition-colors hover:border-blue"
              >
                <div className="aspect-video bg-black/40">
                  {m.file_type === 'image' ? (
                    <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <video src={`${m.url}#t=0.5`} preload="metadata" muted playsInline className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="px-3 py-2">
                  <p className="truncate text-[13px] font-medium group-hover:text-blue-bright">{m.name}</p>
                  <p className="text-[12px] text-ink-3">{formatBytes(m.size)}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
