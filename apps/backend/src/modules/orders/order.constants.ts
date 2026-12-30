export const SHIPPING_OPTIONS = {
  JNE_EXPRESS: {
    code: 'JNE_EXPRESS',
    courier: 'JNE',
    service: 'Express',
    label: 'JNE - Express',
    estimatedDays: 'Estimasi 1-2 hari kerja',
    cost: 22000,
  },
  JNE_REGULAR: {
    code: 'JNE_REGULAR',
    courier: 'JNE',
    service: 'Regular',
    label: 'JNE - Regular',
    estimatedDays: 'Estimasi 2-4 hari kerja',
    cost: 12000,
  },
  SICEPAT_REGULAR: {
    code: 'SICEPAT_REGULAR',
    courier: 'SiCepat',
    service: 'Regular',
    label: 'SiCepat - Regular',
    estimatedDays: 'Estimasi 2-3 hari kerja',
    cost: 11000,
  },
} as const;

export type ShippingOptionCode = keyof typeof SHIPPING_OPTIONS;

export const SHIPPING_OPTIONS_LIST = Object.values(SHIPPING_OPTIONS);

export function isValidShippingOptionCode(value: unknown): value is ShippingOptionCode {
  return typeof value === 'string' && value in SHIPPING_OPTIONS;
}
