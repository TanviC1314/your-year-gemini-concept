import { motion } from 'framer-motion'
import { MessageCircle, Share2 } from 'lucide-react'
import { Button, Sparkle } from '../components/ui'
import { CLOSING_LINE } from '../lib/recap'
import { useStore } from '../state/store'
import type { View } from '../types'

export function Finish({ go }: { go: (view: View) => void }) {
  const { completed } = useStore()
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <Sparkle size={56} />
      </motion.div>
      <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8 max-w-2xl text-2xl leading-snug text-ink-soft sm:text-3xl">
        You may have spent the year focusing on what you haven’t achieved.
      </motion.p>
      <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="gradient-text mt-5 max-w-2xl text-3xl leading-snug font-medium sm:text-4xl">
        {CLOSING_LINE}
      </motion.p>
      <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="mt-10 flex max-w-2xl flex-wrap justify-center gap-2">
        {completed.filter((a) => !a.sensitive).map((a) => (
          <li key={a.id} className="rounded-full bg-panel px-3.5 py-1.5 text-sm">{a.title}</li>
        ))}
      </motion.ul>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button variant="primary" onClick={() => go('share')}>
          <Share2 size={16} /> Share your year
        </Button>
        <Button variant="tonal" onClick={() => go('ask')}>
          <MessageCircle size={16} /> Ask about your year
        </Button>
      </div>
    </div>
  )
}
