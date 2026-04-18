import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { resumeText, jobDescription, bulletPoints } = req.body

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: 'resumeText and jobDescription are required' })
    }

    const prompt = `You are an expert resume writer. Rewrite the following resume bullet points to better match this specific job description. Keep the same truthful accomplishments but reframe them using keywords and priorities from the JD.

JOB DESCRIPTION:
${jobDescription}

CURRENT RESUME BULLET POINTS:
${bulletPoints || resumeText}

Respond with ONLY valid JSON (no markdown, no code fences):
{
  "tailored_bullets": [
    "Rewritten bullet point 1",
    "Rewritten bullet point 2"
  ],
  "cover_letter_hook": "A compelling 2-sentence opening for a cover letter tailored to this role",
  "keywords_added": ["keyword1", "keyword2"]
}`

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = message.content[0].text
    const result = JSON.parse(text)

    return res.status(200).json(result)
  } catch (error) {
    console.error('Tailoring error:', error)
    return res.status(500).json({ error: 'Failed to tailor resume' })
  }
}
