import { useState, useCallback } from 'react'
import { useApplicationStore } from '../store/applicationStore'

export function useScore() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const { saveScore } = useApplicationStore()

  const scoreApplication = useCallback(async (applicationId, resumeText, jobDescription) => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, jobDescription }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Scoring failed')
      }

      const scoreData = await res.json()
      await saveScore(applicationId, scoreData)
      return scoreData
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [saveScore])

  const tailorResume = useCallback(async (resumeText, jobDescription) => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, jobDescription }),
      })

      if (!res.ok) throw new Error('Tailoring failed')
      return await res.json()
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return { scoreApplication, tailorResume, loading, error }
}
