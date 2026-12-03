import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { Sparkle } from '../../components/ui'
import { REVIEW_YEAR } from '../../lib/util'
import { useStore } from '../../state/store'
import type { SlideProps } from '../parts'

export function Opening({ next }: SlideProps) {
  const { profile } = useStore()
  return (
    <div className="text-center">
      <motion.div
        className="mx-auto flex size-20 items-center justify-center rounded-full bg-white shadow-[0_0_80px_#9b72cb]"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.15 }}
      >
        <Sparkle size={46} />
      </motion.div>
      <motion.p className="mt-5 text-xl opacity-85 sm:text-2xl" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        Hello, {profile.name}
      </motion.p>
      <h1 className="mt-3 text-5xl leading-[1.05] font-medium tracking-tight sm:text-8xl">
        {['Your Year,', 'Your Story'].map((line, i) => (
          <motion.span
            key={line}
            className="block"
            initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.65 + i * 0.25, duration: 0.7 }}
          >
            {line}
          </motion.span>
        ))}
      </h1>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
        <p className="mt-4 text-lg opacity-90">The {REVIEW_YEAR} you had, one slide at a time.</p>
        <p className="mx-auto mt-2 max-w-md text-sm opacity-65">{profile.notice}</p>
        <button type="button" onClick={next} className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-medium text-ink hover:bg-white/90">
          Begin your story <ArrowDown size={16} />
        </button>
        <p className="mt-3 text-xs opacity-60">Scroll, swipe or use the arrow keys</p>
      </motion.div>
    </div>
  )
}
