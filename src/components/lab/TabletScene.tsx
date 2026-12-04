import { motion } from 'framer-motion'

export function TabletLabScene({
  tabletStrength,
  tabletCount,
  totalActive,
  powderMg,
  excipientMg,
}: {
  tabletStrength: number
  tabletCount: number
  totalActive: number
  powderMg: number
  excipientMg: number
}) {
  const apiRatio = powderMg > 0 ? totalActive / powderMg : 0

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="mb-3 text-xs font-semibold uppercase text-slate-500">
          Bench scene
        </p>
        <svg viewBox="0 0 320 200" className="w-full" aria-hidden>
          <rect x="20" y="140" width="280" height="8" rx="2" fill="#cbd5e1" />
          {/* Balance */}
          <rect x="40" y="100" width="80" height="40" rx="4" fill="#0f2744" />
          <text x="80" y="125" textAnchor="middle" fill="#5eead4" fontSize="11">
            {powderMg.toFixed(0)} mg
          </text>
          <rect x="55" y="90" width="50" height="8" fill="#64748b" />
          {/* Tablets */}
          {[0, 1, 2].map((i) => (
            <ellipse
              key={i}
              cx={200 + i * 18}
              cy={130}
              rx="14"
              ry="8"
              fill="#38bdf8"
              opacity={0.9}
            />
          ))}
          <text x="200" y="155" fill="#475569" fontSize="10">
            {tabletCount} × {tabletStrength} mg
          </text>
          {/* Mortar */}
          <path
            d="M230 95 Q250 75 270 95 L265 115 Q250 125 235 115 Z"
            fill="#e2e8f0"
            stroke="#94a3b8"
          />
          <ellipse cx="250" cy="95" rx="18" ry="6" fill="#fcd34d" opacity="0.6" />
          <text x="250" y="88" textAnchor="middle" fontSize="8" fill="#78350f">
            powder
          </text>
        </svg>
      </div>

      <motion.div
        className="flex flex-col justify-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="h-8 w-full overflow-hidden rounded-full bg-slate-200">
          <motion.div
            className="h-full bg-gradient-to-r from-sky to-teal"
            initial={{ width: 0 }}
            animate={{ width: `${apiRatio * 100}%` }}
            transition={{ duration: 0.6 }}
          />
        </div>
        <div className="flex justify-between text-xs">
          <span>
            API: <strong>{totalActive.toFixed(1)} mg</strong>
          </span>
          <span>
            Excipients: <strong>{excipientMg.toFixed(1)} mg</strong>
          </span>
        </div>
        <p className="text-sm text-slate-600">
          Measured crushed powder mass includes inactive tablet ingredients
          (excipients) in addition to the labeled active drug.
        </p>
      </motion.div>
    </div>
  )
}