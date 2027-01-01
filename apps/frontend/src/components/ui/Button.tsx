import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'outline' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white shadow-[var(--shadow-button)] hover:bg-primary-hover active:bg-primary-deep disabled:opacity-60',
  outline:
    'border border-primary text-primary bg-transparent hover:bg-surface-warm disabled:opacity-60',
  secondary:
    'border border-border bg-surface text-text-primary hover:bg-surface-warm disabled:opacity-60',
  ghost:
    'bg-transparent text-text-secondary hover:bg-surface-warm hover:text-primary disabled:opacity-60',
  danger:
    'bg-danger-text text-white hover:opacity-90 disabled:opacity-60',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-11 min-w-11 px-3.5 text-sm rounded-[var(--radius-sm)]',
  md: 'h-11 px-5 text-[15px] rounded-[var(--radius-md)]',
  lg: 'h-[52px] px-6 text-[16px] rounded-[var(--radius-md)]',
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-[var(--duration-normal)] ease-[var(--ease-standard)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:active:scale-100 ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
