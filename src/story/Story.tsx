import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ComponentType, type TouchEvent, type WheelEvent } from 'react'
import { Sparkle } from '../components/ui'
import { cx } from '../lib/util'
import type { SlideProps } from './parts'
import { Forgotten } from './slides/Forgotten'
import { FarCome } from './slides/FarCome'
import { Glance } from './slides/Glance'
import { Moments } from './slides/Moments'
import { NextChapter } from './slides/NextChapter'
import { Opening } from './slides/Opening'
import { ReadyToShare } from './slides/ReadyToShare'

interface Slide {
  title: string
  Body: ComponentType<SlideProps>
  dark: boolean
  background: string
  blobs: [string, string, string]
}

const SLIDES: Slide[] = [
  { title: 'Your Year, Your Story', Body: Opening, dark: true, background: '#0b1026', blobs: ['#4285f4', '#9b72cb', '#d96570'] },
  { title: 'Your Year at a Glance', Body: Glance, dark: false, background: '#e8f0fe', blobs: ['#a8c7fa', '#d7c4f2', '#f6c1c7'] },
  { title: 'Achievements You Might Have Forgotten', Body: Forgotten, dark: true, background: '#2a1650', blobs: ['#9b72cb', '#d96570', '#4285f4'] },
  { title: 'Look How Far You’ve Come', Body: FarCome, dark: true, background: '#0a2a66', blobs: ['#4285f4', '#2fa7b8', '#9b72cb'] },
  { title: 'Moments That Mattered', Body: Moments, dark: false, background: '#fdecef', blobs: ['#f6b6bd', '#fcd9a8', '#d7c4f2'] },
  { title: 'Your Next Chapter', Body: NextChapter, dark: false, background: '#eef6f4', blobs: ['#a8c7fa', '#b5e3d0', '#d7c4f2'] },
  { title: 'Your Year, Ready to Share', Body: ReadyToShare, dark: true, background: '#170f30', blobs: ['#d96570', '#9b72cb', '#4285f4'] },
]

const slideMotion = {
  enter: (direction: number) => ({ opacity: 0, y: direction * 90, scale: 0.97 }),
  center: { opacity: 1, y: 0, scale: 1 },
  exit: (direction: number) => ({ opacity: 0, y: direction * -90, scale: 0.97, pointerEvents: 'none' as const }),
}

/** True when something between `from` and the slide can still scroll that way. */
function canScroll(from: Element | null, down: boolean) {
  for (let el = from as HTMLElement | null; el; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) {
      if (down ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 1) return true
    }
    if (el.dataset.slide !== undefined) return false
  }
  return false
}

const dialogOpen = () => Boolean(document.querySelector('dialog[open]'))
const isField = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest('input, textarea, select'))

export function Story({ onClose }: { onClose: () => void }) {
  const [[index, direction], setPage] = useState<[number, number]>([0, 1])
  const root = useRef<HTMLDivElement>(null)
  const wheel = useRef({ last: 0, total: 0, scrolled: false, used: false })
  const touch = useRef<{ x: number; y: number; up: boolean; down: boolean } | null>(null)

  const goTo = useCallback((next: number) => {
    setPage(([current, dir]) => {
      const target = Math.max(0, Math.min(SLIDES.length - 1, next))
      return target === current ? [current, dir] : [target, target > current ? 1 : -1]
    })
  }, [])

  const active = () => root.current?.querySelector<HTMLElement>(`[data-slide="${index}"]`) ?? null

  useEffect(() => {
    active()?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (dialogOpen() || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape') return onClose()
      if (isField(event.target)) return
      // Space and Enter belong to a focused button.
      if (event.key === ' ' && event.target instanceof Element && event.target.closest('button, summary')) return

      const forward = ['ArrowDown', 'PageDown', ' '].includes(event.key)
      const back = ['ArrowUp', 'PageUp'].includes(event.key)
      if (forward || back) {
        event.preventDefault()
        const slide = active()
        // Read a tall slide to its end before moving on.
        if (slide && canScroll(slide, forward)) slide.scrollBy({ top: (forward ? 1 : -1) * slide.clientHeight * 0.6, behavior: 'smooth' })
        else goTo(index + (forward ? 1 : -1))
      } else if (event.key === 'ArrowRight') goTo(index + 1)
      else if (event.key === 'ArrowLeft') goTo(index - 1)
      else if (event.key === 'Home') goTo(0)
      else if (event.key === 'End') goTo(SLIDES.length - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /** One scroll gesture moves at most one slide, and never right after scrolling inside it. */
  const onWheel = (event: WheelEvent) => {
    if (dialogOpen() || event.ctrlKey) return
    const gesture = wheel.current
    const now = event.timeStamp
    if (now - gesture.last > 220) Object.assign(gesture, { total: 0, scrolled: false, used: false })
    gesture.last = now
    const vertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX)
    const delta = vertical ? event.deltaY : event.deltaX
    if (gesture.used || delta === 0) return
    if (vertical && canScroll(event.target as Element, delta > 0)) {
      gesture.scrolled = true
      return
    }
    if (gesture.scrolled) return
    gesture.total += delta * (event.deltaMode === 1 ? 32 : 1)
    if (Math.abs(gesture.total) > 50) {
      gesture.used = true
      goTo(index + Math.sign(gesture.total))
    }
  }

  const onTouchStart = (event: TouchEvent) => {
    const point = event.touches[0]
    touch.current = isField(event.target)
      ? null
      : { x: point.clientX, y: point.clientY, up: canScroll(event.target as Element, false), down: canScroll(event.target as Element, true) }
  }
  const onTouchEnd = (event: TouchEvent) => {
    const start = touch.current
    if (!start || dialogOpen()) return
    const dx = event.changedTouches[0].clientX - start.x
    const dy = event.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(index + (dx < 0 ? 1 : -1))
    else if (Math.abs(dy) > 80 && Math.abs(dy) > Math.abs(dx) * 1.5 && !(dy < 0 ? start.down : start.up)) goTo(index + (dy < 0 ? 1 : -1))
  }

  const slide = SLIDES[index]
  const { Body } = slide
  const last = index === SLIDES.length - 1
  const chip = slide.dark ? 'bg-white/15 hover:bg-white/25' : 'bg-black/8 hover:bg-black/12'

  return (
    <motion.div
      ref={root}
      role="dialog"
      aria-label="Your Year in Review"
      className={cx('fixed inset-0 z-40 flex flex-col overflow-hidden overscroll-none', slide.dark ? 'text-white' : 'text-ink')}
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1, backgroundColor: slide.background }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.5 }}
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          'top-[-15%] left-[-10%] size-[55vmax]',
          'right-[-15%] top-[20%] size-[45vmax]',
          'bottom-[-25%] left-[20%] size-[50vmax]',
        ].map((place, i) => (
          <motion.div
            key={place}
            className={cx('blob', place)}
            style={{ animationDelay: `${i * -5}s` }}
            animate={{ backgroundColor: slide.blobs[i], opacity: slide.dark ? 0.38 : 0.6 }}
            transition={{ duration: 0.9 }}
          />
        ))}
      </div>

      <header className="relative shrink-0 px-3 pt-3 sm:px-6">
        <div className="flex gap-1.5" role="group" aria-label="Story progress">
          {SLIDES.map((item, i) => (
            <button
              key={item.title}
              type="button"
              aria-label={`Slide ${i + 1}: ${item.title}`}
              aria-current={i === index ? 'step' : undefined}
              onClick={() => goTo(i)}
              className="flex-1 py-1.5"
            >
              <span className={cx('block h-1 overflow-hidden rounded-full', slide.dark ? 'bg-white/25' : 'bg-black/12')}>
                <motion.span
                  className={cx('block h-full rounded-full', slide.dark ? 'bg-white' : 'bg-ink')}
                  initial={false}
                  animate={{ width: i <= index ? '100%' : '0%' }}
                />
              </span>
            </button>
          ))}
        </div>
        <div className="mt-1 flex items-center gap-2 text-sm">
          <span className="flex size-7 items-center justify-center rounded-full bg-white">
            <Sparkle size={16} />
          </span>
          <span className="font-medium">Gemini</span>
          <span className="hidden opacity-75 sm:inline">Your Year in Review</span>
          <span className={cx('ml-auto rounded-full px-3 py-1 text-xs', slide.dark ? 'bg-white/15' : 'bg-black/8')}>Concept · not Google</span>
          <button type="button" aria-label="Close story" onClick={onClose} className={cx('flex size-9 items-center justify-center rounded-full', chip)}>
            <X size={18} />
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          Slide {index + 1} of {SLIDES.length}: {slide.title}
        </p>
      </header>

      <div className="relative min-h-0 flex-1">
        <AnimatePresence custom={direction} initial={false}>
          <motion.section
            key={index}
            data-slide={index}
            tabIndex={-1}
            aria-label={slide.title}
            custom={direction}
            variants={slideMotion}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain"
          >
            <div className="flex min-h-full flex-col px-4 py-5 sm:px-8">
              <div className="m-auto w-full max-w-5xl">
                <Body dark={slide.dark} next={() => goTo(index + 1)} restart={() => goTo(0)} />
              </div>
            </div>
          </motion.section>
        </AnimatePresence>
      </div>

      <footer className="relative flex shrink-0 items-center justify-between gap-3 px-3 pt-2 pb-3 sm:px-6">
        <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} className={cx('flex h-11 items-center gap-1 rounded-full pr-5 pl-3 text-sm font-medium disabled:opacity-35', chip)}>
          <ChevronLeft size={18} /> Previous
        </button>
        <span className="text-xs tabular-nums opacity-75">
          {index + 1} / {SLIDES.length}
        </span>
        <button
          type="button"
          onClick={() => goTo(last ? 0 : index + 1)}
          className={cx('flex h-11 items-center gap-1 rounded-full pr-3 pl-5 text-sm font-medium', slide.dark ? 'bg-white text-ink hover:bg-white/90' : 'bg-ink text-white hover:bg-ink/90')}
        >
          {last ? 'Replay' : 'Next'} {last ? <RotateCcw size={16} className="ml-1 mr-1" /> : <ChevronRight size={18} />}
        </button>
      </footer>
    </motion.div>
  )
}
