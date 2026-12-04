import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { LabEnvironment } from './components/layout/LabEnvironment'
import { Header } from './components/layout/Header'
import { StepNav } from './components/layout/StepNav'
import { StepProgress } from './components/layout/StepProgress'
import { LabStation } from './components/lab/LabStation'
import { StepSetup } from './components/steps/StepSetup'
import { SafetyWarning } from './components/ui/SafetyBanner'
import { useActiveLabSession } from './hooks/useActiveLabSession'
import { useExperimentStore } from './store/experimentStore'

const StepAnimalWeights = lazy(() =>
  import('./components/steps/StepAnimalWeights').then((m) => ({
    default: m.StepAnimalWeights,
  })),
)
const StepDoseCalc = lazy(() =>
  import('./components/steps/StepDoseCalc').then((m) => ({
    default: m.StepDoseCalc,
  })),
)
const StepTablet = lazy(() =>
  import('./components/steps/StepTablet').then((m) => ({
    default: m.StepTablet,
  })),
)
const StepPowder = lazy(() =>
  import('./components/steps/StepPowder').then((m) => ({
    default: m.StepPowder,
  })),
)
const StepPrepareSolution = lazy(() =>
  import('./components/steps/StepPrepareSolution').then((m) => ({
    default: m.StepPrepareSolution,
  })),
)
const StepOralSolutionPerRat = lazy(() =>
  import('./components/steps/StepOralSolutionPerRat').then((m) => ({
    default: m.StepOralSolutionPerRat,
  })),
)
const StepDilution = lazy(() =>
  import('./components/steps/StepDilution').then((m) => ({
    default: m.StepDilution,
  })),
)
const StepAdminVolume = lazy(() =>
  import('./components/steps/StepAdminVolume').then((m) => ({
    default: m.StepAdminVolume,
  })),
)
const StepObservations = lazy(() =>
  import('./components/steps/StepObservations').then((m) => ({
    default: m.StepObservations,
  })),
)
const StepSummary = lazy(() =>
  import('./components/steps/StepSummary').then((m) => ({
    default: m.StepSummary,
  })),
)

const steps = [
  StepSetup,
  StepAnimalWeights,
  StepDoseCalc,
  StepTablet,
  StepPowder,
  StepPrepareSolution,
  StepOralSolutionPerRat,
  StepDilution,
  StepAdminVolume,
  StepObservations,
  StepSummary,
]

function StepFallback() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center font-mono text-sm text-slate-500">
      Preparing station…
    </div>
  )
}

function AppContent() {
  const currentStep = useExperimentStore((s) => s.currentStep)
  const { stepLabel, stationSubtitle, workflowSteps } = useActiveLabSession()
  const StepComponent = steps[currentStep] ?? StepSetup
  const lazyLoaded = currentStep > 0
  const stationNum = workflowSteps.indexOf(currentStep) + 1

  return (
    <LabEnvironment>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 text-left">
        <LabStation
          station={`Station ${stationNum > 0 ? stationNum : '—'}`}
          title={stepLabel}
          subtitle={stationSubtitle}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              {lazyLoaded ? (
                <Suspense fallback={<StepFallback />}>
                  <StepComponent />
                </Suspense>
              ) : (
                <StepComponent />
              )}
            </motion.div>
          </AnimatePresence>
        </LabStation>
      </main>
    </LabEnvironment>
  )
}

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#eef1f4]">
      <Header />
      <StepProgress />
      <SafetyWarning
        title="Educational simulator only"
        className="mx-auto mb-0 mt-4 max-w-6xl px-4"
      >
        Learning tool only — follow your institutional animal ethics and
        formulation protocols.
      </SafetyWarning>
      <AppContent />
      <StepNav />
    </div>
  )
}

export default App