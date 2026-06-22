export const CARBON_LABELS = {
  'low':       { color: '#4ade80', bg: 'bg-green-500/20',   text: 'text-green-400',  label: 'Low',       max: 500   },
  'medium':    { color: '#facc15', bg: 'bg-yellow-500/20',  text: 'text-yellow-400', label: 'Medium',    max: 2000  },
  'high':      { color: '#f97316', bg: 'bg-orange-500/20',  text: 'text-orange-400', label: 'High',      max: 10000 },
  'very-high': { color: '#ef4444', bg: 'bg-red-500/20',     text: 'text-red-400',    label: 'Very High', max: Infinity },
}

export const getCarbonLabel = (grams) => {
  if (grams < 500)   return 'low'
  if (grams < 2000)  return 'medium'
  if (grams < 10000) return 'high'
  return 'very-high'
}

export const formatCarbon = (grams) => {
  if (grams >= 1_000_000) return `${(grams / 1_000_000).toFixed(2)} t CO₂`
  if (grams >= 1000)      return `${(grams / 1000).toFixed(2)} kg CO₂`
  return `${grams} g CO₂`
}

export const carbonEquivalent = (grams) => {
  const km = (grams / 120).toFixed(1)        // avg car: 120g CO2/km
  const trees = (grams / 21000).toFixed(3)   // tree absorbs ~21kg/year
  return { km, trees }
}

export const ecoScoreColor = (score) => {
  if (score >= 80) return 'text-green-400'
  if (score >= 50) return 'text-yellow-400'
  if (score >= 25) return 'text-orange-400'
  return 'text-red-400'
}
