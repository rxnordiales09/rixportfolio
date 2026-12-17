import Icon from '../../components/ui/Icon'
import { socialNetworks } from '../../lib/config'
import { Btn, Panel, Switch, TextArea, TextInput } from '../ui'

// Pieces shared by the About Me and Settings pages.

export function SocialLinksPanel({ socials, onChange }) {
  return (
    <Panel title="Social links" description="Leave a field empty to hide that icon on the website.">
      <div className="grid gap-4 sm:grid-cols-2">
        {socialNetworks.map((n) => (
          <div key={n.id} className="group flex items-end gap-3">
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-colors duration-200 group-focus-within:border-blue group-focus-within:text-blue-bright ${
                socials[n.id] ? 'border-line-blue bg-blue/10 text-blue-bright' : 'border-line-strong text-ink-2 group-hover:border-line-blue group-hover:text-ink'
              }`}
            >
              <Icon name={n.id} size={18} />
            </span>
            <TextInput
              className="min-w-0 flex-1"
              label={n.name}
              value={socials[n.id]}
              onChange={(e) => onChange(n.id, e.target.value)}
              placeholder={n.placeholder}
              inputMode="url"
            />
          </div>
        ))}
      </div>
    </Panel>
  )
}

export function AvailabilityPanel({ settings, onChange }) {
  return (
    <Panel title="Availability & call to action">
      <div className="space-y-5">
        <Switch
          label="Available for work"
          description="Shows a green status dot on the website"
          checked={settings.available}
          onChange={(available) => onChange({ available })}
        />
        <TextInput
          label="Availability status text"
          value={settings.availability_text}
          onChange={(e) => onChange({ availability_text: e.target.value })}
          placeholder="Available for freelance projects"
          disabled={!settings.available}
        />
        <TextArea
          label="CTA text"
          hint="The line under “Have a project in mind?” in the Contact section."
          rows={2}
          value={settings.cta_text}
          onChange={(e) => onChange({ cta_text: e.target.value })}
        />
      </div>
    </Panel>
  )
}

export function SaveBar({ dirty, saving, onSave }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/85 backdrop-blur-xl lg:left-[256px]">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-12">
        <p className="text-[13px] text-ink-3">{dirty ? 'You have unsaved changes' : 'All changes saved'}</p>
        <Btn onClick={onSave} loading={saving} disabled={!dirty}>
          Save Changes
        </Btn>
      </div>
    </div>
  )
}
