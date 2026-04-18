import Anthropic from '@anthropic-ai/sdk'
import { buildScoringPrompt, parseScoreResponse } from '../src/utils/scoring.js'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { resumeText, jobDescription, onetData } = req.body

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: 'resumeText and jobDescription are required' })
    }

    const prompt = buildScoringPrompt(resumeText, jobDescription, onetData)

    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = message.content[0].text
    const raw = JSON.parse(text)
    const score = parseScoreResponse(raw)

    return res.status(200).json(score)
  } catch (error) {
    console.error('Scoring error:', error)
    return res.status(500).json({ error: 'Failed to score application' })
  }
}
