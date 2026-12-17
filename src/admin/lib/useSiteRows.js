import { useCallback, useEffect, useState } from 'react'
import { socialNetworks } from '../../lib/config'
import { run, supabase } from './supabase'

const emptySocials = Object.fromEntries(socialNetworks.map((n) => [n.id, '']))

const PROFILE_FIELDS = ['name', 'short_name', 'title', 'bio', 'photo_url', 'photo_path', 'location']
const SETTINGS_FIELDS = ['site_title', 'meta_description', 'email', 'phone', 'available', 'availability_text', 'cta_text', 'footer_text', 'socials']

const pick = (row, fields, fallback) => Object.fromEntries(fields.map((k) => [k, row?.[k] ?? fallback[k]]))
const profileDefaults = { name: '', short_name: '', title: '', bio: '', photo_url: '', photo_path: null, location: '' }
const settingsDefaults = {
  site_title: '', meta_description: '', email: '', phone: '', available: true,
  availability_text: '', cta_text: '', footer_text: '', socials: emptySocials,
}

// The single `profiles` row and single `settings` row, edited together.
// About Me and Settings both use this, so shared fields (email, socials,
// availability, CTA) always read and write the same columns.
export function useSiteRows(toast) {
  const [data, setData] = useState(null) // { profile, settings }
  const [saved, setSaved] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      run(supabase.from('profiles').select('*').eq('id', 1).maybeSingle()),
      run(supabase.from('settings').select('*').eq('id', 1).maybeSingle()),
    ])
      .then(([p, s]) => {
        const d = {
          profile: pick(p, PROFILE_FIELDS, profileDefaults),
          settings: { ...pick(s, SETTINGS_FIELDS, settingsDefaults), socials: { ...emptySocials, ...(s?.socials ?? {}) } },
        }
        setData(d)
        setSaved(d)
      })
      .catch((e) => toast.error(e))
  }, [toast])

  const setProfile = (patch) => setData((d) => ({ ...d, profile: { ...d.profile, ...patch } }))
  const setSettings = (patch) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }))
  const setSocial = (id, url) => setData((d) => ({ ...d, settings: { ...d.settings, socials: { ...d.settings.socials, [id]: url } } }))

  const save = useCallback(async () => {
    setSaving(true)
    try {
      const socials = Object.fromEntries(
        Object.entries(data.settings.socials).map(([k, v]) => {
          const url = v.trim()
          return [k, url && !/^https?:\/\//i.test(url) ? `https://${url}` : url]
        }),
      )
      const next = { profile: data.profile, settings: { ...data.settings, socials } }
      await Promise.all([
        run(supabase.from('profiles').upsert({ id: 1, ...next.profile }).select(), { expectRows: true }),
        run(supabase.from('settings').upsert({ id: 1, ...next.settings }).select(), { expectRows: true }),
      ])
      setData(next)
      setSaved(next)
      toast.success('Changes saved — your website is updated.')
    } catch (e) {
      toast.error(e)
    } finally {
      setSaving(false)
    }
  }, [data, toast])

  const dirty = data && saved && JSON.stringify(data) !== JSON.stringify(saved)

  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  return { data, setProfile, setSettings, setSocial, save, saving, dirty }
}
