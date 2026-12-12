import { ArrowUpRight } from 'lucide-react'
import { GYM_INFO } from '../data/gymData'
import { AFLogoMark } from './Navbar'

export default function LocationFooter() {
  return (
    <footer id="visit" className="border-t border-white/15 bg-black py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 pb-12 border-b border-white/10">
          <div className="flex items-center gap-4">
            <AFLogoMark className="h-12 w-12" />
            <div>
              <div className="font-display text-lg font-bold uppercase tracking-[0.14em] text-white">
                {GYM_INFO.name}
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45 mt-1">
                {GYM_INFO.motto}
              </div>
            </div>
          </div>

          <div className="text-sm font-light text-white/65 max-w-md">
            <div>{GYM_INFO.address}</div>
            <div className="mt-1 font-mono text-xs text-white/45">
              {GYM_INFO.hoursShort} · {GYM_INFO.sundayNote}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs uppercase tracking-[0.16em]">
            <a
              href={GYM_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-white hover:opacity-70 transition-opacity"
            >
              Maps <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={GYM_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-white hover:opacity-70 transition-opacity"
            >
              Instagram <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={GYM_INFO.phoneHref}
              className="text-white/75 hover:text-white transition-colors"
            >
              {GYM_INFO.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
          <span>{GYM_INFO.name} · Sangrur</span>
          <span>{GYM_INFO.tagline}</span>
        </div>
      </div>
    </footer>
  )
}
