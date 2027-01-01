import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number | null | undefined
  reviewCount?: number
  showCount?: boolean
  size?: 'sm' | 'md'
}

export function StarRating({
  rating,
  reviewCount = 0,
  showCount = false,
  size = 'sm',
}: StarRatingProps) {
  if (rating === null || rating === undefined || reviewCount === 0) {
    return (
      <span className="text-xs font-medium text-text-secondary">
        Belum ada ulasan
      </span>
    )
  }

  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
  const textSize = size === 'sm' ? 'text-[14px]' : 'text-[15px]'

  return (
    <span className={`inline-flex items-center gap-1 font-mono font-medium text-primary ${textSize}`}>
      <Star className={`${iconSize} fill-primary text-primary`} />
      <span>{rating.toFixed(1)}</span>
      {showCount && (
        <span className="text-text-secondary">· {reviewCount} ulasan</span>
      )}
    </span>
  )
}
