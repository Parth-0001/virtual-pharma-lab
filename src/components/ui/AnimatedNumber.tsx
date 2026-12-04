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
  const spring = useSpring(value, { stiffness: 120, damping: 20 })
  const display = useTransform(spring, (v) => `${v.toFixed(decimals)}${suffix}`)

  useEffect(() => {
    spring.set(value)
  }, [value, spring])

  return <motion.span className="tabular-nums">{display}</motion.span>
}