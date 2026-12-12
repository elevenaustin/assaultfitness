import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus } from 'lucide-react'
import { CLUB_ZONES, MEMBER_QUOTES } from '../data/gymData'
import { EASE_OUT_EXPO, FadeUp, ScrollScrubStatement } from './MotionPrimitives'

const STATEMENT_TOKENS = [
  { text: 'Where', serif: false },
  { text: 'strength', serif: true },
  { text: 'meets', serif: false },
  { text: 'serenity.', serif: true },
]

export default function SpaceShowcase() {
  const [activeId, setActiveId] = useState(CLUB_ZONES[0].id)

  return (
    <section id="space" className="bg-black text-white">
      {/* Minimalist Kinetic Statement */}
      <div className="mx-auto max-w-7xl px-6 sm:px-10 py-24 sm:py-32 border-t border-white/10">
        <ScrollScrubStatement tokens={STATEMENT_TOKENS} className="max-w-4xl" />
      </div>

      {/* Clean Architectural Zones Split */}
      <div className="mx-auto max-w-7xl px-6 sm:px-10 pb-24 sm:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <FadeUp className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/45 mb-4">
              The Club Architecture
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] leading-[1.06] text-white">
              Four zones.{' '}
              <span className="font-serif italic font-normal text-[1.08em]">
                One standard.
              </span>
            </h2>
            <p className="mt-5 max-w-sm text-sm sm:text-base font-light leading-relaxed text-white/60">
              Strength, contrast thermal therapy, restorative massage, and
              open-air pickleball under one roof in Sangrur.
            </p>
          </FadeUp>

          <div className="lg:col-span-7 border-t border-white/15">
            {CLUB_ZONES.map((zone) => {
              const isOpen = zone.id === activeId
              return (
                <div key={zone.id} className="border-b border-white/15">
                  <button
                    type="button"
                    onClick={() => setActiveId(zone.id)}
                    className="flex w-full items-center justify-between py-6 sm:py-7 text-left group cursor-pointer"
                  >
                    <div className="flex items-baseline gap-5 sm:gap-8">
                      <span className="font-mono text-xs text-white/35">
                        {zone.num}
                      </span>
                      <span
                        className={`font-display text-2xl sm:text-4xl font-bold tracking-tight transition-colors duration-200 ${
                          isOpen
                            ? 'text-white'
                            : 'text-white/45 group-hover:text-white/85'
                        }`}
                      >
                        {zone.title}
                      </span>
                    </div>

                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.25 }}
                      className="text-white/50 group-hover:text-white"
                    >
                      <Plus className="h-5 w-5" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <p className="pb-7 pl-9 sm:pl-14 max-w-xl text-sm sm:text-base font-light leading-relaxed text-white/65">
                          {zone.line}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Minimalist Reviews Strip */}
      <div id="reviews" className="mx-auto max-w-7xl px-6 sm:px-10 py-20 border-t border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {MEMBER_QUOTES.map((item, idx) => (
            <FadeUp key={item.author} delay={idx * 0.06}>
              <p className="text-base sm:text-lg font-light leading-relaxed text-white/85">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">
                {item.author} · 5.0 ★
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}
