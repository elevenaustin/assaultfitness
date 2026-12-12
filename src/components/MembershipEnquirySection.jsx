import { ArrowUpRight, Lock } from 'lucide-react'
import { GYM_INFO } from '../data/gymData'
import { FadeUp } from './MotionPrimitives'

export default function MembershipEnquirySection({ onOpenEnquiry }) {
  return (
    <section
      id="membership-access"
      className="border-t border-white/15 bg-black py-28 sm:py-36"
    >
      <div className="mx-auto max-w-4xl px-6 sm:px-10 text-center">
        <FadeUp>
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/45">
            Private Membership Access
          </p>

          <h2 className="mt-6 font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-[-0.03em] leading-[0.95] text-white">
            Unlock{' '}
            <span className="font-serif italic font-normal lowercase tracking-normal text-[1.08em]">
              membership
            </span>{' '}
            plans.
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-sm sm:text-base font-light leading-relaxed text-white/60">
            Membership plans are not disclosed publicly. Answer four quick
            questions to unlock private plan details or send a general enquiry.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => onOpenEnquiry('plans')}
              className="group inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-4 text-xs font-medium uppercase tracking-[0.14em] text-black transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              Unlock Membership Plan Details
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => onOpenEnquiry('general')}
              className="rounded-full border border-white/25 px-7 py-4 text-xs uppercase tracking-[0.16em] text-white/80 hover:border-white hover:text-white transition-colors cursor-pointer"
            >
              General Enquiry
            </button>
          </div>

          <div className="mt-10 font-mono text-xs text-white/40">
            <a href={GYM_INFO.phoneHref} className="hover:text-white transition-colors">
              {GYM_INFO.phoneDisplay}
            </a>{' '}
            · {GYM_INFO.hoursShort}
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
