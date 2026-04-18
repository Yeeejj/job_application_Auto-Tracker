export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { soc } = req.query
  if (!soc) {
    return res.status(400).json({ error: 'soc parameter is required' })
  }

  try {
    const apiKey = process.env.BLS_API_KEY

    const seriesId = `OEU00000000000${soc}000000004`
    const url = 'https://api.bls.gov/publicAPI/v2/timeseries/data/'

    const body = {
      seriesid: [seriesId],
      startyear: '2023',
      endyear: '2026',
    }

    if (apiKey) {
      body.registrationkey = apiKey
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      throw new Error(`BLS API returned ${response.status}`)
    }

    const data = await response.json()
    const series = data.Results?.series?.[0]

    if (!series || !series.data?.length) {
      return res.status(200).json({
        soc,
        available: false,
        note: 'No BLS data available for this occupation code.',
      })
    }

    const latestData = series.data[0]
    return res.status(200).json({
      soc,
      available: true,
      medianPay: latestData.value,
      year: latestData.year,
      period: latestData.periodName,
    })
  } catch (error) {
    console.error('BLS outlook error:', error)
    return res.status(500).json({ error: 'BLS lookup failed' })
  }
}
