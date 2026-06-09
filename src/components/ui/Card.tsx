import { type ReactNode } from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '../../lib/utils'

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  hover?: boolean
  selected?: boolean
  padding?: 'sm' | 'md' | 'lg'
  children?: ReactNode
}

export function Card({ className, hover, selected, padding = 'md', children, ...props }: CardProps) {
  const paddingMap = { sm: 'p-4', md: 'p-5', lg: 'p-6' }

  return (
    <motion.div
      whileHover={hover ? { y: -2, boxShadow: '0 8px 30px rgba(3,19,20,0.08)' } : undefined}
      className={cn(
        'bg-white rounded-2xl border transition-all duration-200',
        selected ? 'border-[#f55e57] bg-[#fff5f4]' : 'border-[#e8e6df]',
        !hover && 'border-[#e8e6df]',
        paddingMap[padding],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}
