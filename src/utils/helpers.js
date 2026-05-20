export function formatRelativeTime(dateString) {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now - date
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffWeek = Math.floor(diffDay / 7)
  const diffMonth = Math.floor(diffDay / 30)

  if (diffSec < 60) return 'just now'
  if (diffMin < 60) return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`
  if (diffHour < 24) return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`
  if (diffDay < 7) return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`
  if (diffWeek < 4) return `${diffWeek} week${diffWeek !== 1 ? 's' : ''} ago`
  return `${diffMonth} month${diffMonth !== 1 ? 's' : ''} ago`
}

export function formatSalary(min, max) {
  if ((min == null || min === '') && (max == null || max === '')) return 'Salary not disclosed'
  const fmt = (v) => `$${Math.round(v / 1000)}k`
  if (min != null && min !== '' && (max == null || max === '')) return fmt(min) + '+'
  if ((min == null || min === '') && max != null && max !== '') return 'Up to ' + fmt(max)
  return `${fmt(min)} – ${fmt(max)}`
}

export function getCompanyColor(companyName) {
  const pairs = [
    { bg: '#DBEAFE', text: '#1E40AF' },
    { bg: '#EAF3DE', text: '#3B6D11' },
    { bg: '#FEF3C7', text: '#92400E' },
    { bg: '#FCE7F3', text: '#9D174D' },
    { bg: '#EDE9FE', text: '#5B21B6' },
    { bg: '#CCFBF1', text: '#0F766E' },
    { bg: '#FFE4E6', text: '#9F1239' },
    { bg: '#FEF9C3', text: '#854D0E' },
  ]
  const name = companyName || 'Company'
  let sum = 0
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i)
  return pairs[sum % 8]
}

export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}
