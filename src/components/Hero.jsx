import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Lock, Pause, Play } from 'lucide-react'
import { GYM_INFO } from '../data/gymData'
import { EASE_OUT_EXPO, RevealLine } from './MotionPrimitives'

export default function Hero({ onOpenEnquiry }) {
  const videoRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(true)

  const toggleVideo = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play()
      setIsPlaying(true)
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  return (
    <section
      id="top"
      className="relative min-h-[100svh] flex items-end pb-16 sm:pb-24 pt-32 overflow-hidden bg-black"
    >
      {/* Full-Bleed Top Header Background Video */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <video
          ref={videoRef}
          src="/media/floor-clip.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover object-center grayscale contrast-125 brightness-75 scale-[1.03]"
        />
        {/* Crisp monochrome scrims for effortless legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-transparent" />
      </div>

      {/* Subtle Video Playback Control */}
      <button
        type="button"
        onClick={toggleVideo}
        aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
        className="absolute bottom-8 right-6 sm:right-10 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-black cursor-pointer"
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5 ml-0.5" />
        )}
      </button>

      {/* Clean Foreground Typography */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="mb-7 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-white/70"
        >
          <span>{GYM_INFO.city}</span>
          <span className="text-white/30">·</span>
          <span>{GYM_INFO.hoursShort}</span>
        </motion.div>

        <h1 className="font-display text-5xl sm:text-7xl lg:text-[6.25rem] font-extrabold uppercase tracking-[-0.04em] leading-[0.9] text-white max-w-4xl">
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
          transition={{ duration: 0.75, delay: 0.34, ease: EASE_OUT_EXPO }}
          className="mt-7 max-w-md text-base sm:text-lg font-light leading-relaxed text-white/80"
        >
          Sangrur&rsquo;s private strength, sauna recovery, and rooftop pickleball club.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.44, ease: EASE_OUT_EXPO }}
          className="mt-9 flex flex-wrap items-center gap-6"
        >
          <button
            type="button"
            onClick={() => onOpenEnquiry('plans')}
            className="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-4 text-xs font-medium uppercase tracking-[0.14em] text-black transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            Unlock Membership Plan Details
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          <a
            href="#space"
            className="text-xs uppercase tracking-[0.18em] text-white/75 hover:text-white transition-colors"
          >
            Explore The Club
          </a>
        </motion.div>
      </div>
    </section>
  )
}
