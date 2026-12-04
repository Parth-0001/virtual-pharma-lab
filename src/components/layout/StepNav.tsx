import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useActiveLabSession } from '../../hooks/useActiveLabSession'
import { useExperimentStore } from '../../store/experimentStore'
import { LAB_STEP } from '../../utils/sessionWorkflow'

export function StepNav() {
  const currentStep = useExperimentStore((s) => s.currentStep)
  const nextStep = useExperimentStore((s) => s.nextStep)
  const prevStep = useExperimentStore((s) => s.prevStep)
  const { workflowSteps, workflowPosition, workflowTotal, sessionReady } =
    useActiveLabSession()

  const atStart = workflowSteps[0] === currentStep
  const atEnd = workflowSteps[workflowSteps.length - 1] === currentStep
  const needCompound =
    currentStep === LAB_STEP.SETUP && !sessionReady

  return (
    <div className="no-print mx-auto flex max-w-6xl justify-between gap-4 border-t border-slate-200 bg-white/80 px-4 pb-8 pt-4">
      <button
        type="button"
        disabled={atStart}
        onClick={prevStep}
        className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium shadow-sm disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
        Previous station
      </button>
      <span className="self-center text-center font-mono text-xs text-slate-500 md:text-sm">
        {needCompound ? (
          'Select a compound to continue'
        ) : (
          <>
            Station {workflowPosition} / {workflowTotal}
          </>
        )}
      </span>
      <button
        type="button"
        disabled={atEnd || needCompound}
        onClick={nextStep}
        className="flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm font-medium text-white shadow-md disabled:opacity-40"
      >
        Next station
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  )
}