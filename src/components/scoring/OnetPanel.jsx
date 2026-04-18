import { useEffect, useState } from 'react'
import { Globe, TrendingUp, Cpu, Briefcase } from 'lucide-react'
import { getOccupationDetails, getBLSOutlook } from '../../utils/onet'

export default function OnetPanel({ socCode, socTitle }) {
  const [onetData, setOnetData] = useState(null)
  const [blsData, setBlsData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const [onet, bls] = await Promise.all([
        getOccupationDetails(socCode),
        getBLSOutlook(socCode),
      ])
      setOnetData(onet)
      setBlsData(bls)
      setLoading(false)
    }
    fetchData()
  }, [socCode])

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 24 }}>
        <div className="spinner" style={{ margin: '0 auto' }} />
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Loading O*NET data...</p>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 style={styles.title}>
        <Globe size={16} color="var(--accent)" /> O*NET Intelligence
      </h3>

      <div style={styles.socBadge}>
        <span style={styles.socCode}>{socCode}</span>
        <span style={styles.socTitle}>{socTitle || onetData?.title}</span>
      </div>

      {onetData?.description && (
        <p style={styles.description}>{onetData.description}</p>
      )}

      {/* BLS Outlook */}
      {blsData?.available && (
        <div style={styles.blsBox}>
          <TrendingUp size={14} color="var(--success)" />
          <div>
            <p style={{ fontSize: 12, fontWeight: 600 }}>Median Pay: ${Number(blsData.medianPay).toLocaleString()}</p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{blsData.period} {blsData.year}</p>
          </div>
        </div>
      )}

      {onetData?.brightOutlook && (
        <div style={{ ...styles.blsBox, borderColor: 'rgba(16,185,129,0.3)' }}>
          <span style={{ fontSize: 14 }}>*</span>
          <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 500 }}>
            Bright Outlook — High growth projected
          </span>
        </div>
      )}

      {/* Key Tasks */}
      {onetData?.tasks?.length > 0 && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}><Briefcase size={13} /> Key Tasks</h4>
          <ul style={styles.taskList}>
            {onetData.tasks.slice(0, 5).map((task, i) => (
              <li key={i} style={styles.taskItem}>{task}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Tech Skills */}
      {onetData?.techSkills?.length > 0 && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}><Cpu size={13} /> Technology Skills</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {onetData.techSkills.slice(0, 10).map((skill) => (
              <span
                key={skill}
                className="badge"
                style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)', fontSize: 11 }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  title: {
    fontSize: 14,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  socBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  socCode: {
    fontSize: 11,
    fontFamily: 'monospace',
    background: 'var(--accent-muted)',
    color: 'var(--accent)',
    padding: '2px 8px',
    borderRadius: 4,
  },
  socTitle: {
    fontSize: 13,
    fontWeight: 500,
    color: 'var(--text-secondary)',
  },
  description: {
    fontSize: 12,
    color: 'var(--text-muted)',
    lineHeight: 1.5,
    marginBottom: 12,
  },
  blsBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 10px',
    background: 'var(--bg-primary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    marginBottom: 10,
  },
  section: {
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  taskList: {
    listStyle: 'none',
    padding: 0,
  },
  taskItem: {
    fontSize: 12,
    color: 'var(--text-muted)',
    padding: '4px 0',
    borderBottom: '1px solid var(--border)',
    lineHeight: 1.4,
  },
}
