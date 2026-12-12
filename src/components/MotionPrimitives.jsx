import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1]

/**
 * Masked vertical slide-up reveal for kinetic display lines.
 */
export function RevealLine({ children, delay = 0, className = '' }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '110%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.9, delay, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/**
 * Clean viewport fade + rise.
 */
export function FadeUp({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.75, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  )
}

function ScrubWord({ word, progress, range, isSerif }) {
  const opacity = useTransform(progress, range, [0.18, 1])

  return (
    <motion.span
      style={{ opacity }}
      className={`inline-block mr-[0.26em] ${
        isSerif ? 'font-serif italic font-normal' : ''
      }`}
    >
      {word}
    </motion.span>
  )
}

/**
 * Minimalist scroll-scrubbed statement.
 */
export function ScrollScrubStatement({ tokens, className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.5'],
  })

  return (
    <div ref={ref} className={className}>
      <p className="font-display text-3xl sm:text-5xl md:text-6xl font-bold leading-[1.08] tracking-[-0.03em] text-white">
        {tokens.map((token, idx) => {
          const start = idx / tokens.length
          const end = Math.min(1, start + 1 / tokens.length + 0.08)
          return (
            <ScrubWord
              key={`${token.text}-${idx}`}
              word={token.text}
              isSerif={token.serif}
              progress={scrollYProgress}
              range={[start, end]}
            />
          )
        })}
      </p>
    </div>
  )
}
