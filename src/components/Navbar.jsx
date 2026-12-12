import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Space', href: '#space' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Visit', href: '#visit' },
]

export function AFLogoMark({ className = 'h-9 w-9' }) {
  return (
    <img
      src="/media/af-logo.jpg"
      alt="Assault Fitness AF Logo"
      className={`rounded-full object-cover mix-blend-screen brightness-110 contrast-115 select-none ${className}`}
    />
  )
}

export function BrandWordmark({ size = 'sm' }) {
  const textSize = size === 'lg' ? 'text-base sm:text-lg' : 'text-[13px]'
  return (
    <span
      className={`font-display uppercase tracking-[0.22em] text-white leading-none ${textSize}`}
    >
      <span className="font-bold">ASSAULT</span>{' '}
      <span className="font-normal text-white/60">FITNESS</span>
    </span>
  )
}

export default function Navbar({ onOpenEnquiry }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleUnlockClick = () => {
    setMobileOpen(false)
    onOpenEnquiry('plans')
  }

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div
        className={`transition-all duration-500 ${
          scrolled
            ? 'px-4 sm:px-8 pt-3.5'
            : 'bg-gradient-to-b from-black/80 via-black/30 to-transparent px-6 sm:px-10 pt-2'
        }`}
      >
        <div
          className={`pointer-events-auto mx-auto flex items-center justify-between transition-all duration-500 ${
            scrolled
              ? 'max-w-6xl h-15 rounded-full bg-black/75 backdrop-blur-xl border border-white/15 px-5 sm:px-6 shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
              : 'max-w-7xl h-18 border border-transparent'
          }`}
        >
          <a href="#top" className="flex items-center gap-3 group">
            <AFLogoMark className="h-9 w-9 transition-transform duration-300 group-hover:scale-105" />
            <BrandWordmark />
          </a>

          <nav
            className="hidden md:flex items-center gap-9"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-display text-xs font-medium uppercase tracking-[0.18em] text-white/65 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center">
            <button
              type="button"
              onClick={handleUnlockClick}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-black transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            >
              Unlock Plan Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-sm"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto md:hidden mx-4 mt-2 rounded-2xl border border-white/15 bg-black/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="flex flex-col gap-5 px-6 py-6">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-lg font-medium tracking-wide text-white"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={handleUnlockClick}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-black"
              >
                Unlock Membership Plan Details
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
