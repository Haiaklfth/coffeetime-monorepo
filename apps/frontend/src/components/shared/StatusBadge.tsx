import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '../../lib/formatters'
import type { OrderStatus, PaymentStatus } from '../../types'
import { Badge, type BadgeVariant } from '../ui'

const orderVariantMap: Record<OrderStatus, BadgeVariant> = {
  PENDING_PAYMENT: 'warning',
  PAID: 'info',
  PROCESSING: 'info',
  READY_TO_SHIP: 'primary',
  SHIPPING: 'primary',
  COMPLETED: 'success',
  CANCELLED: 'danger',
}

const paymentVariantMap: Record<PaymentStatus, BadgeVariant> = {
  PENDING: 'warning',
  WAITING_VERIFICATION: 'warning',
  VERIFIED: 'success',
  REJECTED: 'danger',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={orderVariantMap[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant={paymentVariantMap[status]}>
      {PAYMENT_STATUS_LABEL[status]}
    </Badge>
  )
}
