import { FlaskConical, RotateCcw } from 'lucide-react'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'

export function Header() {
  const resetToDefault = useExperimentStore((s) => s.resetToDefault)
  const name = useExperimentStore((s) => s.meta.name)
  const setActiveGroup = useExperimentStore((s) => s.setActiveGroup)
  const { activeGroup, allGroups, sessionReady } = useActiveLabSession()

  return (
    <header className="no-print border-b-4 border-teal/30 bg-navy text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3 text-left">
          <FlaskConical className="h-8 w-8 text-teal-light" aria-hidden />
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-teal-light/90">
              Room B · Pharmacology wet lab
            </p>
            <h1 className="text-lg font-semibold leading-tight md:text-xl">
              Virtual Pharmacology Laboratory
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (
              window.confirm(
                'Reset to the default example experiment? Your edits will be lost.',
              )
            ) {
              resetToDefault()
            }
          }}
          className="flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="hidden sm:inline">Reset lab</span>
        </button>
      </div>
      <div className="border-t border-white/10 px-4 py-2">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-300">{name}</p>
          {sessionReady && activeGroup ? (
            <label className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Switch compound:</span>
              <select
                className="rounded border border-white/20 bg-navy-light px-2 py-1 text-white"
                value={activeGroup.id}
                onChange={(e) => setActiveGroup(e.target.value)}
              >
                {allGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.drugName}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="font-mono text-[10px] uppercase text-amber-200">
              No active compound
            </span>
          )}
        </div>
      </div>
    </header>
  )
}