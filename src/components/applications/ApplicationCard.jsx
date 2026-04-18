import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { Building2, MapPin, Calendar, ChevronRight } from 'lucide-react'
import { STATUS_MAP } from '../../lib/constants'
import { getScoreColor, getScoreLabel } from '../../utils/scoring'

export default function ApplicationCard({ application }) {
  const navigate = useNavigate()
  const status = STATUS_MAP[application.status]
  const score = application.scores?.overall_score

  return (
    <div
      className="card"
      style={styles.card}
      onClick={() => navigate(`/applications/${application.id}`)}
    >
      <div style={styles.left}>
        <div style={styles.companyIcon}>
          <Building2 size={20} color="var(--text-muted)" />
        </div>
        <div style={styles.info}>
          <div style={styles.topRow}>
            <h3 style={styles.title}>{application.job_title}</h3>
            <span
              className="badge"
              style={{
                background: `${status?.color}20`,
                color: status?.color,
              }}
            >
              {status?.label}
            </span>
          </div>
          <div style={styles.meta}>
            <span style={styles.metaItem}>
              <Building2 size={13} /> {application.company}
            </span>
            {application.location && (
              <span style={styles.metaItem}>
                <MapPin size={13} /> {application.location}
              </span>
            )}
            <span style={styles.metaItem}>
              <Calendar size={13} /> {format(new Date(application.applied_date), 'MMM d, yyyy')}
            </span>
          </div>
        </div>
      </div>

      <div style={styles.right}>
        {score != null && (
          <div style={styles.scoreBlock}>
            <span style={{ ...styles.scoreNum, color: getScoreColor(score) }}>{score}</span>
            <span style={styles.scoreLabel}>{getScoreLabel(score)}</span>
          </div>
        )}
        <ChevronRight size={18} color="var(--text-muted)" />
      </div>
    </div>
  )
}

const styles = {
  card: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    padding: '16px 20px',
    transition: 'border-color 0.15s, background 0.15s',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    minWidth: 0,
    flex: 1,
  },
  companyIcon: {
    width: 44,
    height: 44,
    borderRadius: 'var(--radius)',
    background: 'var(--bg-hover)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  info: {
    minWidth: 0,
  },
  topRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: 600,
  },
  meta: {
    display: 'flex',
    gap: 16,
    flexWrap: 'wrap',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    flexShrink: 0,
  },
  scoreBlock: {
    textAlign: 'right',
  },
  scoreNum: {
    fontSize: 22,
    fontWeight: 700,
    display: 'block',
    lineHeight: 1,
  },
  scoreLabel: {
    fontSize: 11,
    color: 'var(--text-muted)',
  },
}
