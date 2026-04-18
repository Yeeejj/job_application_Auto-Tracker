export const APPLICATION_STATUSES = [
  { value: 'bookmarked', label: 'Bookmarked', color: '#6B7280' },
  { value: 'applied', label: 'Applied', color: '#3B82F6' },
  { value: 'screening', label: 'Screening', color: '#8B5CF6' },
  { value: 'interviewing', label: 'Interviewing', color: '#F59E0B' },
  { value: 'offer', label: 'Offer', color: '#10B981' },
  { value: 'rejected', label: 'Rejected', color: '#EF4444' },
  { value: 'withdrawn', label: 'Withdrawn', color: '#9CA3AF' },
]

export const STATUS_MAP = Object.fromEntries(
  APPLICATION_STATUSES.map((s) => [s.value, s])
)

export const SCORE_WEIGHTS = {
  keyword: 0.4,
  experience: 0.4,
  contextual: 0.2,
}

export const FREE_TIER_LIMIT = 10
export const PRO_PRICE_MONTHLY = 8

export const ONET_BASE_URL = 'https://services.onetcenter.org/ws'
export const BLS_BASE_URL = 'https://api.bls.gov/publicAPI/v2'
