// Decorative "creative workspace" card: preview monitor, design boards, timeline.
// Purely presentational — hidden from assistive tech.

const clipsV1 = [
  { w: 18 }, { w: 11 }, { w: 22, active: true }, { w: 9 }, { w: 16 }, { w: 14 },
]
const clipsV2 = [{ o: 14, w: 16 }, { o: 12, w: 10 }, { o: 18, w: 14 }]
const wave = Array.from({ length: 64 }, (_, i) =>
  Math.round(20 + Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.21)) * 80),
)

export default function HeroVisual() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[600px] select-none lg:max-w-none">
      {/* Glow */}
      <div className="absolute -inset-10 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(47,107,255,0.22),transparent)] blur-2xl" />

      <div className="card overflow-hidden rounded-[20px] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.02)]">
        {/* Window bar */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          </div>
          <span className="text-[11px] font-medium tracking-wide text-ink-3">brand_launch_final_v3</span>
          <span className="flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold tracking-wider text-ink-2">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-bright" />
            EDITING
          </span>
        </div>

        <div className="grid grid-cols-[1fr_88px] gap-3 p-3 sm:grid-cols-[1fr_112px] sm:gap-4 sm:p-4">
          {/* Preview monitor */}
          <div className="relative aspect-video overflow-hidden rounded-xl border border-line bg-[#0a0e18]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(47,107,255,0.45),transparent_60%),linear-gradient(160deg,#18213a,#0a0e18_70%)]" />
            <div className="absolute bottom-0 left-[18%] h-[62%] w-[34%] rounded-t-full bg-[#1d2742]" />
            <div className="absolute bottom-[54%] left-[25%] h-[26%] w-[20%] rounded-full bg-[#243152]" />
            <div className="absolute right-[10%] top-[22%] h-[46%] w-[32%] rounded-lg border border-white/10 bg-white/[0.04]" />
            {/* Safe-area corners */}
            {['left-3 top-3 border-l border-t', 'right-3 top-3 border-r border-t', 'left-3 bottom-3 border-l border-b', 'right-3 bottom-3 border-r border-b'].map((c) => (
              <span key={c} className={`absolute h-3 w-3 border-white/40 ${c}`} />
            ))}
            {/* Caption */}
            <div className="absolute inset-x-0 bottom-[16%] flex justify-center">
              <span className="rounded-md bg-black/55 px-2.5 py-1 text-[10px] font-extrabold tracking-tight text-white sm:text-[13px]">
                MAKE IT <span className="text-blue-bright">UNMISSABLE</span>
              </span>
            </div>
            <span className="absolute left-4 top-3.5 text-[9px] font-semibold tracking-[0.18em] text-white/60 sm:text-[10px]">
              00:00:14:08
            </span>
          </div>

          {/* Design boards */}
          <div className="flex flex-col gap-3">
            <div className="flex-1 rounded-lg border border-line bg-card-2 p-2">
              <div className="h-full rounded-md bg-[linear-gradient(135deg,#2f6bff,#1a3a8f)] p-1.5">
                <div className="h-1 w-2/3 rounded-full bg-white/80" />
                <div className="mt-1 h-1 w-1/2 rounded-full bg-white/50" />
              </div>
            </div>
            <div className="flex-1 rounded-lg border border-line bg-card-2 p-2">
              <div className="grid h-full grid-cols-2 gap-1">
                <div className="rounded-sm bg-white/[0.08]" />
                <div className="rounded-sm bg-white/[0.04]" />
                <div className="rounded-sm bg-white/[0.04]" />
                <div className="rounded-sm bg-blue/60" />
              </div>
            </div>
            <div className="flex-1 rounded-lg border border-blue/50 bg-card-2 p-2">
              <div className="flex h-full flex-col justify-end gap-1 rounded-md bg-white/[0.04] p-1.5">
                <div className="h-1.5 w-3/4 rounded-full bg-white/70" />
                <div className="h-1 w-1/2 rounded-full bg-white/30" />
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="border-t border-line bg-bg-2/60 px-3 pb-4 pt-3 sm:px-4">
          <div className="mb-2 flex justify-between text-[9px] font-medium tracking-wider text-ink-3">
            {['00:00', '00:05', '00:10', '00:15', '00:20', '00:25'].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="relative space-y-1.5">
            <Track label="V2">
              {clipsV2.map((c, i) => (
                <span
                  key={i}
                  className="h-full rounded-[4px] border border-white/10 bg-white/[0.07]"
                  style={{ marginLeft: `${c.o}%`, width: `${c.w}%` }}
                />
              ))}
            </Track>
            <Track label="V1">
              {clipsV1.map((c, i) => (
                <span
                  key={i}
                  className={`h-full rounded-[4px] ${
                    c.active
                      ? 'bg-blue shadow-[0_0_16px_rgba(47,107,255,0.6)]'
                      : 'border border-white/10 bg-[#1b2336]'
                  }`}
                  style={{ width: `${c.w}%` }}
                />
              ))}
            </Track>
            <Track label="A1">
              <span className="flex h-full w-full items-center gap-[2px] rounded-[4px] bg-white/[0.03] px-1">
                {wave.map((h, i) => (
                  <span key={i} className="w-full rounded-full bg-ink-3/70" style={{ height: `${h}%` }} />
                ))}
              </span>
            </Track>
            {/* Playhead */}
            <span className="absolute -bottom-1 -top-2 w-px animate-playhead bg-blue-bright">
              <span className="absolute -left-[4px] -top-1 h-2.5 w-[9px] rounded-[2px] bg-blue-bright" />
            </span>
          </div>
        </div>
      </div>

      {/* Floating chips */}
      <div className="card absolute -left-6 top-[38%] hidden items-center gap-3 rounded-xl px-3.5 py-3 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] md:flex xl:-left-12">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue/15 text-blue-bright">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
        </span>
        <span>
          <span className="block text-[12px] font-semibold text-ink">Export complete</span>
          <span className="block text-[11px] text-ink-3">4K · H.264 · 9:16 + 16:9</span>
        </span>
      </div>
      <div className="card absolute -bottom-6 right-6 hidden items-center gap-2.5 rounded-xl px-3.5 py-3 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] md:flex">
        <span className="text-[11px] font-medium text-ink-3">Palette</span>
        {['#F5F7FF', '#4D82FF', '#2F6BFF', '#1B2336', '#080B14'].map((c) => (
          <span key={c} className="h-4 w-4 rounded-full border border-white/10" style={{ background: c }} />
        ))}
      </div>
    </div>
  )
}

function Track({ label, children }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 shrink-0 text-[9px] font-semibold text-ink-3">{label}</span>
      <div className="flex h-5 flex-1 gap-1 overflow-hidden sm:h-6">{children}</div>
    </div>
  )
}
