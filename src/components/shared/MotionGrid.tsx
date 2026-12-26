import { m, type Variants } from 'framer-motion'
import type { ReactElement, ReactNode } from 'react'

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035 } },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.18, ease: 'easeOut' } },
}

interface MotionGridProps {
  className?: string
  children: ReactNode
}

export function MotionGrid({ className, children }: MotionGridProps): ReactElement {
  return (
    <m.div variants={containerVariants} initial="hidden" animate="show" className={className}>
      {children}
    </m.div>
  )
}

export function MotionGridItem({ className, children }: MotionGridProps): ReactElement {
  return (
    <m.div variants={itemVariants} className={className}>
      {children}
    </m.div>
  )
}
