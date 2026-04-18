import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Edit3, Trash2, ExternalLink, Brain, Sparkles,
  Building2, MapPin, Calendar, DollarSign, FileText,
} from 'lucide-react'
import { format } from 'date-fns'
import { useApplicationStore } from '../store/applicationStore'
import { useAuthStore } from '../store/authStore'
import { STATUS_MAP, APPLICATION_STATUSES } from '../lib/constants'
import { getScoreColor, getScoreLabel } from '../utils/scoring'
import ApplicationModal from '../components/applications/ApplicationModal'
import ScorePanel from '../components/scoring/ScorePanel'
import TailorPanel from '../components/scoring/TailorPanel'
import OnetPanel from '../components/scoring/OnetPanel'
import toast from 'react-hot-toast'

export default function ApplicationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { applications, updateApplication, deleteApplication, fetchApplications } = useApplicationStore()
  const { isPro } = useAuthStore()
  const [showEdit, setShowEdit] = useState(false)
  const [showScore, setShowScore] = useState(false)
  const [showTailor, setShowTailor] = useState(false)

  useEffect(() => {
    if (!applications.length) fetchApplications()
  }, [applications.length, fetchApplications])

  const app = applications.find((a) => a.id === id)

  if (!app) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <div className="spinner" style={{ margin: '0 auto' }} />
      </div>
    )
  }

  const status = STATUS_MAP[app.status]
  const score = app.scores?.overall_score

  const handleDelete = async () => {
    if (!confirm('Delete this application?')) return
    await deleteApplication(app.id)
    toast.success('Application deleted')
    navigate('/applications')
  }

  const handleStatusChange = async (newStatus) => {
    await updateApplication(app.id, { status: newStatus })
    toast.success(`Status updated to ${STATUS_MAP[newStatus]?.label}`)
  }

  return (
    <div className="fade-in">
      {/* Top bar */}
      <div style={styles.topBar}>
        <button className="btn btn-ghost" onClick={() => navigate('/applications')}>
          <ArrowLeft size={16} /> Back
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowEdit(true)}>
            <Edit3 size={14} /> Edit
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{app.job_title}</h1>
          <div style={styles.meta}>
            <span style={styles.metaItem}><Building2 size={14} /> {app.company}</span>
            {app.location && <span style={styles.metaItem}><MapPin size={14} /> {app.location}</span>}
            <span style={styles.metaItem}><Calendar size={14} /> {format(new Date(app.applied_date), 'MMM d, yyyy')}</span>
            {app.salary_range && <span style={styles.metaItem}><DollarSign size={14} /> {app.salary_range}</span>}
          </div>
        </div>

        {score != null && (
          <div style={styles.scoreBadge}>
            <span style={{ fontSize: 36, fontWeight: 700, color: getScoreColor(score), lineHeight: 1 }}>{score}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{getScoreLabel(score)}</span>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="card" style={styles.statusBar}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)', marginRight: 12 }}>Status:</span>
        {APPLICATION_STATUSES.map((s) => (
          <button
            key={s.value}
            className="badge"
            onClick={() => handleStatusChange(s.value)}
            style={{
              background: app.status === s.value ? `${s.color}30` : 'transparent',
              color: app.status === s.value ? s.color : 'var(--text-muted)',
              border: app.status === s.value ? `1px solid ${s.color}50` : '1px solid transparent',
              cursor: 'pointer',
              padding: '5px 12px',
              transition: 'all 0.15s',
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Action buttons */}
      <div style={styles.actions}>
        <button className="btn btn-primary" onClick={() => setShowScore(true)}>
          <Brain size={16} /> AI Match Score
        </button>
        {isPro && (
          <button className="btn btn-secondary" onClick={() => setShowTailor(true)}>
            <Sparkles size={16} /> AI Resume Tailor
          </button>
        )}
        {app.url && (
          <a href={app.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            <ExternalLink size={16} /> View Posting
          </a>
        )}
      </div>

      {/* Content grid */}
      <div style={styles.grid}>
        <div style={styles.mainCol}>
          {/* Job Description */}
          {app.job_description && (
            <div className="card">
              <h3 style={styles.sectionTitle}><FileText size={16} /> Job Description</h3>
              <pre style={styles.jdText}>{app.job_description}</pre>
            </div>
          )}

          {/* Score details */}
          {app.scores && (
            <div className="card" style={{ marginTop: 16 }}>
              <h3 style={styles.sectionTitle}><Brain size={16} /> Score Breakdown</h3>
              <ScoreBreakdown scores={app.scores} />
            </div>
          )}

          {/* Notes */}
          {app.notes && (
            <div className="card" style={{ marginTop: 16 }}>
              <h3 style={styles.sectionTitle}>Notes</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{app.notes}</p>
            </div>
          )}
        </div>

        <div style={styles.sideCol}>
          {/* O*NET panel */}
          {app.scores?.soc_code && (
            <OnetPanel socCode={app.scores.soc_code} socTitle={app.scores.soc_title} />
          )}

          {/* Skills */}
          {app.scores?.matched_skills?.length > 0 && (
            <div className="card">
              <h3 style={styles.sectionTitle}>Matched Skills</h3>
              <div style={styles.chips}>
                {app.scores.matched_skills.map((s) => (
                  <span key={s} className="badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981' }}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {app.scores?.missing_skills?.length > 0 && (
            <div className="card" style={{ marginTop: 12 }}>
              <h3 style={styles.sectionTitle}>Missing Skills</h3>
              <div style={styles.chips}>
                {app.scores.missing_skills.map((s) => (
                  <span key={s} className="badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#EF4444' }}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {app.scores?.tailoring_suggestions?.length > 0 && (
            <div className="card" style={{ marginTop: 12 }}>
              <h3 style={styles.sectionTitle}>Tailoring Tips</h3>
              <ul style={styles.tipList}>
                {app.scores.tailoring_suggestions.map((tip, i) => (
                  <li key={i} style={styles.tipItem}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showEdit && <ApplicationModal existing={app} onClose={() => setShowEdit(false)} />}
      {showScore && <ScorePanel application={app} onClose={() => setShowScore(false)} />}
      {showTailor && <TailorPanel application={app} onClose={() => setShowTailor(false)} />}
    </div>
  )
}

function ScoreBreakdown({ scores }) {
  const metrics = [
    { label: 'Keyword Match (40%)', value: scores.keyword_score, color: '#3B82F6' },
    { label: 'Experience Alignment (40%)', value: scores.experience_score, color: '#8B5CF6' },
    { label: 'Contextual Fit (20%)', value: scores.contextual_score, color: '#F59E0B' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 12 }}>
      {metrics.map(({ label, value, color }) => (
        <div key={label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color }}>{value}/100</span>
          </div>
          <div style={{ height: 6, background: 'var(--bg-primary)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.5s ease' }} />
          </div>
        </div>
      ))}
      {scores.experience_notes && (
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{scores.experience_notes}</p>
      )}
      {scores.contextual_notes && (
        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{scores.contextual_notes}</p>
      )}
    </div>
  )
}

const styles = {
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
  },
  meta: {
    display: 'flex',
    gap: 16,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    fontSize: 13,
    color: 'var(--text-secondary)',
  },
  scoreBadge: {
    textAlign: 'center',
    flexShrink: 0,
  },
  statusBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    marginBottom: 20,
    padding: '12px 16px',
  },
  actions: {
    display: 'flex',
    gap: 10,
    marginBottom: 24,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 340px',
    gap: 16,
    alignItems: 'start',
  },
  mainCol: {},
  sideCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  jdText: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    whiteSpace: 'pre-wrap',
    fontFamily: 'inherit',
    lineHeight: 1.6,
  },
  chips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
  },
  tipList: {
    listStyle: 'none',
    padding: 0,
  },
  tipItem: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    padding: '6px 0',
    borderBottom: '1px solid var(--border)',
    lineHeight: 1.5,
  },
}
