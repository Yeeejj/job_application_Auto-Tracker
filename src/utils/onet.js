import { ONET_BASE_URL, BLS_BASE_URL } from '../lib/constants'

/**
 * Search O*NET for occupations matching a keyword.
 * Uses the /api/onet proxy in production (Vercel function) or direct in dev.
 */
export async function searchOccupations(keyword) {
  try {
    const res = await fetch(`/api/onet/search?keyword=${encodeURIComponent(keyword)}`)
    if (!res.ok) throw new Error('O*NET search failed')
    return await res.json()
  } catch {
    return { occupations: [] }
  }
}

/**
 * Get detailed O*NET data for a specific SOC code.
 */
export async function getOccupationDetails(socCode) {
  try {
    const res = await fetch(`/api/onet/details?soc=${encodeURIComponent(socCode)}`)
    if (!res.ok) throw new Error('O*NET details failed')
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Get BLS employment outlook for a SOC code.
 */
export async function getBLSOutlook(socCode) {
  try {
    const blsCode = socCode.replace('.', '').slice(0, 7)
    const res = await fetch(`/api/bls/outlook?soc=${encodeURIComponent(blsCode)}`)
    if (!res.ok) throw new Error('BLS lookup failed')
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Normalize a job title via the scoring endpoint.
 * Returns {soc_code, soc_title}.
 */
export async function normalizeJobTitle(jobTitle) {
  try {
    const results = await searchOccupations(jobTitle)
    if (results.occupations?.length > 0) {
      return {
        soc_code: results.occupations[0].code,
        soc_title: results.occupations[0].title,
      }
    }
    return null
  } catch {
    return null
  }
}
