import Icon from '../../components/ui/Icon'

// Shown when .env is missing the Supabase settings.
export default function SetupNeeded() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="card w-full max-w-[560px] rounded-[24px] p-8 sm:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-400/15 text-amber-200">
          <Icon name="settings" size={22} />
        </span>
        <h1 className="mt-6 text-[26px] font-bold tracking-[-0.03em]">Connect your database</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
          The admin dashboard needs a Supabase project. Copy <code className="text-ink">.env.example</code> to{' '}
          <code className="text-ink">.env</code>, fill in <code className="text-ink">VITE_SUPABASE_URL</code> and{' '}
          <code className="text-ink">VITE_SUPABASE_KEY</code>, then restart the dev server. Full steps are in{' '}
          <code className="text-ink">ADMIN-SETUP.md</code>.
        </p>
      </div>
    </div>
  )
}
