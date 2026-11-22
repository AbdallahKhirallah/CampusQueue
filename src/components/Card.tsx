import type { ReactNode } from 'react'

/** Warm off-white rounded panel used for Time Breakdown, AI prediction, Bus Stops… */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-card px-5 py-4 ${className}`}>{children}</section>
}
