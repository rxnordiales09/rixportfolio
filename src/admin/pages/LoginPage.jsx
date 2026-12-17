import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import Icon from '../../components/ui/Icon'
import { useAuth } from '../auth'
import { Btn, PageLoader, TextInput } from '../ui'

// Sign-in only. There is intentionally no sign-up: the single admin account
// is created in the Supabase dashboard (see supabase/make-admin.sql).
export default function LoginPage() {
  const { status, signIn } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const target = location.state?.from && location.state.from !== '/admin/login' ? location.state.from : '/admin/dashboard'

  if (status === 'loading' && !busy) return <PageLoader />
  if (status === 'admin' || status === 'denied') return <Navigate to={target} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      // On success the auth status changes and the <Navigate> above redirects.
      await signIn(email.trim(), password)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-12">
      <div className="grid-texture pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(47,107,255,0.25),transparent)]"
        aria-hidden="true"
      />

      <div className="card animate-fade relative w-full max-w-[420px] rounded-[24px] p-7 sm:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line-strong bg-blue/15 text-blue-bright">
          <Icon name="lock" size={22} />
        </span>
        <h1 className="mt-6 text-[28px] font-bold tracking-[-0.035em]">Admin sign in</h1>
        <p className="mt-1.5 text-[15px] text-ink-2">Manage your portfolio content.</p>

        <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
          <TextInput label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextInput
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-[14px] text-red-200">
              {error}
            </p>
          )}
          <Btn type="submit" loading={busy} disabled={!email || !password} className="h-12! w-full text-[15px]!">
            Sign In
          </Btn>
        </form>
      </div>
    </div>
  )
}
