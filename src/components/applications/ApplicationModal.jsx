import { useState } from 'react'
import { X } from 'lucide-react'
import { useApplicationStore } from '../../store/applicationStore'
import { APPLICATION_STATUSES } from '../../lib/constants'
import toast from 'react-hot-toast'

export default function ApplicationModal({ onClose, existing = null }) {
  const { addApplication, updateApplication } = useApplicationStore()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    company: existing?.company || '',
    job_title: existing?.job_title || '',
    location: existing?.location || '',
    url: existing?.url || '',
    status: existing?.status || 'applied',
    applied_date: existing?.applied_date || new Date().toISOString().split('T')[0],
    salary_range: existing?.salary_range || '',
    job_description: existing?.job_description || '',
    notes: existing?.notes || '',
  })

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (existing) {
        await updateApplication(existing.id, form)
        toast.success('Application updated')
      } else {
        await addApplication(form)
        toast.success('Application added')
      }
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{existing ? 'Edit Application' : 'Add Application'}</h2>
          <button className="btn-ghost" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="label">Company *</label>
              <input
                className="input"
                placeholder="e.g. Google"
                value={form.company}
                onChange={(e) => update('company', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="label">Job Title *</label>
              <input
                className="input"
                placeholder="e.g. Senior Frontend Engineer"
                value={form.job_title}
                onChange={(e) => update('job_title', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="label">Location</label>
              <input
                className="input"
                placeholder="e.g. Remote, NYC"
                value={form.location}
                onChange={(e) => update('location', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="label">Job Posting URL</label>
              <input
                className="input"
                type="url"
                placeholder="https://..."
                value={form.url}
                onChange={(e) => update('url', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="label">Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => update('status', e.target.value)}
              >
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Date Applied</label>
              <input
                className="input"
                type="date"
                value={form.applied_date}
                onChange={(e) => update('applied_date', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Salary Range</label>
            <input
              className="input"
              placeholder="e.g. $120k-$160k"
              value={form.salary_range}
              onChange={(e) => update('salary_range', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="label">Job Description (paste full JD for AI scoring)</label>
            <textarea
              className="input"
              style={{ minHeight: 140 }}
              placeholder="Paste the job description here for AI match scoring..."
              value={form.job_description}
              onChange={(e) => update('job_description', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="label">Notes</label>
            <textarea
              className="input"
              placeholder="Referral name, recruiter contact, etc."
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <div className="spinner" /> : existing ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
