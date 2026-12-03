import { animate, motion, useInView, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cx } from '../lib/util'
import type { EvidenceKind, Status } from '../types'

/** A four-point sparkle drawn for this prototype, filled with the gradient. */
export function Sparkle({ size = 24, className }: { size?: number; className?: string }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={cx('shrink-0', className)}>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#4285f4" />
          <stop offset="0.55" stopColor="#9b72cb" />
          <stop offset="1" stopColor="#d96570" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M12 1c.9 5.9 5.1 10.1 11 11-5.9.9-10.1 5.1-11 11-.9-5.9-5.1-10.1-11-11C6.9 11.1 11.1 6.9 12 1Z"
      />
    </svg>
  )
}

type Variant = 'primary' | 'tonal' | 'outline' | 'ghost'

const variants: Record<Variant, string> = {
  primary: 'bg-blue text-white hover:bg-blue/90',
  tonal: 'bg-blue-wash text-[#041e49] hover:bg-[#c2d7fb]',
  outline: 'border border-line-strong bg-white hover:bg-panel',
  ghost: 'hover:bg-panel-2',
}

export function Button({
  variant = 'outline',
  small,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; small?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:opacity-40',
        small ? 'h-8 px-3 text-xs' : 'h-10 px-5 text-sm',
        variants[variant],
        className,
      )}
    />
  )
}

export function IconButton({ label, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cx(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-hover disabled:opacity-40',
        className,
      )}
    />
  )
}

/** Native <dialog>: focus trapping and Escape come from the browser. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current!
    const returnTo = document.activeElement as HTMLElement | null
    if (!dialog.open) dialog.showModal()
    return () => {
      dialog.close()
      if (returnTo?.isConnected) returnTo.focus()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="m-auto max-h-[90dvh] w-[min(34rem,calc(100%-1.5rem))] overflow-y-auto rounded-3xl bg-white p-0 shadow-2xl"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === ref.current && onClose()}
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-xl">{title}</h2>
          <IconButton label="Close" onClick={onClose} className="-mt-1 -mr-2">
            <X size={18} />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  const still = useReducedMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!seen) return
    if (still) return setShown(value)
    const controls = animate(0, value, { duration: 1.1, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v)) })
    return () => controls.stop()
  }, [seen, value, still])

  return <span ref={ref}>{shown}</span>
}

/** Fades content in as it scrolls into view. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

const statusStyle: Record<Status, string> = {
  completed: 'bg-green-wash text-green',
  ongoing: 'bg-amber-wash text-amber',
  planned: 'bg-panel-2 text-ink-soft',
}
export const statusLabel: Record<Status, string> = { completed: 'Completed', ongoing: 'Ongoing', planned: 'Planned' }

export function StatusChip({ status }: { status: Status }) {
  return <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-medium', statusStyle[status])}>{statusLabel[status]}</span>
}

export const evidenceLabel: Record<EvidenceKind, string> = {
  detail: 'Detail you provided',
  sample: 'Sample conversation · illustrative',
  user: 'Added or corrected by you',
}

export function SectionTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-5">
      {eyebrow && <p className="gradient-text mb-1 w-fit text-xs font-semibold tracking-widest uppercase">{eyebrow}</p>}
      <h2 className="text-2xl tracking-tight sm:text-[1.75rem]">{title}</h2>
      {children && <p className="mt-1.5 max-w-2xl text-sm text-muted">{children}</p>}
    </header>
  )
}
