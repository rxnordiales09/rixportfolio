import { SUPABASE_URL, SUPABASE_KEY, socialNetworks } from './config'
import * as fallback from '../data/site'
import { projects as fallbackProjects } from '../data/projects'

// Read-only access for the public site. Uses the REST API directly so the
// public bundle doesn't ship the full Supabase client. RLS on the server
// only returns published rows to anonymous visitors.
async function rest(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  })
  if (!res.ok) throw new Error(`Failed to load ${path.split('?')[0]} (${res.status})`)
  return res.json()
}

export async function loadPublicContent() {
  const [profiles, settings, projects, services, testimonials] = await Promise.all([
    rest('profiles?select=*&id=eq.1'),
    rest('settings?select=*&id=eq.1'),
    rest('projects?select=*&published=eq.true&order=sort_order.asc,created_at.desc'),
    rest('services?select=*&published=eq.true&order=sort_order.asc,created_at.asc'),
    rest('testimonials?select=*&published=eq.true&order=sort_order.asc,created_at.asc'),
  ])
  const p = profiles[0] ?? {}
  const s = settings[0] ?? {}
  // Empty links are hidden. Only web links are rendered (no javascript: etc.).
  const socials = socialNetworks
    .filter((n) => /^https?:\/\//i.test(s.socials?.[n.id] ?? ''))
    .map((n) => ({ name: n.name, href: s.socials[n.id], icon: n.id, message: n.message }))

  return {
    profile: {
      name: p.name || '',
      shortName: p.short_name || p.name?.split(' ')[0] || '',
      role: p.title || '',
      bio: p.bio || '',
      photo: p.photo_url || '',
      location: p.location || '',
      email: s.email || '',
      phone: s.phone || '',
      available: s.available ?? false,
      availabilityText: s.availability_text || '',
      ctaText: s.cta_text || '',
    },
    site: {
      title: s.site_title || '',
      metaDescription: s.meta_description || '',
      footerText: s.footer_text || '',
    },
    socials,
    stats: validStats(s.stats) ?? fallback.stats,
    projects: projects.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      description: r.description,
      thumbnail: r.thumbnail_url,
      // External link (Drive, Dropbox, Frame.io…). Anything that isn't a
      // web URL is dropped, so the card simply shows no link.
      projectUrl: /^https?:\/\/\S+$/i.test(r.project_url ?? '') ? r.project_url : '',
      client: r.client,
      role: r.role,
      year: r.year,
      tools: r.tools ?? [],
      featured: r.featured,
    })),
    services: services.map((r) => ({ id: r.id, title: r.title, description: r.description, icon: r.icon, tags: r.tags ?? [] })),
    testimonials: testimonials.map((r) => ({
      id: r.id,
      quote: r.quote,
      name: r.name,
      role: [r.role, r.company].filter(Boolean).join(', '),
      avatar: r.avatar_url,
    })),
  }
}

// settings.stats → [{ value, label }], or null if missing/malformed
// (e.g. before migrations/001-portfolio-stats.sql has been run).
function validStats(stats) {
  if (!Array.isArray(stats)) return null
  const clean = stats
    .filter((x) => x && typeof x.value === 'string' && typeof x.label === 'string' && x.value.trim())
    .map((x) => ({ value: x.value.trim(), label: x.label.trim() }))
  return clean.length ? clean : null
}

// Used when Supabase isn't configured yet (e.g. local preview without .env).
export const fallbackContent = {
  profile: {
    ...fallback.profile,
    phone: '',
    bio: `I'm ${fallback.profile.shortName}, a freelance video editor and graphic designer focused on creating clean, engaging, and high-quality visual content. I combine editing, design, motion, and storytelling to help content look better and communicate more effectively.`,
    ctaText: "Let's turn your idea into content that looks professional, feels premium, and gets attention.",
  },
  site: { title: '', metaDescription: '', footerText: `© 2026 ${fallback.profile.name}. All rights reserved.` },
  socials: fallback.socials,
  stats: fallback.stats,
  projects: fallbackProjects,
  services: fallback.services.map((s) => ({ ...s, id: s.title })),
  testimonials: fallback.testimonials.map((t, i) => ({ ...t, id: String(i) })),
}
