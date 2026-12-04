import type { ReactNode } from 'react'

export function LabEnvironment({ children }: { children: ReactNode }) {
  return (
    <div className="lab-floor relative min-h-[50vh] flex-1">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #cbd5e1 1px, transparent 1px),
            linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)
          `,
          backgroundSize: '32px 32px',
        }}
        aria-hidden
      />
      <div className="relative">{children}</div>
    </div>
  )
}