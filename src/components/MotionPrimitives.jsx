import { motion } from 'framer-motion'

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1]

/**
 * Masked vertical slide-up reveal for kinetic display lines.
 */
export function RevealLine({ children, delay = 0, className = '' }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '108%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.85, delay, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/**
 * Lightweight GPU-only viewport fade + rise.
 */
export function FadeUp({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Zero-lag staggered word reveal on viewport entry.
 */
export function ScrollScrubStatement({ tokens, className = '' }) {
  return (
    <div className={className}>
      <p className="font-display text-3xl sm:text-5xl md:text-6xl font-bold leading-[1.08] tracking-[-0.03em] text-white">
        {tokens.map((token, idx) => (
          <motion.span
            key={`${token.text}-${idx}`}
            initial={{ opacity: 0.16, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{
              duration: 0.6,
              delay: idx * 0.09,
              ease: EASE_OUT_EXPO,
            }}
            className={`inline-block mr-[0.26em] ${
              token.serif ? 'font-serif italic font-normal' : ''
            }`}
          >
            {token.text}
          </motion.span>
        ))}
      </p>
    </div>
  )
}
