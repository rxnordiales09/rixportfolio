/* ==================================================================
   SITE CONTENT
   profile, socials, stats, services and testimonials are managed in the
   admin dashboard (/admin); the copies here are only an offline fallback.
   navLinks, processSteps, tools and reasons are still edited here.
   ================================================================== */

export const profile = {
  name: 'Rixon Ordiales',
  shortName: 'Rixon',
  role: 'Video Editor & Graphic Designer',
  // TODO: replace with your real email address
  email: 'your@email.com',
  location: 'Remote · Working worldwide',
  available: true,
  availabilityText: 'Available for freelance projects',
  // Put your photo in /public/images/ and set e.g. '/images/rixon.jpg'.
  // Leave empty to show the monogram placeholder.
  photo: '',
}

// Replace '#' with your profile URLs.
export const socials = [
  { name: 'Instagram', href: '#', icon: 'instagram' },
  { name: 'Facebook', href: '#', icon: 'facebook' },
  { name: 'LinkedIn', href: '#', icon: 'linkedin' },
  { name: 'Behance', href: '#', icon: 'behance' },
  { name: 'TikTok', href: '#', icon: 'tiktok' },
]

export const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

export const stats = [
  { value: '1+', label: 'Years editing' },
  { value: '50+', label: 'Projects delivered' },
  { value: '4+', label: 'Creative tools mastered' },
  { value: '100%', label: 'Commitment to every cut' },
]

export const services = [
  {
    icon: 'film',
    title: 'Video Editing',
    description:
      'Short-form content, social media videos, advertisements, VSLs, YouTube content, and promotional videos.',
    tags: ['Short-form', 'VSL', 'YouTube', 'Ads'],
  },
  {
    icon: 'pen',
    title: 'Graphic Design',
    description:
      'Social media graphics, advertisements, thumbnails, branding materials, and marketing visuals.',
    tags: ['Social', 'Thumbnails', 'Branding'],
  },
  {
    icon: 'motion',
    title: 'Motion Graphics',
    description:
      'Clean motion graphics, animated typography, transitions, UI animations, and visual effects.',
    tags: ['Kinetic type', 'Transitions', 'UI'],
  },
  {
    icon: 'spark',
    title: 'Creative Content',
    description:
      'Visual content designed around attention, storytelling, branding, and audience engagement.',
    tags: ['Storytelling', 'Hooks', 'Strategy'],
  },
]

export const processSteps = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understand the project, audience, goals, and style.',
  },
  {
    number: '02',
    title: 'Plan',
    description: 'Build the creative direction, pacing, structure, and visual approach.',
  },
  {
    number: '03',
    title: 'Create',
    description: 'Edit, design, animate, refine, and polish.',
  },
  {
    number: '04',
    title: 'Deliver',
    description: 'Final quality check and delivery in the required format.',
  },
]

// `mark` is the short monogram shown on each tile.
export const tools = [
  { name: 'Premiere Pro', maker: 'Adobe', mark: 'Pr', use: 'Editing' },
  { name: 'After Effects', maker: 'Adobe', mark: 'Ae', use: 'Motion' },
  { name: 'Photoshop', maker: 'Adobe', mark: 'Ps', use: 'Design' },
  { name: 'Illustrator', maker: 'Adobe', mark: 'Ai', use: 'Vector' },
  { name: 'CapCut', maker: 'ByteDance', mark: 'Cc', use: 'Short-form' },
  { name: 'Filmora', maker: 'Wondershare', mark: 'Fm', use: 'Editing' },
  { name: 'Figma', maker: 'Figma', mark: 'Fg', use: 'Layout' },
]

export const reasons = [
  {
    icon: 'target',
    title: 'Attention to Detail',
    description: 'Every cut, animation, transition, and graphic has a purpose.',
  },
  {
    icon: 'chat',
    title: 'Fast Communication',
    description: 'Clear communication and quick updates throughout the project.',
  },
  {
    icon: 'diamond',
    title: 'Premium Quality',
    description: 'Clean visuals and polished execution without unnecessary effects.',
  },
  {
    icon: 'user',
    title: 'Client-Focused',
    description:
      'The goal is not just to make something look good — it should serve the purpose of the content.',
  },
]

// PLACEHOLDER testimonials — replace with real client feedback.
// Set `avatar` to an image path (e.g. '/images/client-1.jpg') or leave empty for initials.
export const testimonials = [
  {
    placeholder: true,
    quote:
      'Rixon took our raw footage and turned it into an ad that actually holds attention. Pacing, captions, sound — everything felt intentional.',
    name: 'Client Name',
    role: 'Marketing Lead, Company',
    avatar: '',
  },
  {
    placeholder: true,
    quote:
      'Fast turnaround, clear updates, and the thumbnails lifted our click-through noticeably. Easy to work with from brief to delivery.',
    name: 'Client Name',
    role: 'YouTube Creator',
    avatar: '',
  },
  {
    placeholder: true,
    quote:
      'Our social visuals finally look like one brand. Clean, consistent, and delivered in every format we needed.',
    name: 'Client Name',
    role: 'Founder, Brand',
    avatar: '',
  },
]
