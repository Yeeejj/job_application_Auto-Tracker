export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { keyword } = req.query
  if (!keyword) {
    return res.status(400).json({ error: 'keyword parameter is required' })
  }

  try {
    const username = process.env.ONET_USERNAME
    const password = process.env.ONET_PASSWORD

    if (!username) {
      return res.status(200).json({
        occupations: [],
        note: 'O*NET credentials not configured. Set ONET_USERNAME and ONET_PASSWORD.',
      })
    }

    const auth = Buffer.from(`${username}:${password}`).toString('base64')
    const url = `https://services.onetcenter.org/ws/online/search?keyword=${encodeURIComponent(keyword)}&end=5`

    const response = await fetch(url, {
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`O*NET API returned ${response.status}`)
    }

    const data = await response.json()
    const occupations = (data.occupation || []).map((occ) => ({
      code: occ.code,
      title: occ.title,
      relevance: occ.relevance_score,
    }))

    return res.status(200).json({ occupations })
  } catch (error) {
    console.error('O*NET search error:', error)
    return res.status(500).json({ error: 'O*NET search failed' })
  }
}
