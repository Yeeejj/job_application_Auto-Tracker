import {
  ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts'

export default function ScoreResponseChart({ applications }) {
  // Bucket applications by score range and compute response rate per bucket
  const buckets = [
    { range: '0-25', min: 0, max: 25 },
    { range: '26-50', min: 26, max: 50 },
    { range: '51-75', min: 51, max: 75 },
    { range: '76-100', min: 76, max: 100 },
  ]

  const respondedStatuses = new Set(['screening', 'interviewing', 'offer'])

  const data = buckets.map(({ range, min, max }) => {
    const inBucket = applications.filter((app) => {
      const score = app.scores?.overall_score || 0
      return score >= min && score <= max
    })
    const responded = inBucket.filter((app) => respondedStatuses.has(app.status))
    return {
      name: range,
      score: (min + max) / 2,
      responseRate: inBucket.length > 0
        ? Math.round((responded.length / inBucket.length) * 100)
        : 0,
      count: inBucket.length,
    }
  }).filter((d) => d.count > 0)

  if (!data.length) {
    return (
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
        Score applications to see the correlation between match score and responses
      </p>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <ScatterChart margin={{ left: 10, right: 20, bottom: 10 }}>
        <XAxis
          type="number"
          dataKey="score"
          name="Match Score"
          domain={[0, 100]}
          tick={{ fill: '#94A3B8', fontSize: 12 }}
          axisLine={{ stroke: '#334155' }}
          tickLine={false}
          label={{ value: 'Match Score', position: 'bottom', fill: '#64748B', fontSize: 12 }}
        />
        <YAxis
          type="number"
          dataKey="responseRate"
          name="Response %"
          domain={[0, 100]}
          tick={{ fill: '#94A3B8', fontSize: 12 }}
          axisLine={{ stroke: '#334155' }}
          tickLine={false}
          label={{ value: 'Response %', angle: -90, position: 'left', fill: '#64748B', fontSize: 12 }}
        />
        <Tooltip
          contentStyle={{
            background: '#1E293B',
            border: '1px solid #334155',
            borderRadius: 8,
            color: '#F8FAFC',
          }}
          formatter={(value, name) => [`${value}${name === 'Response %' ? '%' : ''}`, name]}
        />
        <Scatter data={data} fill="#6366F1" />
      </ScatterChart>
    </ResponsiveContainer>
  )
}
