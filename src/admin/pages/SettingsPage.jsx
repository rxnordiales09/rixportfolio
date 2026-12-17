import { AvailabilityPanel, SaveBar, SocialLinksPanel } from '../components/SiteForm'
import StatsPanel from '../components/StatsPanel'
import { useSiteRows } from '../lib/useSiteRows'
import { PageHeader, PageLoader, Panel, TextArea, TextInput, useToast } from '../ui'

export default function SettingsPage() {
  const toast = useToast()
  const { data, setSettings, setSocial, save, saving, dirty } = useSiteRows(toast)
  if (!data) return <PageLoader />
  const { settings } = data

  return (
    <div className="pb-24">
      <PageHeader title="Settings" description="Site-wide details: search engine text, contact info and footer." />

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          <Panel title="Search & browser" description="What Google and the browser tab show.">
            <div className="space-y-5">
              <TextInput label="Website title" value={settings.site_title} onChange={(e) => setSettings({ site_title: e.target.value })} />
              <TextArea
                label="Meta description"
                rows={3}
                value={settings.meta_description}
                onChange={(e) => setSettings({ meta_description: e.target.value })}
                hint={`${settings.meta_description.length} / 160 characters recommended`}
              />
            </div>
          </Panel>

          <Panel title="Contact">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Email" type="email" value={settings.email} onChange={(e) => setSettings({ email: e.target.value })} />
              <TextInput
                label="Phone"
                type="tel"
                value={settings.phone}
                onChange={(e) => setSettings({ phone: e.target.value })}
                hint="Optional. Leave empty to hide."
              />
            </div>
          </Panel>

          <Panel title="Footer">
            <TextInput label="Footer text" value={settings.footer_text} onChange={(e) => setSettings({ footer_text: e.target.value })} />
          </Panel>
        </div>

        <div className="space-y-5">
          <AvailabilityPanel settings={settings} onChange={setSettings} />
          <SocialLinksPanel socials={settings.socials} onChange={setSocial} />
        </div>
      </div>

      <div className="mt-5">
        <StatsPanel />
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} />
    </div>
  )
}
