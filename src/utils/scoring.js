import { SCORE_WEIGHTS } from '../lib/constants'

/**
 * Parse the structured scoring response into a normalized score object.
 */
export function parseScoreResponse(raw) {
  if (!raw) return null

  return {
    overall_score: Math.round(
      raw.keyword_score * SCORE_WEIGHTS.keyword +
      raw.experience_score * SCORE_WEIGHTS.experience +
      raw.contextual_score * SCORE_WEIGHTS.contextual
    ),
    keyword_score: raw.keyword_score,
    experience_score: raw.experience_score,
    contextual_score: raw.contextual_score,
    matched_skills: raw.matched_skills || [],
    missing_skills: raw.missing_skills || [],
    experience_notes: raw.experience_notes || '',
    contextual_notes: raw.contextual_notes || '',
    tailoring_suggestions: raw.tailoring_suggestions || [],
    soc_code: raw.soc_code || null,
    soc_title: raw.soc_title || null,
  }
}

/**
 * Build the scoring prompt for the LLM.
 */
export function buildScoringPrompt(resumeText, jobDescription, onetData = null) {
  const onetContext = onetData
    ? `\n\nO*NET Data for this role (SOC: ${onetData.code} — ${onetData.title}):\n` +
      `Key Tasks: ${onetData.tasks?.slice(0, 8).join('; ')}\n` +
      `Technology Skills: ${onetData.techSkills?.slice(0, 15).join(', ')}\n` +
      `Outlook: ${onetData.outlook || 'N/A'}`
    : ''

  return `You are an expert job application analyst. Score how well this resume matches the job description.

JOB DESCRIPTION:
${jobDescription}
${onetContext}

RESUME:
${resumeText}

Analyze the match and respond with ONLY valid JSON (no markdown, no code fences):

{
  "soc_code": "The O*NET SOC code that best matches this job (e.g., '15-1254.00')",
  "soc_title": "The standard occupation title",
  "keyword_score": <0-100 integer — hard skills, technologies, and certifications match>,
  "experience_score": <0-100 integer — years of experience and seniority alignment>,
  "contextual_score": <0-100 integer — impact/achievement relevance to job needs>,
  "matched_skills": ["skill1", "skill2", ...],
  "missing_skills": ["skill1", "skill2", ...],
  "experience_notes": "Brief explanation of experience alignment",
  "contextual_notes": "Brief explanation of contextual fit",
  "tailoring_suggestions": [
    "Specific actionable suggestion to improve this resume for this role",
    "Another suggestion",
    "Another suggestion"
  ]
}`
}

/**
 * Get a color for a score value.
 */
export function getScoreColor(score) {
  if (score >= 80) return '#10B981'
  if (score >= 60) return '#F59E0B'
  if (score >= 40) return '#F97316'
  return '#EF4444'
}

/**
 * Get a label for a score value.
 */
export function getScoreLabel(score) {
  if (score >= 80) return 'Strong Match'
  if (score >= 60) return 'Good Match'
  if (score >= 40) return 'Moderate Match'
  return 'Weak Match'
}
