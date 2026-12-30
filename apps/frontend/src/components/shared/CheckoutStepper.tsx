import { Check } from 'lucide-react'

export type CheckoutStep = 1 | 2 | 3 | 4

const STEPS: Array<{ step: CheckoutStep; label: string }> = [
  { step: 1, label: 'Data & Alamat' },
  { step: 2, label: 'Pengiriman' },
  { step: 3, label: 'Pembayaran' },
  { step: 4, label: 'Ringkasan' },
]

interface CheckoutStepperProps {
  currentStep: CheckoutStep
  onStepClick?: (step: CheckoutStep) => void
}

export function CheckoutStepper({
  currentStep,
  onStepClick,
}: CheckoutStepperProps) {
  return (
    <nav
      aria-label="Tahapan checkout"
      className="rounded-[14px] border border-border bg-surface px-4 py-4 sm:px-8"
    >
      <ol className="flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
        {STEPS.map(({ step, label }) => {
          const isCompleted = step < currentStep
          const isActive = step === currentStep
          const clickable = Boolean(onStepClick && isCompleted)

          return (
            <li key={step} className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick?.(step)}
                className={`inline-flex items-center gap-2.5 text-left ${
                  clickable ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isCompleted
                      ? 'bg-[#2e8540] text-white'
                      : isActive
                        ? 'bg-primary text-white'
                        : 'bg-[#d8cfc4] text-text-secondary'
                  }`}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : step}
                </span>
                <span
                  className={`text-sm whitespace-nowrap ${
                    isCompleted
                      ? 'font-medium text-[#2e8540]'
                      : isActive
                        ? 'font-bold text-text-primary'
                        : 'font-normal text-text-secondary'
                  }`}
                >
                  {label}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
