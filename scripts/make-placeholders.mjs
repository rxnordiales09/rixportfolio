// Generates the placeholder project artwork in /public/placeholders.
// Run: node scripts/make-placeholders.mjs
// Safe to delete once every project uses your real thumbnails.
import { mkdirSync, writeFileSync } from 'node:fs'

const W = 1600
const H = 1000
const F = `font-family="Inter, 'Segoe UI', Helvetica, Arial, sans-serif"`
const C = {
  bg: '#0A0E18',
  s1: '#111621',
  s2: '#172033',
  line: '#FFFFFF14',
  blue: '#2F6BFF',
  blue2: '#4D82FF',
  ink: '#F5F7FF',
  ink2: '#8B96B3',
  ink3: '#626D87',
}

const base = (id, body, glow = [1100, 300]) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <radialGradient id="g-${id}" cx="${glow[0]}" cy="${glow[1]}" r="900" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${C.blue}" stop-opacity=".32"/>
    <stop offset=".55" stop-color="${C.blue}" stop-opacity=".06"/>
    <stop offset="1" stop-color="${C.blue}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="v-${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".45"/>
  </linearGradient>
  <pattern id="p-${id}" width="80" height="80" patternUnits="userSpaceOnUse">
    <path d="M80 0H0V80" fill="none" stroke="#FFFFFF" stroke-opacity=".03"/>
  </pattern>
</defs>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<rect width="${W}" height="${H}" fill="url(#p-${id})"/>
<rect width="${W}" height="${H}" fill="url(#g-${id})"/>
${body}
<rect width="${W}" height="${H}" fill="url(#v-${id})"/>
</svg>
`

const rr = (x, y, w, h, r, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const txt = (x, y, size, weight, fill, s, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${F} ${extra}>${s}</text>`

// Timeline strip reused on video pieces
const timeline = (y, progress = 0.42) => {
  const clips = [
    [120, 220], [352, 150], [514, 300], [826, 120], [958, 260], [1230, 250],
  ]
  let out = rr(100, y, 1400, 120, 18, C.s1, `stroke="${C.line}"`)
  clips.forEach(([x, w], i) => {
    out += rr(x, y + 18, w - 8, 38, 8, i === 2 ? C.blue : C.s2, i === 2 ? '' : `stroke="${C.line}"`)
  })
  for (let i = 0; i < 110; i++) {
    const h = 6 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 26
    out += rr(122 + i * 12.4, y + 88 - h / 2, 5, h, 2.5, C.ink3, 'opacity=".7"')
  }
  const px = 100 + 1400 * progress
  out += `<line x1="${px}" y1="${y - 14}" x2="${px}" y2="${y + 134}" stroke="${C.blue2}" stroke-width="3"/>`
  out += `<circle cx="${px}" cy="${y - 14}" r="9" fill="${C.blue2}"/>`
  return out
}

const art = {
  vsl: base('vsl', `
    ${rr(100, 90, 1400, 640, 24, C.s1, `stroke="${C.line}"`)}
    <circle cx="800" cy="330" r="150" fill="${C.s2}"/>
    <path d="M560 730 C600 560 690 500 800 500 C910 500 1000 560 1040 730Z" fill="${C.s2}"/>
    ${rr(430, 560, 740, 96, 14, '#000000', 'opacity=".55"')}
    ${txt(800, 626, 54, 800, C.ink, `STOP LOSING <tspan fill="${C.blue2}">VIEWERS</tspan>`, 'text-anchor="middle" letter-spacing="-1"')}
    ${txt(140, 150, 22, 600, C.ink2, 'REC ● 00:01:24:12', 'letter-spacing="3"')}
    ${txt(1460, 150, 22, 600, C.ink2, '4K · 23.976', 'text-anchor="end" letter-spacing="3"')}
    ${timeline(800, 0.38)}
  `, [800, 380]),

  promo: base('promo', `
    ${[0, 1, 2, 3].map((i) => rr(100 + i * 356, 120, 332, 520, 20, i === 1 ? C.s2 : C.s1, `stroke="${i === 1 ? C.blue : C.line}" stroke-width="${i === 1 ? 3 : 1}"`)).join('')}
    ${rr(210, 250, 110, 260, 55, C.s2)}
    <circle cx="622" cy="330" r="92" fill="${C.blue}" opacity=".9"/>
    ${rr(546, 450, 152, 20, 10, C.ink, 'opacity=".85"')}
    ${rr(576, 490, 92, 14, 7, C.ink2)}
    <path d="M880 520 L1000 260 L1120 520Z" fill="${C.s2}"/>
    ${rr(1250, 230, 240, 240, 120, 'none', `stroke="${C.ink3}" stroke-width="3"`)}
    ${txt(100, 760, 96, 800, C.ink, 'Launch Film', 'letter-spacing="-4"')}
    ${txt(100, 830, 30, 500, C.ink2, '45s  ·  Paid social  ·  16:9 / 9:16 / 1:1')}
    ${txt(1500, 830, 26, 600, C.blue2, '00:00:45:00', 'text-anchor="end" letter-spacing="3"')}
  `, [620, 360]),

  reels: base('reels', `
    ${[0, 1, 2].map((i) => {
      const x = 330 + i * 330
      const y = i === 1 ? 70 : 130
      return `
      ${rr(x, y, 280, 500 + (i === 1 ? 120 : 0) + 180, 34, C.s1, `stroke="${i === 1 ? C.blue : C.line}" stroke-width="${i === 1 ? 3 : 1.5}"`)}
      ${rr(x + 20, y + 20, 240, 440 + (i === 1 ? 120 : 0), 22, C.s2)}
      <circle cx="${x + 140}" cy="${y + 200}" r="56" fill="${C.bg}" opacity=".6"/>
      ${rr(x + 36, y + 330 + (i === 1 ? 80 : 0), 208, 50, 10, i === 1 ? C.blue : C.ink, i === 1 ? '' : 'opacity=".9"')}
      ${txt(x + 140, y + 364 + (i === 1 ? 80 : 0), 26, 800, i === 1 ? C.ink : C.bg, ['WAIT FOR IT', 'THE HOOK', 'SAVE THIS'][i], 'text-anchor="middle"')}
      ${rr(x + 40, y + 520 + (i === 1 ? 120 : 0), 140, 14, 7, C.ink2)}
      ${rr(x + 40, y + 548 + (i === 1 ? 120 : 0), 90, 12, 6, C.ink3)}
      ${[0, 1, 2].map((k) => `<circle cx="${x + 240}" cy="${y + 520 + k * 40 + (i === 1 ? 110 : 0)}" r="12" fill="${C.ink3}"/>`).join('')}
    `}).join('')}
  `, [800, 420]),

  thumbnails: base('thumbnails', `
    ${[[100, 110], [820, 110], [100, 530], [820, 530]].map(([x, y], i) => `
      ${rr(x, y, 680, 380, 22, i === 0 ? C.s2 : C.s1, `stroke="${i === 0 ? C.blue : C.line}" stroke-width="${i === 0 ? 3 : 1.5}"`)}
      <circle cx="${x + 520}" cy="${y + 200}" r="${[120, 100, 110, 90][i]}" fill="${i % 2 ? C.s2 : C.bg}"/>
      ${txt(x + 44, y + 150, 76, 800, C.ink, ['I TRIED', '10X', 'DON\'T', 'NEW'][i], 'letter-spacing="-3"')}
      ${txt(x + 44, y + 234, 76, 800, i === 0 ? C.blue2 : C.ink2, ['IT ALL', 'FASTER', 'DO THIS', 'SETUP'][i], 'letter-spacing="-3"')}
      ${rr(x + 560, y + 322, 88, 34, 8, '#000000', 'opacity=".6"')}
      ${txt(x + 604, y + 346, 20, 700, C.ink, ['12:04', '8:31', '15:47', '6:12'][i], 'text-anchor="middle"')}
    `).join('')}
  `, [460, 300]),

  kinetic: base('kinetic', `
    ${txt(110, 330, 230, 800, C.ink, 'MOVE', 'letter-spacing="-12"')}
    ${txt(110, 560, 230, 800, 'none', 'WITH', `letter-spacing="-12" stroke="${C.ink3}" stroke-width="3"`)}
    ${txt(110, 790, 230, 800, C.blue2, 'INTENT.', 'letter-spacing="-12"')}
    ${[0, 1, 2, 3, 4].map((i) => `<line x1="${1150 + i * 18}" y1="${250 + i * 110}" x2="${1500}" y2="${250 + i * 110}" stroke="${i === 2 ? C.blue : C.ink3}" stroke-width="${i === 2 ? 6 : 3}" stroke-linecap="round" opacity="${1 - i * 0.12}"/>`).join('')}
    <path d="M1180 820 C1260 700 1360 900 1480 760" fill="none" stroke="${C.blue2}" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>
    ${[1180, 1330, 1480].map((x, i) => rr(x - 10, [810, 830, 750][i], 20, 20, 4, C.ink, `transform="rotate(45 ${x} ${[820, 840, 760][i]})"`)).join('')}
  `, [500, 700]),

  campaign: base('campaign', `
    ${rr(100, 110, 560, 560, 22, C.s1, `stroke="${C.line}" stroke-width="1.5"`)}
    <circle cx="380" cy="340" r="160" fill="${C.blue}" opacity=".9"/>
    ${txt(140, 610, 54, 800, C.ink, 'SEASON SALE', 'letter-spacing="-2"')}
    ${rr(700, 110, 330, 780, 22, C.s2, `stroke="${C.blue}" stroke-width="3"`)}
    ${rr(740, 160, 250, 360, 16, C.s1)}
    ${txt(740, 620, 60, 800, C.ink, 'UP TO', 'letter-spacing="-2"')}
    ${txt(740, 700, 96, 800, C.blue2, '40%', 'letter-spacing="-4"')}
    ${rr(740, 790, 250, 60, 30, C.ink)}
    ${txt(865, 830, 24, 700, C.bg, 'SHOP NOW', 'text-anchor="middle" letter-spacing="2"')}
    ${rr(1070, 110, 430, 250, 22, C.s1, `stroke="${C.line}" stroke-width="1.5"`)}
    ${txt(1110, 220, 44, 800, C.ink, 'Limited drop', 'letter-spacing="-1.5"')}
    ${rr(1110, 260, 170, 16, 8, C.ink3)}
    ${rr(1070, 400, 430, 490, 22, C.s1, `stroke="${C.line}" stroke-width="1.5"`)}
    ${[0, 1, 2, 3].map((i) => rr(1110 + (i % 2) * 190, 440 + Math.floor(i / 2) * 210, 160, 180, 14, i === 3 ? C.blue : C.s2)).join('')}
    ${rr(100, 710, 560, 180, 22, C.s1, `stroke="${C.line}" stroke-width="1.5"`)}
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${170 + i * 105}" cy="800" r="36" fill="${['#F5F7FF', '#2F6BFF', '#4D82FF', '#172033', '#626D87'][i]}"/>`).join('')}
  `, [800, 500]),

  'ui-motion': base('ui-motion', `
    ${rr(260, 110, 1080, 720, 26, C.s1, `stroke="${C.line}" stroke-width="1.5"`)}
    ${[0, 1, 2].map((i) => `<circle cx="${310 + i * 30}" cy="160" r="8" fill="${C.ink3}"/>`).join('')}
    ${rr(300, 210, 260, 580, 16, C.s2)}
    ${[0, 1, 2, 3, 4].map((i) => rr(330, 250 + i * 70, i === 1 ? 200 : 170, 36, 10, i === 1 ? C.blue : C.s1)).join('')}
    ${rr(600, 210, 700, 250, 16, C.s2)}
    <path d="M640 410 L760 350 L860 380 L980 290 L1100 320 L1260 250" fill="none" stroke="${C.blue2}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    ${rr(600, 500, 340, 290, 16, C.s2)}
    ${rr(960, 500, 340, 290, 16, C.s2, `stroke="${C.blue}" stroke-width="3"`)}
    ${txt(640, 590, 64, 800, C.ink, '+38%', 'letter-spacing="-2"')}
    ${rr(640, 630, 180, 14, 7, C.ink3)}
    ${rr(1000, 560, 220, 22, 11, C.ink, 'opacity=".85"')}
    ${rr(1000, 606, 150, 16, 8, C.ink3)}
    ${rr(1000, 700, 140, 52, 26, C.blue)}
    <path d="M1340 900 C1260 860 1180 800 1120 740" fill="none" stroke="${C.ink2}" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round"/>
    <path d="M1100 716 l0 64 l18 -18 l14 30 l12 -6 l-14 -29 l26 -2z" fill="${C.ink}"/>
  `, [900, 400]),
}

mkdirSync('public/placeholders', { recursive: true })
for (const [name, svg] of Object.entries(art)) {
  writeFileSync(`public/placeholders/${name}.svg`, svg.replace(/\n\s+/g, '\n'))
}
console.log('Wrote', Object.keys(art).length, 'placeholders')
