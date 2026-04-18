import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { STATUS_MAP } from '../../lib/constants'
import { getScoreColor } from '../../utils/scoring'

export default function RecentApplications({ applications }) {
  const navigate = useNavigate()

  if (!applications?.length) {
    return (
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
        No applications yet
      </p>
    )
  }

  return (
    <div style={styles.list}>
      {applications.map((app) => {
        const status = STATUS_MAP[app.status]
        const score = app.scores?.overall_score
        return (
          <div
            key={app.id}
            style={styles.item}
            onClick={() => navigate(`/applications/${app.id}`)}
          >
            <div style={styles.itemLeft}>
              <p style={styles.company}>{app.company}</p>
              <p style={styles.role}>{app.job_title}</p>
            </div>
            <div style={styles.itemRight}>
              {score != null && (
                <span style={{ ...styles.score, color: getScoreColor(score) }}>
                  {score}
                </span>
              )}
              <span
                className="badge"
                style={{
                  background: `${status?.color}20`,
                  color: status?.color,
                }}
              >
                {status?.label}
              </span>
              <span style={styles.date}>
                {format(new Date(app.applied_date), 'MMM d')}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const styles = {
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 8px',
    borderRadius: 'var(--radius)',
    cursor: 'pointer',
    transition: 'background 0.15s',
  },
  itemLeft: {
    minWidth: 0,
  },
  company: {
    fontSize: 14,
    fontWeight: 600,
  },
  role: {
    fontSize: 12,
    color: 'var(--text-muted)',
    marginTop: 2,
  },
  itemRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
  },
  score: {
    fontSize: 16,
    fontWeight: 700,
  },
  date: {
    fontSize: 12,
    color: 'var(--text-muted)',
  },
}
