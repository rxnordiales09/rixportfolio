import { useEffect, useState } from 'react'
import { stats as defaultStats } from '../../data/site'
import { run, supabase } from '../lib/supabase'
import { Btn, Notice, Panel, Spinner, TextInput, useToast } from '../ui'

// Edits settings.stats (the four homepage numbers). Saves only that column,
// separately from the rest of the Settings page.
export default function StatsPanel() {
  const toast = useToast()
  const [stats, setStats] = useState(null)
  const [saved, setSaved] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    run(supabase.from('settings').select('stats').eq('id', 1).maybeSingle())
      .then((row) => {
        const list = defaultStats.map((d, i) => ({
          value: row?.stats?.[i]?.value ?? d.value,
          label: row?.stats?.[i]?.label ?? d.label,
        }))
        setStats(list)
        setSaved(list)
      })
      .catch((e) => setLoadError(e.message))
  }, [])

  const update = (i, patch) => {
    setStats((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)))
    setErrors({})
  }

  const save = async () => {
    const clean = stats.map((s) => ({ value: s.value.trim(), label: s.label.trim() }))
    const errs = {}
    clean.forEach((s, i) => {
      if (!s.value) errs[`${i}.value`] = 'Enter a value, e.g. 50+'
      if (!s.label) errs[`${i}.label`] = 'Enter a label'
    })
    if (Object.keys(errs).length) {
      setErrors(errs)
      return toast.error('Every statistic needs a value and a label.')
    }
    setSaving(true)
    try {
      await run(supabase.from('settings').update({ stats: clean }).eq('id', 1).select('id'), { expectRows: true })
      setStats(clean)
      setSaved(clean)
      toast.success('✓ Statistics updated successfully')
    } catch (e) {
      toast.error(e)
    } finally {
      setSaving(false)
    }
  }

  const dirty = stats && JSON.stringify(stats) !== JSON.stringify(saved)

  return (
    <Panel title="Portfolio Statistics" description="The four numbers under the hero on your homepage. Add + or % to the value and it's shown in blue.">
      {loadError ? (
        <Notice tone={/stats/.test(loadError) ? 'warn' : 'error'}>
          {/stats/.test(loadError) ? (
            <>
              The database needs a one-time update before statistics can be edited. In Supabase → SQL Editor, run{' '}
              <code className="text-ink">supabase/migrations/001-portfolio-stats.sql</code>, then refresh this page.
            </>
          ) : (
            loadError
          )}
        </Notice>
      ) : !stats ? (
        <div className="grid place-items-center py-10 text-blue-bright">
          <Spinner size={24} />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((s, i) => (
              <div key={i} className="rounded-2xl border border-line bg-bg-2 p-5 transition-colors focus-within:border-line-blue hover:border-line-strong">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-3">Stat {i + 1}</span>
                  {/* Live preview in the homepage style */}
                  <span className="text-[22px] font-extrabold leading-none tracking-[-0.04em]" aria-hidden="true">
                    {s.value.replace(/[+%]/g, '')}
                    <span className="text-blue-bright">{s.value.match(/[+%]/g)?.join('')}</span>
                  </span>
                </div>
                <div className="space-y-4">
                  <TextInput label="Value" value={s.value} onChange={(e) => update(i, { value: e.target.value })} placeholder="50+" error={errors[`${i}.value`]} maxLength={12} />
                  <TextInput label="Label" value={s.label} onChange={(e) => update(i, { label: e.target.value })} placeholder="Projects delivered" error={errors[`${i}.label`]} maxLength={40} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-end gap-4">
            {dirty && <span className="text-[13px] text-ink-3">Unsaved statistics</span>}
            <Btn icon="check" onClick={save} loading={saving} disabled={!dirty}>
              Save Statistics
            </Btn>
          </div>
        </>
      )}
    </Panel>
  )
}
