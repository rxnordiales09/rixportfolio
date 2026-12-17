import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import Icon from '../components/ui/Icon'

/* ------------------------------------------------------------------
   Buttons
------------------------------------------------------------------- */
const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap ' +
  'transition-[background-color,border-color,color,box-shadow,opacity] duration-200 disabled:opacity-50 disabled:pointer-events-none'
const btnSizes = { md: 'h-10 px-5 text-[14px]', sm: 'h-8 px-3.5 text-[13px]' }
const btnVariants = {
  primary:
    'bg-blue text-white shadow-[0_8px_24px_-10px_rgba(47,107,255,0.7),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-blue-bright',
  secondary: 'border border-line-strong bg-white/[0.03] text-ink hover:border-line-blue hover:bg-white/[0.06]',
  ghost: 'text-ink-2 hover:bg-white/[0.05] hover:text-ink',
  danger: 'bg-red-500/90 text-white hover:bg-red-500',
  dangerGhost: 'text-red-300 hover:bg-red-500/10 hover:text-red-200',
}

export function Btn({ variant = 'primary', size = 'md', icon, loading, disabled, className = '', children, ...rest }) {
  return (
    <button type="button" className={`${btnBase} ${btnSizes[size]} ${btnVariants[variant]} ${className}`} disabled={loading || disabled} {...rest}>
      {loading ? <Spinner size={14} /> : icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {children}
    </button>
  )
}

// Square icon-only button with an accessible label + tooltip.
export function IconBtn({ icon, label, variant = 'ghost', className = '', ...rest }) {
  const tone = variant === 'danger' ? 'text-ink-3 hover:bg-red-500/10 hover:text-red-300' : 'text-ink-3 hover:bg-white/[0.06] hover:text-ink'
  return (
    <button type="button" aria-label={label} title={label} className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-40 ${tone} ${className}`} {...rest}>
      <Icon name={icon} size={17} />
    </button>
  )
}

export function Spinner({ size = 18, className = '' }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80 ${className}`}
      style={{ width: size, height: size }}
    />
  )
}

export function PageLoader() {
  return (
    <div className="grid min-h-[40vh] place-items-center text-blue-bright">
      <Spinner size={28} />
    </div>
  )
}

/* ------------------------------------------------------------------
   Layout pieces
------------------------------------------------------------------- */
export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] font-bold tracking-[-0.035em] sm:text-[32px]">{title}</h1>
        {description && <p className="mt-1.5 text-[15px] text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({ title, description, children, className = '' }) {
  return (
    <section className={`card p-5 sm:p-7 ${className}`}>
      {title && (
        <header className="mb-6">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em]">{title}</h2>
          {description && <p className="mt-1 text-[14px] text-ink-3">{description}</p>}
        </header>
      )}
      {children}
    </section>
  )
}

export function EmptyState({ icon = 'layers', title, description, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-white/[0.03] text-blue-bright">
        <Icon name={icon} size={24} />
      </span>
      <h2 className="mt-5 text-[18px] font-semibold">{title}</h2>
      {description && <p className="mt-1.5 max-w-sm text-[14px] text-ink-2">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function StatusBadge({ published }) {
  return published ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[12px] font-semibold text-emerald-300">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
      Published
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-1 text-[12px] font-semibold text-ink-2">
      <span className="h-1.5 w-1.5 rounded-full bg-ink-3" aria-hidden="true" />
      Draft
    </span>
  )
}

export function Notice({ tone = 'info', children }) {
  const tones = {
    info: 'border-line-blue bg-blue/10 text-ink',
    warn: 'border-amber-400/30 bg-amber-400/10 text-amber-100',
    error: 'border-red-400/30 bg-red-500/10 text-red-200',
  }
  return (
    <div className={`flex gap-3 rounded-xl border px-4 py-3 text-[14px] leading-relaxed ${tones[tone]}`}>
      <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  )
}

/* ------------------------------------------------------------------
   Form fields
------------------------------------------------------------------- */
const inputCls =
  'w-full rounded-xl border border-line-strong bg-bg-2 px-4 text-[15px] text-ink placeholder:text-ink-3 ' +
  'transition-[border-color,box-shadow] focus:border-blue focus:shadow-[0_0_0_3px_rgba(47,107,255,0.25)] focus-visible:outline-none'

export function Field({ label, hint, error, children, className = '' }) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-2 block text-[13px] font-semibold text-ink-2">
          {label}
        </label>
      )}
      {typeof children === 'function' ? children(id) : children}
      {error ? (
        <p className="mt-1.5 text-[13px] text-red-300">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-[13px] text-ink-3">{hint}</p>
      )}
    </div>
  )
}

export function TextInput({ label, hint, error, className, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(id) => <input id={id} className={`${inputCls} h-11`} {...rest} />}
    </Field>
  )
}

export function TextArea({ label, hint, error, className, rows = 4, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(id) => <textarea id={id} rows={rows} className={`${inputCls} resize-y py-3 leading-relaxed`} {...rest} />}
    </Field>
  )
}

export function Select({ label, hint, className, options, ...rest }) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => (
        <div className="relative">
          <select id={id} className={`${inputCls} h-11 appearance-none pr-10`} {...rest}>
            {options.map((o) => (
              <option key={o.value} value={o.value} className="bg-card">
                {o.label}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-3" />
        </div>
      )}
    </Field>
  )
}

export function Switch({ checked, onChange, label, description, disabled }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="block cursor-pointer text-[15px] font-medium">
          {label}
        </label>
        {description && <p className="mt-0.5 text-[13px] text-ink-3">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-200 disabled:opacity-50 ${
          checked ? 'border-blue bg-blue' : 'border-line-strong bg-white/[0.06]'
        }`}
      >
        <span
          className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition-[left] duration-200 ease-out-soft ${
            checked ? 'left-[24px]' : 'left-[3px]'
          }`}
        />
      </button>
    </div>
  )
}

// Chips with quick-add presets and a free-text input (Enter or comma adds).
export function TagInput({ label, hint, value, onChange, presets = [], placeholder = 'Type and press Enter' }) {
  const [draft, setDraft] = useState('')
  const add = (tag) => {
    const t = tag.trim()
    if (t && !value.some((v) => v.toLowerCase() === t.toLowerCase())) onChange([...value, t])
    setDraft('')
  }
  const remaining = presets.filter((p) => !value.includes(p))
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <>
          <div className={`${inputCls} flex min-h-11 flex-wrap items-center gap-2 py-2`}>
            {value.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 rounded-full border border-line-blue bg-blue/15 py-1 pl-3 pr-1.5 text-[13px] font-medium">
                {t}
                <button
                  type="button"
                  onClick={() => onChange(value.filter((v) => v !== t))}
                  className="grid h-5 w-5 place-items-center rounded-full text-ink-2 hover:bg-white/10 hover:text-ink"
                  aria-label={`Remove ${t}`}
                >
                  <Icon name="close" size={12} />
                </button>
              </span>
            ))}
            <input
              id={id}
              value={draft}
              onChange={(e) => setDraft(e.target.value.replace(',', ''))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault()
                  add(draft)
                } else if (e.key === 'Backspace' && !draft && value.length) {
                  onChange(value.slice(0, -1))
                }
              }}
              onBlur={() => draft && add(draft)}
              placeholder={value.length ? '' : placeholder}
              className="h-7 min-w-[140px] flex-1 bg-transparent text-[15px] placeholder:text-ink-3 focus-visible:outline-none"
            />
          </div>
          {remaining.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {remaining.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => add(p)}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-line-strong px-2.5 py-1 text-[12px] font-medium text-ink-2 transition-colors hover:border-line-blue hover:text-ink"
                >
                  <Icon name="plus" size={12} />
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </Field>
  )
}

/* ------------------------------------------------------------------
   Modal (native <dialog>: focus trap + Escape for free)
------------------------------------------------------------------- */
export function Modal({ open, onClose, title, children, footer, width = 560 }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="admin-modal"
      style={{ maxWidth: width }}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
    >
      {open && (
        <div className="card flex max-h-[calc(100dvh-24px)] flex-col rounded-[20px]">
          <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">{title}</h2>
            <IconBtn icon="close" label="Close" onClick={onClose} />
          </div>
          <div className="overflow-y-auto overscroll-contain px-6 py-6">{children}</div>
          {footer && <div className="flex justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}

/* ------------------------------------------------------------------
   Confirmation dialog:  const confirm = useConfirm()
                         if (await confirm({ title, message })) …
------------------------------------------------------------------- */
const ConfirmContext = createContext(null)

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null)
  const confirm = useCallback((opts) => new Promise((resolve) => setState({ ...opts, resolve })), [])
  const close = (answer) => {
    state?.resolve(answer)
    setState(null)
  }
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={Boolean(state)}
        onClose={() => close(false)}
        title={state?.title ?? ''}
        width={440}
        footer={
          <>
            <Btn variant="secondary" onClick={() => close(false)}>
              Cancel
            </Btn>
            <Btn variant={state?.danger ? 'danger' : 'primary'} onClick={() => close(true)} autoFocus>
              {state?.confirmLabel ?? 'Confirm'}
            </Btn>
          </>
        }
      >
        <p className="text-[15px] leading-relaxed text-ink-2">{state?.message}</p>
      </Modal>
    </ConfirmContext.Provider>
  )
}

export const useConfirm = () => useContext(ConfirmContext)

/* ------------------------------------------------------------------
   Toasts:  const toast = useToast();  toast.success('Saved')
------------------------------------------------------------------- */
const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const push = useCallback((tone, message) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, tone, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === 'error' ? 6000 : 3500)
  }, [])
  const [api] = useState(() => ({
    success: (m) => push('success', m),
    error: (m) => push('error', m instanceof Error ? m.message : m),
  }))

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:left-auto sm:right-6 sm:bottom-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === 'error' ? 'alert' : 'status'}
            className="animate-rise pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line-strong bg-card-2/95 px-4 py-3 text-[14px] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] backdrop-blur-md [animation-duration:.35s]"
          >
            <span
              className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                t.tone === 'error' ? 'bg-red-500/20 text-red-300' : 'bg-emerald-400/15 text-emerald-300'
              }`}
            >
              <Icon name={t.tone === 'error' ? 'alert' : 'check'} size={12} strokeWidth={2.2} />
            </span>
            <span className="leading-snug">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)

/* ------------------------------------------------------------------
   Misc helpers
------------------------------------------------------------------- */
export function formatBytes(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

export function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : ''
}
