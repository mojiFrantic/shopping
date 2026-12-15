import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'

type Tone = 'success' | 'error' | 'info'

const icons = { success: CircleCheck, error: CircleAlert, info: Info }

interface StatusProps {
  tone: Tone
  title: string
  children?: ReactNode
}

export default function Status({ tone, title, children }: StatusProps) {
  const Icon = icons[tone]
  return (
    <section className={`status status-${tone}`}>
      <span className="status-badge">
        <Icon className="status-icon" aria-hidden="true" />
      </span>
      <h1>{title}</h1>
      {children}
    </section>
  )
}
