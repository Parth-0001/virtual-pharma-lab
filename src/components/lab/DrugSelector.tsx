import { motion } from 'framer-motion'
import { Droplets, Pill, Syringe } from 'lucide-react'
import type { TreatmentGroup } from '../../types/experiment'

function shelfIcon(group: TreatmentGroup) {
  if (group.isControl) return Droplets
  if (group.route === 'IP') return Syringe
  return Pill
}

function shelfAccent(group: TreatmentGroup) {
  if (group.isControl) return 'from-slate-100 to-slate-200 border-slate-300'
  if (group.route === 'IP') return 'from-sky/20 to-teal/10 border-sky/40'
  return 'from-amber-50 to-orange-50 border-orange-200'
}

export function DrugSelector({
  groups,
  activeGroupId,
  onSelect,
}: {
  groups: TreatmentGroup[]
  activeGroupId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div className="rounded-xl border border-slate-300 bg-[#e8ecef] p-4 shadow-inner md:p-6">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-300/80 pb-3">
        <motion.div>
          <p className="font-mono text-xs uppercase tracking-widest text-slate-600">
            Station 0 · Compound cabinet
          </p>
          <h2 className="text-lg font-semibold text-navy">
            Select one drug for this bench session
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Only one compound procedure runs at a time. Switching clears your
            position in the workflow for the new protocol.
          </p>
        </motion.div>
        <div className="hidden h-16 w-24 rounded-lg border border-slate-400 bg-gradient-to-b from-slate-100 to-slate-300 md:block" aria-hidden>
          <div className="mx-auto mt-2 h-8 w-16 rounded bg-slate-400/40" />
          <p className="mt-1 text-center font-mono text-[9px] text-slate-600">
            LAMINAR
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {groups.map((g) => {
          const Icon = shelfIcon(g)
          const selected = activeGroupId === g.id
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelect(g.id)}
              className={`relative overflow-hidden rounded-xl border-2 p-4 text-left transition ${shelfAccent(g)} ${
                selected
                  ? 'border-navy ring-2 ring-navy/30 ring-offset-2'
                  : 'hover:border-navy/50'
              }`}
            >
              {selected && (
                <span className="absolute right-2 top-2 rounded-full bg-navy px-2 py-0.5 font-mono text-[10px] text-white">
                  ACTIVE
                </span>
              )}
              <div className="flex items-start gap-3">
                <motion.div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-sm ${
                    selected ? 'text-teal' : 'text-navy'
                  }`}
                  animate={selected ? { scale: [1, 1.05, 1] } : {}}
                  transition={{ repeat: selected ? Infinity : 0, duration: 2 }}
                >
                  <Icon className="h-6 w-6" />
                </motion.div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy">{g.drugName}</p>
                  <p className="text-xs text-slate-600">{g.drugCategory}</p>
                  <p className="mt-2 font-mono text-xs text-slate-700">
                    {g.isControl
                      ? 'Vehicle / control'
                      : `${g.standardDose} ${g.doseUnit} · ${g.route}`}
                  </p>
                </div>
              </div>
              <svg
                viewBox="0 0 120 40"
                className="mt-3 h-8 w-full opacity-60"
                aria-hidden
              >
                <rect
                  x="10"
                  y="8"
                  width="28"
                  height="24"
                  rx="4"
                  fill={g.isControl ? '#94a3b8' : '#0f2744'}
                />
                <rect x="46" y="12" width="60" height="4" fill="#cbd5e1" />
                <rect x="46" y="20" width="40" height="4" fill="#cbd5e1" />
              </svg>
            </button>
          )
        })}
      </div>
    </div>
  )
}