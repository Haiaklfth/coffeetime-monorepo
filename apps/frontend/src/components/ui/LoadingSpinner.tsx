export function LoadingSpinner({ label = 'Memuat...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-8 text-sm font-medium text-text-secondary">
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  )
}
