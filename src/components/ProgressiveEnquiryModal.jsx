import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, MessageSquare, Phone, X } from 'lucide-react'
import { GYM_INFO, TIME_WINDOWS, TRAINING_GOALS } from '../data/gymData'
import { AFLogoMark } from './Navbar'
import { EASE_OUT_EXPO } from './MotionPrimitives'

const STORAGE_KEY = 'assault_fitness_enquiries_v1'
const TOTAL_STEPS = 4

export default function ProgressiveEnquiryModal({ isOpen, mode, onClose }) {
  const [step, setStep] = useState(1)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [goal, setGoal] = useState(TRAINING_GOALS[0])
  const [timeWindow, setTimeWindow] = useState(TIME_WINDOWS[0])
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedRecord, setSubmittedRecord] = useState(null)

  const nameInputRef = useRef(null)
  const phoneInputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    setStep(1)
    setError('')
    setSubmittedRecord(null)
  }, [isOpen, mode])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen || submittedRecord) return
    const timer = setTimeout(() => {
      if (step === 1) nameInputRef.current?.focus()
      if (step === 2) phoneInputRef.current?.focus()
    }, 180)
    return () => clearTimeout(timer)
  }, [isOpen, step, submittedRecord])

  const progressPercent = submittedRecord
    ? 100
    : Math.round((step / TOTAL_STEPS) * 100)

  const goNext = () => {
    if (step === 1) {
      if (fullName.trim().length < 2) {
        setError('Please enter your name to continue.')
        return
      }
      setError('')
      setStep(2)
      return
    }

    if (step === 2) {
      const digits = phone.replace(/\D/g, '')
      if (digits.length < 10) {
        setError('Please enter a valid 10-digit phone or WhatsApp number.')
        return
      }
      setError('')
      setStep(3)
      return
    }

    if (step === 3) {
      setError('')
      setStep(4)
    }
  }

  const goBack = () => {
    setError('')
    setStep((prev) => Math.max(1, prev - 1))
  }

  const handleFinalSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setError('')

    const payload = {
      mode,
      fullName: fullName.trim(),
      phone: phone.trim(),
      goal,
      timeWindow,
      notes: notes.trim(),
    }

    let record = null

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        const data = await res.json()
        record = data?.enquiry || null
      } else if (res.status === 400) {
        const data = await res.json().catch(() => ({}))
        setError(data?.error || 'Please verify your details.')
        setSubmitting(false)
        return
      }
    } catch {
      // Static-only host fallback: continue cleanly with local storage record.
    }

    if (!record) {
      record = {
        id: `AF-${Date.now().toString().slice(-5)}`,
        mode,
        type:
          mode === 'plans'
            ? 'Unlock Membership Plan Details'
            : 'General Enquiry',
        ...payload,
        status: 'new',
        createdAt: new Date().toISOString(),
      }
    }

    try {
      const prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...prev].slice(0, 20)))
    } catch {
      // Ignore storage failures in private browsing.
    }

    setSubmitting(false)
    setSubmittedRecord(record)
  }

  const buildWhatsAppUrl = (record) => {
    const lines = [
      `Hi Assault Fitness Sangrur,`,
      `Request: ${record.type} (${record.id})`,
      `Name: ${record.fullName}`,
      `Phone: ${record.phone}`,
      `Goal: ${record.goal}`,
      `Preferred Slot: ${record.timeWindow}`,
    ]
    if (record.notes) lines.push(`Note: ${record.notes}`)
    return `https://wa.me/${GYM_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`
  }

  const resetAll = () => {
    setFullName('')
    setPhone('')
    setNotes('')
    setError('')
    setSubmittedRecord(null)
    setStep(1)
  }

  const firstName = fullName.trim().split(' ')[0] || 'there'

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Unlock Membership Plan Details"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 px-5 py-8 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="relative w-full max-w-xl"
          >
            {/* Header Bar with AF Logo + Step Counter + Close */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <AFLogoMark className="h-9 w-9" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
                  {submittedRecord
                    ? 'ACCESS READY'
                    : `STEP 0${step} OF 0${TOTAL_STEPS}`}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close membership details flow"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/75 hover:border-white hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Progressive Bar */}
            <div className="mb-10 h-[2px] w-full bg-white/15 overflow-hidden">
              <motion.div
                className="h-full bg-white"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              />
            </div>

            {/* Step-by-Step Conversational Prompts */}
            <AnimatePresence mode="wait">
              {submittedRecord ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                  className="py-4"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 mb-6">
                    <Check className="h-5 w-5 text-white" />
                  </div>

                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
                    ALL SET · {submittedRecord.id}
                  </p>
                  <h3 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    You&rsquo;re all set, {firstName}.
                  </h3>
                  <p className="mt-4 text-sm sm:text-base font-light leading-relaxed text-white/65">
                    Tap below to receive private Assault Fitness membership plan
                    details directly on WhatsApp for{' '}
                    <span className="text-white">{submittedRecord.goal}</span> (
                    {submittedRecord.timeWindow}), or expect a call on{' '}
                    <span className="font-mono text-white">{submittedRecord.phone}</span>.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href={buildWhatsAppUrl(submittedRecord)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-4 text-xs font-medium uppercase tracking-[0.14em] text-black transition-transform hover:scale-[1.02]"
                    >
                      <MessageSquare className="h-4 w-4" />
                      Get Plan Details on WhatsApp
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href={GYM_INFO.phoneHref}
                      className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-4 text-xs uppercase tracking-[0.14em] text-white hover:border-white transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call Desk
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={resetAll}
                    className="mt-8 block font-mono text-[11px] uppercase tracking-[0.18em] text-white/45 hover:text-white transition-colors cursor-pointer"
                  >
                    Start Another Enquiry
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key={`step-${step}`}
                  onSubmit={
                    step === TOTAL_STEPS
                      ? handleFinalSubmit
                      : (e) => {
                          e.preventDefault()
                          goNext()
                        }
                  }
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                >
                  {step === 1 && (
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45 mb-3">
                        {mode === 'plans'
                          ? 'Unlock Membership Plan Details'
                          : 'General Enquiry'}
                      </p>
                      <h3 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-white">
                        First up — what&rsquo;s{' '}
                        <span className="font-serif italic font-normal text-[1.08em]">
                          your name?
                        </span>
                      </h3>
                      <input
                        ref={nameInputRef}
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Type your full name"
                        className="mt-8 w-full border-b border-white/25 bg-transparent py-4 text-xl sm:text-2xl text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors"
                      />
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45 mb-3">
                        25% Complete · Keep Going
                      </p>
                      <h3 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-white">
                        Nice to meet you, {firstName}.{' '}
                        <span className="font-serif italic font-normal text-[1.08em]">
                          Just your phone number.
                        </span>
                      </h3>
                      <input
                        ref={phoneInputRef}
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit WhatsApp / mobile number"
                        className="mt-8 w-full border-b border-white/25 bg-transparent py-4 text-xl sm:text-2xl font-mono text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors"
                      />
                    </div>
                  )}

                  {step === 3 && (
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45 mb-3">
                        50% Complete · Almost There
                      </p>
                      <h3 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-white">
                        Almost there — what are you{' '}
                        <span className="font-serif italic font-normal text-[1.08em]">
                          training for?
                        </span>
                      </h3>
                      <div className="mt-8 flex flex-wrap gap-2.5">
                        {TRAINING_GOALS.map((item) => {
                          const active = goal === item
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setGoal(item)}
                              className={`rounded-full px-5 py-3 text-xs sm:text-sm transition-all cursor-pointer ${
                                active
                                  ? 'bg-white text-black font-medium'
                                  : 'border border-white/20 text-white/75 hover:border-white/55 hover:text-white'
                              }`}
                            >
                              {item}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45 mb-3">
                        75% Complete · Just One More Detail
                      </p>
                      <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-[1.1] text-white">
                        Just one more detail —{' '}
                        <span className="font-serif italic font-normal text-[1.08em]">
                          preferred slot?
                        </span>
                      </h3>
                      <div className="mt-7 flex flex-wrap gap-2.5">
                        {TIME_WINDOWS.map((slot) => {
                          const active = timeWindow === slot
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setTimeWindow(slot)}
                              className={`rounded-full px-4 py-2.5 text-xs transition-all cursor-pointer ${
                                active
                                  ? 'bg-white text-black font-medium'
                                  : 'border border-white/20 text-white/75 hover:border-white/55 hover:text-white'
                              }`}
                            >
                              {slot}
                            </button>
                          )
                        })}
                      </div>

                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Optional: any specific question or note?"
                        className="mt-7 w-full border-b border-white/25 bg-transparent py-3 text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors"
                      />
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="mt-4 font-mono text-xs text-white/85">
                      {error}
                    </p>
                  )}

                  <div className="mt-10 flex items-center justify-between gap-4">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={goBack}
                        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-white/55 hover:text-white transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back
                      </button>
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
                        Press Enter ↵
                      </span>
                    )}

                    {step < TOTAL_STEPS ? (
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-black transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                      >
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-black transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                      >
                        {submitting
                          ? 'Saving...'
                          : mode === 'plans'
                            ? 'Unlock Membership Plan Details'
                            : 'Send Enquiry'}
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
