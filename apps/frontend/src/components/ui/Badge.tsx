import type { ReactNode } from 'react'

export type BadgeVariant = 'default' | 'primary' | 'warning' | 'success' | 'danger' | 'info'

export interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-surface-warm text-text-secondary border-border',
  primary: 'bg-surface-warm text-primary border-border',
  warning: 'bg-warning-bg text-warning-text border-transparent',
  success: 'bg-success-bg text-success-text border-transparent',
  danger: 'bg-danger-bg text-danger-text border-transparent',
  info: 'bg-info-bg text-info-text border-transparent',
}

export function Badge({
  variant = 'default',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-semibold ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
