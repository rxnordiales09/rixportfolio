import MediaField from '../components/MediaField'
import { AvailabilityPanel, SaveBar, SocialLinksPanel } from '../components/SiteForm'
import { useSiteRows } from '../lib/useSiteRows'
import { PageHeader, PageLoader, Panel, TextArea, TextInput, useToast } from '../ui'

export default function AboutPage() {
  const toast = useToast()
  const { data, setProfile, setSettings, setSocial, save, saving, dirty } = useSiteRows(toast)
  if (!data) return <PageLoader />
  const { profile, settings } = data

  return (
    <div className="pb-24">
      <PageHeader title="About Me" description="Your profile, photo and contact details as shown on the website." />

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="space-y-5">
          <Panel title="Profile">
            <div className="grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <TextInput label="Name" value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} />
                <TextInput
                  label="Short name"
                  hint="Used in friendly copy, e.g. “Hi Rixon”."
                  value={profile.short_name}
                  onChange={(e) => setProfile({ short_name: e.target.value })}
                />
              </div>
              <TextInput
                label="Professional title"
                value={profile.title}
                onChange={(e) => setProfile({ title: e.target.value })}
                placeholder="Video Editor & Graphic Designer"
              />
              <TextArea label="Bio" rows={6} value={profile.bio} onChange={(e) => setProfile({ bio: e.target.value })} hint="Shown in the About section." />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextInput label="Email" type="email" value={settings.email} onChange={(e) => setSettings({ email: e.target.value })} />
                <TextInput label="Location" value={profile.location} onChange={(e) => setProfile({ location: e.target.value })} placeholder="Remote · Working worldwide" />
              </div>
            </div>
          </Panel>

          <SocialLinksPanel socials={settings.socials} onChange={setSocial} />
        </div>

        <div className="space-y-5">
          <Panel title="Profile photo" description="A portrait works best (4:5).">
            <MediaField
              kind="image"
              aspect="aspect-[4/5]"
              value={{ url: profile.photo_url, path: profile.photo_path }}
              onChange={({ url, path }) => setProfile({ photo_url: url, photo_path: path })}
            />
          </Panel>
          <AvailabilityPanel settings={settings} onChange={setSettings} />
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={save} />
    </div>
  )
}
