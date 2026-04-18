export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { soc } = req.query
  if (!soc) {
    return res.status(400).json({ error: 'soc parameter is required' })
  }

  try {
    const username = process.env.ONET_USERNAME
    const password = process.env.ONET_PASSWORD

    if (!username) {
      return res.status(200).json({
        code: soc,
        title: 'Unknown',
        tasks: [],
        techSkills: [],
        note: 'O*NET credentials not configured.',
      })
    }

    const auth = Buffer.from(`${username}:${password}`).toString('base64')
    const headers = {
      Authorization: `Basic ${auth}`,
      Accept: 'application/json',
    }

    const [tasksRes, techRes, summaryRes] = await Promise.all([
      fetch(`https://services.onetcenter.org/ws/online/occupations/${soc}/summary/tasks`, { headers }),
      fetch(`https://services.onetcenter.org/ws/online/occupations/${soc}/summary/technology_skills`, { headers }),
      fetch(`https://services.onetcenter.org/ws/online/occupations/${soc}/summary`, { headers }),
    ])

    const tasksData = tasksRes.ok ? await tasksRes.json() : {}
    const techData = techRes.ok ? await techRes.json() : {}
    const summaryData = summaryRes.ok ? await summaryRes.json() : {}

    return res.status(200).json({
      code: soc,
      title: summaryData.title || 'Unknown',
      description: summaryData.description || '',
      tasks: (tasksData.task || []).map((t) => t.name),
      techSkills: (techData.category || []).flatMap((c) =>
        (c.example || []).map((e) => e.name)
      ),
      outlook: summaryData.outlook?.description || null,
      brightOutlook: summaryData.bright_outlook || false,
    })
  } catch (error) {
    console.error('O*NET details error:', error)
    return res.status(500).json({ error: 'O*NET details failed' })
  }
}
