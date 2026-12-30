import { ALLOWED_WEIGHT_GRAMS } from '../../types'
import { Input } from '../ui'

export interface VariantDraft {
  weightGram: number
  enabled: boolean
  price: string
  stock: string
  isActive: boolean
}

export function createDefaultVariantDrafts(): VariantDraft[] {
  return ALLOWED_WEIGHT_GRAMS.map((weightGram) => ({
    weightGram,
    enabled: weightGram === 200,
    price: '',
    stock: '0',
    isActive: true,
  }))
}

interface VariantFieldsEditorProps {
  drafts: VariantDraft[]
  onChange: (next: VariantDraft[]) => void
}

export function VariantFieldsEditor({
  drafts,
  onChange,
}: VariantFieldsEditorProps) {
  const updateDraft = (weightGram: number, patch: Partial<VariantDraft>) => {
    onChange(
      drafts.map((d) =>
        d.weightGram === weightGram ? { ...d, ...patch } : d,
      ),
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-text-primary">
        Varian Gramasi (200g / 500g / 1000g) *
      </p>
      <div className="flex flex-col gap-3">
        {drafts.map((draft) => (
          <div
            key={draft.weightGram}
            className={`rounded-[12px] border p-4 transition-colors ${
              draft.enabled
                ? 'border-primary/40 bg-bg-alt/60'
                : 'border-border bg-surface opacity-75'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-text-primary">
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  onChange={(e) =>
                    updateDraft(draft.weightGram, { enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-primary"
                />
                <span>{draft.weightGram}g</span>
              </label>

              {draft.enabled && (
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
                  <input
                    type="checkbox"
                    checked={draft.isActive}
                    onChange={(e) =>
                      updateDraft(draft.weightGram, {
                        isActive: e.target.checked,
                      })
                    }
                    className="h-3.5 w-3.5 accent-primary"
                  />
                  <span>{draft.isActive ? 'Aktif' : 'Nonaktif'}</span>
                </label>
              )}
            </div>

            {draft.enabled && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Input
                  label={`Harga ${draft.weightGram}g (Rp)`}
                  type="number"
                  min={0}
                  step={1}
                  placeholder="Contoh: 85000"
                  value={draft.price}
                  onChange={(e) =>
                    updateDraft(draft.weightGram, { price: e.target.value })
                  }
                  className="h-10 text-sm"
                />
                <Input
                  label={`Stok ${draft.weightGram}g`}
                  type="number"
                  min={0}
                  step={1}
                  value={draft.stock}
                  onChange={(e) =>
                    updateDraft(draft.weightGram, { stock: e.target.value })
                  }
                  className="h-10 text-sm"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function validateAndBuildVariants(drafts: VariantDraft[]): {
  variants?: Array<{
    weightGram: number
    price: number
    stock: number
    isActive: boolean
  }>
  error?: string
} {
  const enabled = drafts.filter((d) => d.enabled)
  if (enabled.length === 0) {
    return { error: 'Minimal satu varian gramasi harus diaktifkan.' }
  }
  const variants: Array<{
    weightGram: number
    price: number
    stock: number
    isActive: boolean
  }> = []

  for (const d of enabled) {
    if (d.price.trim() === '') {
      return { error: `Harga untuk varian ${d.weightGram}g wajib diisi.` }
    }
    const price = Number(d.price)
    const stock = Number(d.stock)
    if (!Number.isInteger(price) || price < 0) {
      return {
        error: `Harga varian ${d.weightGram}g harus bilangan bulat tidak negatif.`,
      }
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return {
        error: `Stok varian ${d.weightGram}g harus bilangan bulat tidak negatif.`,
      }
    }
    variants.push({
      weightGram: d.weightGram,
      price,
      stock,
      isActive: d.isActive,
    })
  }

  return { variants }
}
