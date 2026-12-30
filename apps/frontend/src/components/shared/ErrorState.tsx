import { AlertCircle } from 'lucide-react'
import { Button, Card } from '../ui'

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 border-danger-text/30 bg-danger-bg/40 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-bg text-danger-text">
        <AlertCircle className="h-6 w-6" />
      </div>
      <div className="flex max-w-md flex-col gap-1">
        <h2 className="text-lg font-semibold text-text-primary">
          Gagal Memuat Data
        </h2>
        <p className="text-sm text-text-secondary">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Coba Lagi
        </Button>
      )}
    </Card>
  )
}
