import type { ReactNode } from 'react'
import { Card } from '../ui'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 px-6 py-14 text-center">
      {icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-warm text-primary">
          {icon}
        </div>
      )}
      <div className="flex max-w-md flex-col gap-1.5">
        <h2 className="text-xl font-semibold text-text-primary">{title}</h2>
        <p className="text-sm text-text-secondary">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </Card>
  )
}
