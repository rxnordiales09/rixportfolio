import { useNavigate } from 'react-router'
import Icon from '../../components/ui/Icon'
import { useAuth } from '../auth'
import { Btn } from '../ui'

export default function AccessDenied() {
  const { user, checkError, signOut } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="card w-full max-w-[440px] rounded-[24px] p-8 text-center sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-500/15 text-red-300">
          <Icon name="lock" size={24} />
        </span>
        <h1 className="mt-6 text-[26px] font-bold tracking-[-0.03em]">Access denied</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
          {user?.email ? <strong className="text-ink">{user.email}</strong> : 'This account'} is signed in but doesn&apos;t have
          admin permission for this site.
        </p>
        {/* Details for setting up the admin account (see supabase/make-admin.sql). */}
        <dl className="mt-6 space-y-2 rounded-xl border border-line bg-bg-2 p-4 text-left text-[12.5px]">
          <div>
            <dt className="text-ink-3">User ID</dt>
            <dd className="break-all font-mono text-ink-2">{user?.id}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Admin check</dt>
            <dd className="break-all font-mono text-ink-2">{checkError ? `error: ${checkError}` : 'ran OK, not on the admin list'}</dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Btn
            variant="secondary"
            icon="logout"
            onClick={async () => {
              await signOut()
              navigate('/admin/login', { replace: true })
            }}
          >
            Sign out
          </Btn>
          <a href="/" className="inline-flex h-10 items-center justify-center rounded-full px-5 text-[14px] font-semibold text-ink-2 hover:text-ink">
            Go to website
          </a>
        </div>
      </div>
    </div>
  )
}
