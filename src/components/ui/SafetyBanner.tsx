import { AlertTriangle, ShieldAlert } from 'lucide-react'

export function SafetyWarning({
  title,
  children,
  variant = 'warning',
  className = '',
}: {
  title: string
  children: React.ReactNode
  variant?: 'warning' | 'critical'
  className?: string
}) {
  const Icon = variant === 'critical' ? ShieldAlert : AlertTriangle
  return (
    <div
      className={`flex gap-3 rounded-lg border p-4 text-left text-sm ${className} ${
        variant === 'critical'
          ? 'border-warn bg-red-50 text-red-900'
          : 'border-orange-300 bg-orange-50 text-orange-950'
      }`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-warn" aria-hidden />
      <div>
        <p className="font-semibold">{title}</p>
        <div className="mt-1 opacity-90">{children}</div>
      </div>
    </div>
  )
}