import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { GYM_INFO } from '../data/gymData'

const NAV_LINKS = [
  { label: 'Space', href: '#space' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Visit', href: '#visit' },
]

export function AFLogoMark({ className = 'h-10 w-10' }) {
  return (
    <img
      src="/media/af-logo.jpg"
      alt="Assault Fitness AF Logo"
      className={`rounded-full object-cover mix-blend-screen select-none ${className}`}
    />
  )
}

export default function Navbar({ onOpenEnquiry }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleUnlockClick = () => {
    setMobileOpen(false)
    onOpenEnquiry('plans')
  }

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-black/85 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/85 via-black/40 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 sm:px-10 h-20">
        <a href="#top" className="flex items-center gap-3.5 group">
          <AFLogoMark className="h-10 w-10 transition-transform duration-300 group-hover:scale-105" />
          <span className="font-display text-sm font-bold tracking-[0.18em] uppercase text-white">
            {GYM_INFO.name}
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-10" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs uppercase tracking-[0.18em] text-white/65 hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center">
          <button
            type="button"
            onClick={handleUnlockClick}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-black transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          >
            Unlock Membership Plan Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-sm"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden border-b border-white/10 bg-black/95 backdrop-blur-lg overflow-hidden"
          >
            <div className="flex flex-col gap-5 px-6 py-7">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-xl font-semibold text-white"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={handleUnlockClick}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 text-xs font-medium uppercase tracking-[0.12em] text-black"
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
