import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { APPLICATION_STATUSES } from '../../lib/constants'

const FUNNEL_ORDER = ['applied', 'screening', 'interviewing', 'offer', 'rejected']

export default function FunnelChart({ statusCounts }) {
  const data = FUNNEL_ORDER.map((status) => {
    const meta = APPLICATION_STATUSES.find((s) => s.value === status)
    return {
      name: meta?.label || status,
      count: statusCounts[status] || 0,
      color: meta?.color || '#6B7280',
    }
  })

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          width={90}
          tick={{ fill: '#94A3B8', fontSize: 13 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: '#1E293B',
            border: '1px solid #334155',
            borderRadius: 8,
            color: '#F8FAFC',
          }}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={24}>
          {data.map((entry, idx) => (
            <Cell key={idx} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
