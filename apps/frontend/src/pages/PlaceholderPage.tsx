import { Badge, Card } from '../components/ui'

interface PlaceholderPageProps {
  title: string
  description: string
  route: string
}

export function PlaceholderPage({
  title,
  description,
  route,
}: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Card className="flex flex-col items-start gap-4 p-8">
        <Badge variant="primary">Fondasi Siap</Badge>
        <h1 className="text-3xl font-bold text-text-primary">{title}</h1>
        <p className="text-base text-text-secondary">{description}</p>
        <p className="rounded-[var(--radius-sm)] bg-surface-warm px-3 py-1.5 font-mono text-xs text-primary">
          Route: {route}
        </p>
      </Card>
    </div>
  )
}
