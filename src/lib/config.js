// Supabase project settings come from .env (see .env.example).
// The publishable/anon key is designed to be public: every table and the
// storage bucket are protected by Row Level Security policies on the server.
// NEVER put the service_role / secret key in this project.
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY || ''
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY)

export const MEDIA_BUCKET = 'media'
// Must not exceed the upload limit set in Supabase → Storage → Settings
// (50 MB on the Free plan).
export const MAX_UPLOAD_MB = Number(import.meta.env.VITE_MAX_UPLOAD_MB) || 50

export const categories = [
  { id: 'video', label: 'Video Editing' },
  { id: 'design', label: 'Graphic Design' },
  { id: 'motion', label: 'Motion Graphics' },
  { id: 'creative', label: 'Creative Content' },
]
export const categoryLabel = (id) => categories.find((c) => c.id === id)?.label ?? id

// Stored as keys of the settings.socials jsonb column. Add a network here
// (plus an icon of the same id in Icon.jsx) and it appears in the admin
// and on the public site. `message` networks also get a Contact CTA button.
export const socialNetworks = [
  { id: 'instagram', name: 'Instagram', placeholder: 'https://instagram.com/username' },
  { id: 'facebook', name: 'Facebook', placeholder: 'https://facebook.com/username' },
  { id: 'linkedin', name: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  { id: 'behance', name: 'Behance', placeholder: 'https://behance.net/username' },
  { id: 'tiktok', name: 'TikTok', placeholder: 'https://tiktok.com/@username' },
  { id: 'youtube', name: 'YouTube', placeholder: 'https://youtube.com/@channel' },
  { id: 'telegram', name: 'Telegram', placeholder: 'https://t.me/username', message: 'Message on Telegram' },
  { id: 'whatsapp', name: 'WhatsApp', placeholder: 'https://wa.me/639XXXXXXXXX', message: 'Message on WhatsApp' },
]

export const toolPresets = ['Premiere Pro', 'After Effects', 'Photoshop', 'Illustrator', 'CapCut', 'Filmora', 'Figma']
