import { useState } from 'react'
import { User, CreditCard, Bell, Shield, Crown, Check } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { supabase } from '../lib/supabase'
import { PRO_PRICE_MONTHLY } from '../lib/constants'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user, profile, isPro } = useAuthStore()
  const [tab, setTab] = useState('profile')

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 24 }}>Settings</h1>

      <div style={styles.layout}>
        <nav style={styles.tabs}>
          {[
            { id: 'profile', icon: User, label: 'Profile' },
            { id: 'billing', icon: CreditCard, label: 'Billing' },
            { id: 'notifications', icon: Bell, label: 'Notifications' },
            { id: 'resume', icon: Shield, label: 'Default Resume' },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                ...styles.tabBtn,
                background: tab === id ? 'var(--accent-muted)' : 'transparent',
                color: tab === id ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        <div style={styles.content}>
          {tab === 'profile' && <ProfileTab user={user} profile={profile} />}
          {tab === 'billing' && <BillingTab isPro={isPro} />}
          {tab === 'notifications' && <NotificationsTab />}
          {tab === 'resume' && <ResumeTab />}
        </div>
      </div>
    </div>
  )
}

function ProfileTab({ user, profile }) {
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, full_name: fullName })

    if (error) toast.error(error.message)
    else toast.success('Profile updated')
    setSaving(false)
  }

  return (
    <div className="card">
      <h2 style={styles.sectionTitle}>Profile</h2>
      <div className="form-group">
        <label className="label">Email</label>
        <input className="input" value={user?.email || ''} disabled />
      </div>
      <div className="form-group">
        <label className="label">Full Name</label>
        <input
          className="input"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your name"
        />
      </div>
      <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  )
}

function BillingTab({ isPro }) {
  const handleUpgrade = async () => {
    toast.error('Stripe integration requires VITE_STRIPE_PUBLISHABLE_KEY in .env')
  }

  if (isPro) {
    return (
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Crown size={24} color="var(--warning)" />
          <div>
            <h2 style={styles.sectionTitle}>Pro Plan</h2>
            <p style={{ fontSize: 13, color: 'var(--success)' }}>Active</p>
          </div>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          You have unlimited application tracking, AI resume tailoring, and all Pro features.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div style={styles.pricingGrid}>
        {/* Free */}
        <div className="card" style={{ border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Free</h3>
          <p style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>$0<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/mo</span></p>
          <ul style={styles.featureList}>
            <Feature text="10 tracked applications" />
            <Feature text="Basic keyword scoring" />
            <Feature text="Application funnel chart" />
          </ul>
          <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} disabled>
            Current Plan
          </button>
        </div>

        {/* Pro */}
        <div className="card" style={{ border: '2px solid var(--accent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Pro</h3>
            <Crown size={16} color="var(--warning)" />
          </div>
          <p style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>
            ${PRO_PRICE_MONTHLY}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/mo</span>
          </p>
          <ul style={styles.featureList}>
            <Feature text="Unlimited applications" highlight />
            <Feature text="Full AI scoring (3 metrics)" highlight />
            <Feature text="AI resume tailoring" highlight />
            <Feature text="O*NET skill intelligence" highlight />
            <Feature text="BLS outlook data" highlight />
            <Feature text="Follow-up reminders" highlight />
          </ul>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} onClick={handleUpgrade}>
            Upgrade to Pro
          </button>
        </div>
      </div>
    </div>
  )
}

function Feature({ text, highlight }) {
  return (
    <li style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: highlight ? 'var(--text-primary)' : 'var(--text-secondary)', padding: '4px 0' }}>
      <Check size={14} color={highlight ? 'var(--accent)' : 'var(--text-muted)'} />
      {text}
    </li>
  )
}

function NotificationsTab() {
  const [followUp, setFollowUp] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(false)

  return (
    <div className="card">
      <h2 style={styles.sectionTitle}>Notifications</h2>
      <div style={styles.toggleRow}>
        <div>
          <p style={{ fontSize: 14, fontWeight: 500 }}>Follow-up Reminders</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Get nudged to follow up after 7 days of no response</p>
        </div>
        <ToggleSwitch checked={followUp} onChange={setFollowUp} />
      </div>
      <div style={styles.toggleRow}>
        <div>
          <p style={{ fontSize: 14, fontWeight: 500 }}>Weekly Digest</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Summary of your application activity</p>
        </div>
        <ToggleSwitch checked={weeklyDigest} onChange={setWeeklyDigest} />
      </div>
    </div>
  )
}

function ResumeTab() {
  const [resume, setResume] = useState('')

  const handleSave = () => {
    localStorage.setItem('jobpilot_default_resume', resume)
    toast.success('Default resume saved locally')
  }

  useState(() => {
    const saved = localStorage.getItem('jobpilot_default_resume')
    if (saved) setResume(saved)
  }, [])

  return (
    <div className="card">
      <h2 style={styles.sectionTitle}>Default Resume</h2>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
        Paste your resume here to auto-fill the scoring panel. Saved locally in your browser.
      </p>
      <textarea
        className="input"
        style={{ minHeight: 240 }}
        placeholder="Paste your full resume text here..."
        value={resume}
        onChange={(e) => setResume(e.target.value)}
      />
      <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={handleSave}>
        Save Resume
      </button>
    </div>
  )
}

function ToggleSwitch({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: 44,
        height: 24,
        borderRadius: 12,
        border: 'none',
        background: checked ? 'var(--accent)' : 'var(--bg-hover)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 0.2s',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          background: 'white',
          position: 'absolute',
          top: 3,
          left: checked ? 23 : 3,
          transition: 'left 0.2s',
        }}
      />
    </button>
  )
}

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: '200px 1fr',
    gap: 24,
    alignItems: 'start',
  },
  tabs: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  tabBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 12px',
    border: 'none',
    borderRadius: 'var(--radius)',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s',
    textAlign: 'left',
  },
  content: {
    minHeight: 400,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 600,
    marginBottom: 16,
  },
  pricingGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 20,
  },
  featureList: {
    listStyle: 'none',
    padding: 0,
  },
  toggleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 0',
    borderBottom: '1px solid var(--border)',
  },
}
