import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function Card({
  children,
  className = '',
  title,
}: {
  children: ReactNode
  className?: string
  title?: string
}) {
  return (
    <motion.div
      layout
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6 ${className}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {title && (
        <h3 className="mb-4 text-lg font-semibold text-navy">{title}</h3>
      )}
      {children}
    </motion.div>
  )
}