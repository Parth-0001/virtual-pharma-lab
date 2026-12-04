import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function LabStation({
  station,
  title,
  subtitle,
  children,
}: {
  station: string
  title: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b-2 border-dashed border-slate-300 pb-3"
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-teal">
            {station}
          </p>
          <h2 className="text-xl font-semibold text-navy">{title}</h2>
          {subtitle && (
            <p className="text-sm text-slate-600">{subtitle}</p>
          )}
        </div>
        <div className="flex gap-2 font-mono text-[10px] text-slate-500">
          <span className="rounded border border-slate-300 bg-white px-2 py-1">
            PPE: gloves
          </span>
          <span className="rounded border border-slate-300 bg-white px-2 py-1">
            Log: on
          </span>
        </div>
      </motion.div>
      <div className="rounded-xl border border-slate-200 bg-white/90 p-1 shadow-[0_8px_24px_-8px_rgba(15,39,68,0.15)]">
        <div className="rounded-[10px] bg-gradient-to-b from-slate-50 to-white p-4 md:p-6">
          {children}
        </div>
      </div>
    </div>
  )
}