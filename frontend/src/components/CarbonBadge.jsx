import { getCarbonLabel, formatCarbon, CARBON_LABELS } from '../utils/carbon'

export default function CarbonBadge({ grams, showGrams = true, size = 'sm' }) {
  const label = getCarbonLabel(grams)
  const meta  = CARBON_LABELS[label]

  const sizeClass = size === 'lg'
    ? 'text-sm px-3 py-1'
    : 'text-xs px-2 py-0.5'

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium ${meta.bg} ${meta.text} ${sizeClass}`}>
      <span>{label === 'low' ? '🌿' : label === 'medium' ? '🟡' : label === 'high' ? '🟠' : '🔴'}</span>
      <span>{meta.label}</span>
      {showGrams && <span className="opacity-70">• {formatCarbon(grams)}</span>}
    </span>
  )
}
