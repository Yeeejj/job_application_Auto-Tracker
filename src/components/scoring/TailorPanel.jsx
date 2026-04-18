import { useState } from 'react'
import { X, Sparkles, Copy, Check } from 'lucide-react'
import toast from 'react-hot-toast'

export default function TailorPanel({ application, onClose }) {
  const [resumeText, setResumeText] = useState('')
  const [tailoring, setTailoring] = useState(false)
  const [result, setResult] = useState(null)
  const [copied, setCopied] = useState(null)

  const handleTailor = async () => {
    if (!resumeText.trim()) {
      toast.error('Paste your resume bullet points first')
      return
    }

    if (!application.job_description) {
      toast.error('No job description on this application')
      return
    }

    setTailoring(true)
    try {
      const res = await fetch('/api/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: resumeText.trim(),
          jobDescription: application.job_description,
        }),
      })

      if (!res.ok) throw new Error('Tailoring failed')
      const data = await res.json()
      setResult(data)
      toast.success('Resume tailored!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setTailoring(false)
    }
  }

  const copyToClipboard = async (text, idx) => {
    await navigator.clipboard.writeText(text)
    setCopied(idx)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={20} color="var(--accent)" /> AI Resume Tailor
          </h2>
          <button className="btn-ghost" onClick={onClose}><X size={20} /></button>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Paste your resume bullet points and get rewritten versions optimized for this
          specific job description.
        </p>

        <div className="form-group">
          <label className="label">Your Resume Bullet Points</label>
          <textarea
            className="input"
            style={{ minHeight: 160 }}
            placeholder="- Led a team of 5 engineers building a React dashboard&#10;- Reduced API latency by 40% through caching&#10;- Implemented CI/CD pipeline using GitHub Actions"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
          />
        </div>

        {result && (
          <div style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
              Tailored Bullets
            </h3>
            {result.tailored_bullets?.map((bullet, i) => (
              <div key={i} style={styles.bulletItem}>
                <p style={styles.bulletText}>{bullet}</p>
                <button
                  className="btn-ghost"
                  onClick={() => copyToClipboard(bullet, i)}
                  title="Copy"
                >
                  {copied === i ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                </button>
              </div>
            ))}

            {result.cover_letter_hook && (
              <div style={{ marginTop: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Cover Letter Hook</h3>
                <div style={styles.hookBox}>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {result.cover_letter_hook}
                  </p>
                  <button
                    className="btn-ghost"
                    onClick={() => copyToClipboard(result.cover_letter_hook, 'hook')}
                  >
                    {copied === 'hook' ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            )}

            {result.keywords_added?.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Keywords added: </span>
                {result.keywords_added.map((kw) => (
                  <span key={kw} className="badge" style={{ background: 'var(--accent-muted)', color: 'var(--accent)', marginRight: 4 }}>
                    {kw}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button className="btn btn-primary" onClick={handleTailor} disabled={tailoring}>
            {tailoring ? <><div className="spinner" /> Tailoring...</> : <><Sparkles size={16} /> Tailor My Resume</>}
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  bulletItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    padding: '10px 12px',
    background: 'var(--bg-primary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    marginBottom: 8,
  },
  bulletText: {
    fontSize: 13,
    color: 'var(--text-primary)',
    lineHeight: 1.5,
    flex: 1,
  },
  hookBox: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 8,
    padding: '12px',
    background: 'var(--accent-muted)',
    border: '1px solid var(--accent)',
    borderRadius: 'var(--radius)',
  },
}
