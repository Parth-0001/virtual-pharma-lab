import { motion } from 'framer-motion'
import { finiteNum, formatNum } from '../../utils/numbers'

export function OralSolutionBeaker({
  volumeMl,
  activeMg,
  powderMg,
  concentration,
  vehicleLabel,
}: {
  volumeMl: number
  activeMg: number
  powderMg: number
  concentration: number
  vehicleLabel: string
}) {
  const vol = finiteNum(volumeMl)
  const conc = finiteNum(concentration)
  const powder = finiteNum(powderMg)
  const fill = Math.min(92, Math.max(18, (vol / 100) * 70 + 22))

  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      <svg viewBox="0 0 120 140" className="h-44 w-32" aria-hidden>
        <path
          d="M35 25 L35 55 L28 120 Q28 132 60 132 Q92 132 92 120 L85 55 L85 25 Z"
          fill="#f8fafc"
          stroke="#0f2744"
          strokeWidth="2"
        />
        <motion.rect
          x="32"
          width="56"
          rx="3"
          fill="url(#oralLiquid)"
          initial={{ height: 0, y: 125 }}
          animate={{ height: fill, y: 125 - fill }}
          transition={{ duration: 0.45 }}
        />
        <defs>
          <linearGradient id="oralLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bfdbfe" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <ellipse cx="72" cy="78" rx="8" ry="4" fill="#fcd34d" opacity="0.5" />
        <text x="60" y="72" textAnchor="middle" fontSize="8" fill="#0f2744">
          {vol} mL
        </text>
        <text x="60" y="12" textAnchor="middle" fontSize="7" fill="#64748b">
          oral suspension
        </text>
      </svg>
      <div className="text-left text-sm">
        <p>
          <span className="text-slate-500">Powder added:</span>{' '}
          <strong>{formatNum(powder, 1)} mg</strong>
        </p>
        <p>
          <span className="text-slate-500">Active in flask:</span>{' '}
          <strong>{activeMg} mg</strong>
        </p>
        <p>
          <span className="text-slate-500">+ {vehicleLabel}:</span>{' '}
          <strong>{vol} mL</strong>
        </p>
        <p className="mt-2 text-lg font-bold text-orange-calc">
          {formatNum(conc, 3)} mg/mL
        </p>
        <p className="text-xs text-slate-500">active drug in solution</p>
      </div>
    </div>
  )
}