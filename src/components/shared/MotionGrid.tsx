import { m, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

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

export function MotionGrid({ className, children }: MotionGridProps) {
  return (
    <m.ul
      role="list"
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={className}
    >
      {children}
    </m.ul>
  )
}

export function MotionGridItem({ className, children }: MotionGridProps) {
  return (
    <m.li variants={itemVariants} className={cn('list-none', className)}>
      {children}
    </m.li>
  )
}
