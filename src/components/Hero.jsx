import { motion } from 'framer-motion'
import { ArrowUpRight, Lock } from 'lucide-react'
import { GYM_INFO } from '../data/gymData'
import { EASE_OUT_EXPO, RevealLine } from './MotionPrimitives'

export default function Hero({ onOpenEnquiry }) {
  return (
    <section
      id="top"
      className="relative min-h-[100svh] flex items-end pb-16 sm:pb-24 pt-32 overflow-hidden bg-black"
    >
      {/* Full-Bleed Architectural Background Image (Zero Video/Scroll-Thrash) */}
      <div className="pointer-events-none absolute inset-0 lg:left-[26%] overflow-hidden">
        <motion.img
          src="/media/hero-interior.jpg"
          alt="Assault Fitness Sangrur training floor"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 0.86, scale: 1 }}
          transition={{ duration: 1.0, ease: EASE_OUT_EXPO }}
          className="h-full w-full object-cover object-[72%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/65" />
      </div>

      {/* Minimalist Foreground Typography */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
          className="mb-7 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-white/70"
        >
          <span>{GYM_INFO.city}</span>
          <span className="text-white/30">·</span>
          <span>{GYM_INFO.hoursShort}</span>
        </motion.div>

        <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.75rem] font-extrabold uppercase tracking-[-0.03em] leading-[0.95] text-white max-w-4xl">
          <RevealLine delay={0.08}>TRAIN ELITE.</RevealLine>
          <RevealLine delay={0.2}>
            <span className="font-serif italic font-normal lowercase tracking-normal text-[1.08em] pr-3">
              feel
            </span>
            ELITE.
          </RevealLine>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.32, ease: EASE_OUT_EXPO }}
          className="mt-7 max-w-md text-base sm:text-lg font-light leading-relaxed text-white/80"
        >
          Sangrur&rsquo;s private strength, sauna recovery, and rooftop pickleball club.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.42, ease: EASE_OUT_EXPO }}
          className="mt-9 flex flex-wrap items-center gap-6"
        >
          <button
            type="button"
            onClick={() => onOpenEnquiry('plans')}
            className="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-4 font-display text-xs font-semibold uppercase tracking-[0.14em] text-black transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            Unlock Membership Plan Details
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          <a
            href="#space"
            className="font-display text-xs font-medium uppercase tracking-[0.18em] text-white/75 hover:text-white transition-colors"
          >
            Explore The Club
          </a>
        </motion.div>
      </div>
    </section>
  )
}
