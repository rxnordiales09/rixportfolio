/* ==================================================================
   OFFLINE FALLBACK ONLY
   ------------------------------------------------------------------
   Real projects are managed in the admin dashboard (/admin) and stored
   in Supabase. These are only shown when Supabase isn't configured
   (no .env) or can't be reached. The same data is seeded into the
   database by supabase/schema.sql.
   ================================================================== */

export const projects = [
  {
    id: 'vsl-edit',
    featured: true,
    title: 'High-Converting VSL Edit',
    category: 'video',
    description:
      'Video editing focused on strong pacing, clean motion graphics, visual storytelling, and retention.',
    thumbnail: '/placeholders/vsl.svg',
    video: '',
    gallery: [],
    client: 'Placeholder Client',
    role: 'Video Editor',
    year: '2026',
    tools: ['Premiere Pro', 'After Effects', 'CapCut'],
  },
  {
    id: 'brand-promo',
    title: 'Brand Launch Promo',
    category: 'video',
    description:
      'A 45-second launch film with rhythmic cuts, sound design, and a clean end-card system for paid social.',
    thumbnail: '/placeholders/promo.svg',
    video: '',
    gallery: [],
    client: 'Placeholder Brand',
    role: 'Video Editor',
    year: '2026',
    tools: ['Premiere Pro', 'After Effects'],
  },
  {
    id: 'reels-series',
    title: 'Short-Form Reels Series',
    category: 'video',
    description:
      'Vertical edits built around a three-second hook, dynamic captions, and fast visual rhythm.',
    thumbnail: '/placeholders/reels.svg',
    video: '',
    gallery: [],
    client: 'Placeholder Creator',
    role: 'Short-form Editor',
    year: '2025',
    tools: ['CapCut', 'Premiere Pro'],
  },
  {
    id: 'thumbnail-system',
    title: 'YouTube Thumbnail System',
    category: 'design',
    description:
      'A repeatable thumbnail template set with bold type hierarchy designed to lift click-through.',
    thumbnail: '/placeholders/thumbnails.svg',
    video: '',
    gallery: [],
    client: 'Placeholder Channel',
    role: 'Graphic Designer',
    year: '2026',
    tools: ['Photoshop', 'Figma'],
  },
  {
    id: 'kinetic-type',
    title: 'Kinetic Typography Reel',
    category: 'motion',
    description:
      'Animated typography timed to voice-over, with eased transitions and a restrained colour palette.',
    thumbnail: '/placeholders/kinetic.svg',
    video: '',
    gallery: [],
    client: 'Personal Project',
    role: 'Motion Designer',
    year: '2025',
    tools: ['After Effects', 'Illustrator'],
  },
  {
    id: 'campaign-kit',
    title: 'Campaign Social Kit',
    category: 'design',
    description:
      'Ad creatives and social posts across feed, story, and banner formats for a seasonal campaign.',
    thumbnail: '/placeholders/campaign.svg',
    video: '',
    gallery: [],
    client: 'Placeholder Business',
    role: 'Graphic Designer',
    year: '2025',
    tools: ['Photoshop', 'Illustrator'],
  },
  {
    id: 'ui-animation',
    title: 'Product UI Animation',
    category: 'motion',
    description:
      'Interface walkthrough animations that explain a product feature in under twenty seconds.',
    thumbnail: '/placeholders/ui-motion.svg',
    video: '',
    gallery: [],
    client: 'Placeholder SaaS',
    role: 'Motion Designer',
    year: '2026',
    tools: ['After Effects', 'Figma'],
  },
]
