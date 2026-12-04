import { motion } from 'framer-motion'
import { finiteNum } from '../../utils/numbers'

export function RatSilhouette({
  id,
  weightG,
  doseMg,
  highlight,
}: {
  id: string
  weightG: number
  doseMg: number
  highlight?: boolean
}) {
  const w = finiteNum(weightG)
  const dose = finiteNum(doseMg)
  const scale = 0.85 + Math.min(w, 350) / 1200

  return (
    <motion.div
      layout
      className={`flex flex-col items-center rounded-xl border p-3 ${
        highlight ? 'border-teal bg-teal/5' : 'border-slate-200 bg-slate-50'
      }`}
      whileHover={{ scale: 1.02 }}
    >
      <svg
        viewBox="0 0 120 48"
        className="h-14 w-full max-w-[120px] text-navy"
        style={{ transform: `scale(${scale})` }}
        aria-hidden
      >
        <ellipse cx="28" cy="28" rx="22" ry="14" fill="currentColor" opacity="0.85" />
        <circle cx="52" cy="22" r="12" fill="currentColor" />
        <circle cx="58" cy="18" r="2" fill="#f8fafc" />
        <path
          d="M10 28 Q0 24 4 18 M10 30 Q2 32 6 36"
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M64 24 L95 22 M64 26 L92 30"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx="100" cy="24" rx="8" ry="3" fill="currentColor" opacity="0.7" />
      </svg>
      <p className="mt-2 text-sm font-semibold text-navy">{id}</p>
      <p className="text-xs text-slate-600">{weightG} g</p>
      {dose > 0 && (
        <p className="mt-1 text-xs font-medium text-orange-calc">
          {dose.toFixed(2)} mg dose
        </p>
      )}
    </motion.div>
  )
}