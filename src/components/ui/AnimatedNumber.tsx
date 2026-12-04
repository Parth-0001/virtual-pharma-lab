import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'

export function AnimatedNumber({
  value,
  decimals = 2,
  suffix = '',
}: {
  value: number
  decimals?: number
  suffix?: string
}) {
  const safe = Number.isFinite(value) ? value : 0
  const spring = useSpring(safe, { stiffness: 120, damping: 20 })
  const display = useTransform(spring, (v) => {
    const n = Number.isFinite(v) ? v : 0
    return `${n.toFixed(decimals)}${suffix}`
  })

  useEffect(() => {
    spring.set(Number.isFinite(value) ? value : 0)
  }, [value, spring])

  return <motion.span className="tabular-nums">{display}</motion.span>
}