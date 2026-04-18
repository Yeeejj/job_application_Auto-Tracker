/**
 * Extract text from a pasted resume or uploaded file.
 * For MVP, we handle plain text. PDF parsing is done server-side.
 */
export function extractResumeText(input) {
  if (typeof input === 'string') {
    return input.trim()
  }
  return ''
}

/**
 * Upload a resume file and get back extracted text.
 */
export async function uploadAndParseResume(file) {
  const formData = new FormData()
  formData.append('resume', file)

  const res = await fetch('/api/parse-resume', {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    throw new Error('Failed to parse resume')
  }

  const data = await res.json()
  return data.text
}

/**
 * Validate file type for resume upload.
 */
export function isValidResumeFile(file) {
  const validTypes = [
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]
  return validTypes.includes(file.type)
}
