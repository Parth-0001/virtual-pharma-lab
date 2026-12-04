import { labelForStep } from '../../utils/sessionWorkflow'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'

export function StepProgress() {
  const currentStep = useExperimentStore((s) => s.currentStep)
  const setStep = useExperimentStore((s) => s.setStep)
  const { workflowSteps, sessionReady, activeGroup } = useActiveLabSession()

  return (
    <nav
      className="no-print sticky top-0 z-20 border-b border-slate-300 bg-[#f4f6f8]/95 backdrop-blur"
      aria-label="Workflow steps"
    >
      {activeGroup && (
        <p className="mx-auto max-w-6xl px-4 pt-2 font-mono text-[10px] uppercase tracking-wider text-teal">
          Active session · {activeGroup.drugName}
        </p>
      )}
      <ol className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 py-3 md:gap-2 md:px-4">
        {workflowSteps.map((stepIndex, i) => {
          const label = labelForStep(stepIndex)
          const active = stepIndex === currentStep
          const done = workflowSteps.indexOf(currentStep) > i
          return (
            <li key={stepIndex} className="shrink-0">
              <button
                type="button"
                disabled={!sessionReady && stepIndex !== 0}
                onClick={() => setStep(stepIndex)}
                className={`rounded-full px-2 py-1.5 text-xs transition md:px-3 md:text-sm ${
                  active
                    ? 'bg-navy text-white shadow-md'
                    : done
                      ? 'bg-teal/15 text-teal'
                      : 'bg-white text-slate-600 shadow-sm hover:bg-slate-100'
                } disabled:opacity-40`}
              >
                <span className="font-mono opacity-70">{i + 1}.</span>{' '}
                <span className="whitespace-nowrap">{label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}