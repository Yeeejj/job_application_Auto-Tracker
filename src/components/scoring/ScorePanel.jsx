import { useState } from 'react'
import { X, Brain, Upload, FileText } from 'lucide-react'
import { useApplicationStore } from '../../store/applicationStore'
import { isValidResumeFile, uploadAndParseResume } from '../../utils/resume'
import toast from 'react-hot-toast'

export default function ScorePanel({ application, onClose }) {
  const { saveScore } = useApplicationStore()
  const [resumeText, setResumeText] = useState('')
  const [scoring, setScoring] = useState(false)
  const [result, setResult] = useState(null)

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!isValidResumeFile(file)) {
      toast.error('Please upload a PDF, DOC, DOCX, or TXT file')
      return
    }

    try {
      if (file.type === 'text/plain') {
        const text = await file.text()
        setResumeText(text)
      } else {
        const text = await uploadAndParseResume(file)
        setResumeText(text)
      }
      toast.success('Resume loaded')
    } catch {
      toast.error('Failed to parse file. Try pasting the text directly.')
    }
  }

  const handleScore = async () => {
    if (!resumeText.trim()) {
      toast.error('Paste or upload your resume first')
      return
    }

    if (!application.job_description) {
      toast.error('This application has no job description. Edit it to add one.')
      return
    }

    setScoring(true)
    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: resumeText.trim(),
          jobDescription: application.job_description,
        }),
      })

      if (!res.ok) throw new Error('Scoring failed')
      const scoreData = await res.json()
      setResult(scoreData)

      await saveScore(application.id, scoreData)
      toast.success(`Match Score: ${scoreData.overall_score}/100`)
    } catch (err) {
      toast.error(err.message || 'Scoring failed. Check your API configuration.')
    } finally {
      setScoring(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Brain size={20} color="var(--accent)" /> AI Match Score
          </h2>
          <button className="btn-ghost" onClick={onClose}><X size={20} /></button>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Paste your resume below, and AI will score how well it matches the job description
          using keyword analysis, experience alignment, and contextual fit.
        </p>

        {/* Resume input */}
        <div className="form-group">
          <label className="label">
            <FileText size={14} style={{ verticalAlign: -2 }} /> Your Resume
          </label>
          <textarea
            className="input"
            style={{ minHeight: 180 }}
            placeholder="Paste your resume text here..."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
          />
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Upload File
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
            </label>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              PDF, DOC, DOCX, or TXT
            </span>
          </div>
        </div>

        {/* JD preview */}
        <div style={styles.jdPreview}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
            Job Description Preview:
          </span>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            {application.job_description
              ? `${application.job_description.slice(0, 200)}...`
              : 'No job description — edit the application to add one.'
            }
          </p>
        </div>

        {/* Score result */}
        {result && (
          <div style={styles.result}>
            <div style={styles.resultHeader}>
              <span style={{ fontSize: 48, fontWeight: 700, color: getColor(result.overall_score) }}>
                {result.overall_score}
              </span>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>/100</span>
            </div>
            <div style={styles.breakdown}>
              <ScoreBar label="Keyword Match" value={result.keyword_score} color="#3B82F6" />
              <ScoreBar label="Experience" value={result.experience_score} color="#8B5CF6" />
              <ScoreBar label="Contextual Fit" value={result.contextual_score} color="#F59E0B" />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button className="btn btn-primary" onClick={handleScore} disabled={scoring}>
            {scoring ? <><div className="spinner" /> Analyzing...</> : <><Brain size={16} /> Score My Resume</>}
          </button>
        </div>
      </div>
    </div>
  )
}

function ScoreBar({ label, value, color }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 600, color }}>{value}</span>
      </div>
      <div style={{ height: 4, background: 'var(--bg-primary)', borderRadius: 2 }}>
        <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: 2 }} />
      </div>
    </div>
  )
}

function getColor(score) {
  if (score >= 80) return '#10B981'
  if (score >= 60) return '#F59E0B'
  return '#EF4444'
}

const styles = {
  jdPreview: {
    background: 'var(--bg-primary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: 12,
    marginBottom: 16,
  },
  result: {
    background: 'var(--bg-primary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
  },
  resultHeader: {
    textAlign: 'center',
    marginBottom: 16,
  },
  breakdown: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
}
