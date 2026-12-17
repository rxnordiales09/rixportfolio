import { useEffect, useRef, useState } from 'react'
import Icon from '../../components/ui/Icon'
import { ACCEPT, FORMAT_HINT, uploadMedia, validateFile } from '../lib/media'
import { Btn, formatBytes, useToast } from '../ui'
import MediaPicker from './MediaPicker'

// Upload / replace / remove / preview a single image or video.
// value: { url, path }  — path is null for files that aren't in the media
// library (e.g. the seeded placeholder art).
export default function MediaField({ kind, label, hint, value, onChange, aspect = 'aspect-video' }) {
  const toast = useToast()
  const inputRef = useRef(null)
  const [upload, setUpload] = useState(null) // { file, preview, progress, error }
  const [justUploaded, setJustUploaded] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)

  useEffect(() => () => upload?.preview && URL.revokeObjectURL(upload.preview), [upload?.preview])

  const start = async (file) => {
    const problem = validateFile(file, kind)
    if (problem) return toast.error(problem)
    const preview = URL.createObjectURL(file)
    setJustUploaded(false)
    setUpload({ file, preview, progress: 0, error: null })
    try {
      const row = await uploadMedia(file, {
        kind,
        onProgress: (p) => setUpload((u) => u && { ...u, progress: p }),
      })
      onChange({ url: row.url, path: row.storage_path })
      setUpload(null)
      setJustUploaded(true)
      toast.success(`✓ Upload Complete — ${file.name}`)
    } catch (err) {
      setUpload((u) => u && { ...u, error: err.message })
    }
  }

  const onFiles = (files) => files?.[0] && start(files[0])

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPT[kind]}
      className="sr-only"
      tabIndex={-1}
      onChange={(e) => {
        onFiles(e.target.files)
        e.target.value = ''
      }}
    />
  )

  return (
    <div>
      {label && <p className="mb-2 text-[13px] font-semibold text-ink-2">{label}</p>}
      {fileInput}

      {upload ? (
        /* ---------- Uploading ---------- */
        <div className="overflow-hidden rounded-2xl border border-line-strong bg-bg-2">
          <div className={`relative ${aspect} bg-black/40`}>
            {kind === 'image' ? (
              <img src={upload.preview} alt="" className="h-full w-full object-contain opacity-60" />
            ) : (
              <video src={upload.preview} muted playsInline className="h-full w-full object-contain opacity-60" />
            )}
          </div>
          <div className="space-y-2.5 p-4">
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <span className="truncate font-medium">{upload.file.name}</span>
              <span className="shrink-0 text-ink-3">{formatBytes(upload.file.size)}</span>
            </div>
            {upload.error ? (
              <>
                <p className="text-[13px] text-red-300">{upload.error}</p>
                <div className="flex gap-2">
                  <Btn size="sm" icon="replace" onClick={() => start(upload.file)}>
                    Try again
                  </Btn>
                  <Btn size="sm" variant="ghost" onClick={() => setUpload(null)}>
                    Cancel
                  </Btn>
                </div>
              </>
            ) : (
              <>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={Math.round(upload.progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
                  <div className="h-full rounded-full bg-blue transition-[width] duration-200" style={{ width: `${upload.progress * 100}%` }} />
                </div>
                <p className="text-[13px] text-ink-2">
                  {upload.progress < 1 ? `Uploading… ${Math.round(upload.progress * 100)}%` : 'Finishing…'}
                </p>
              </>
            )}
          </div>
        </div>
      ) : value.url ? (
        /* ---------- Has media ---------- */
        <div className="overflow-hidden rounded-2xl border border-line-strong bg-bg-2">
          <div className={`relative ${aspect} bg-black/40`}>
            {kind === 'image' ? (
              <img src={value.url} alt="" className="h-full w-full object-contain" />
            ) : (
              <video src={value.url} controls preload="metadata" playsInline className="h-full w-full object-contain" />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 p-3">
            <span className="flex min-w-0 items-center gap-2 pl-1 text-[13px] text-ink-2">
              {justUploaded ? (
                <span className="font-semibold text-emerald-300">✓ Upload Complete</span>
              ) : (
                <span className="truncate">{decodeURIComponent(value.url.split('/').pop())}</span>
              )}
            </span>
            <div className="flex gap-1.5">
              <Btn size="sm" variant="secondary" icon="replace" onClick={() => inputRef.current.click()}>
                Replace
              </Btn>
              <Btn size="sm" variant="secondary" icon={kind} onClick={() => setPickerOpen(true)}>
                Library
              </Btn>
              <Btn
                size="sm"
                variant="dangerGhost"
                icon="trash"
                onClick={() => {
                  setJustUploaded(false)
                  onChange({ url: '', path: null })
                }}
              >
                Remove
              </Btn>
            </div>
          </div>
        </div>
      ) : (
        /* ---------- Empty: drop zone ---------- */
        <div>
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
              onFiles(e.dataTransfer.files)
            }}
            className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragging ? 'border-blue bg-blue/10' : 'border-line-strong bg-white/[0.015] hover:border-line-blue hover:bg-blue/5'
            }`}
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue/15 text-blue-bright">
              <Icon name="upload" size={22} />
            </span>
            <span className="mt-4 text-[15px] font-semibold">
              {dragging ? 'Drop to upload' : `Click to upload ${kind === 'image' ? 'an image' : 'a video'}`}
            </span>
            <span className="mt-1 text-[13px] text-ink-3">or drag & drop · {FORMAT_HINT[kind]}</span>
          </button>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Btn size="sm" variant="secondary" icon={kind} onClick={() => setPickerOpen(true)}>
              Choose from library
            </Btn>
          </div>
        </div>
      )}

      {hint && <p className="mt-2 text-[13px] text-ink-3">{hint}</p>}

      <MediaPicker
        open={pickerOpen}
        kind={kind}
        onClose={() => setPickerOpen(false)}
        onPick={(item) => {
          setPickerOpen(false)
          setJustUploaded(false)
          onChange({ url: item.url, path: item.storage_path })
        }}
      />
    </div>
  )
}
