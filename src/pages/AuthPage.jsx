import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { Rocket, Mail, Lock, User } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const { user, signIn, signUp, signInWithGoogle } = useAuthStore()
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', fullName: '' })
  const navigate = useNavigate()

  if (user) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (isSignUp) {
        await signUp(form.email, form.password, form.fullName)
        toast.success('Check your email to confirm your account!')
      } else {
        await signIn(form.email, form.password)
        navigate('/')
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <Rocket size={40} color="var(--accent)" />
          <h1 style={styles.title}>JobPilot</h1>
          <p style={styles.subtitle}>
            AI-powered job application tracker with O*NET skill intelligence
          </p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {isSignUp && (
            <div className="form-group">
              <label className="label">Full Name</label>
              <div style={styles.inputWrap}>
                <User size={16} color="var(--text-muted)" style={styles.inputIcon} />
                <input
                  className="input"
                  style={styles.inputField}
                  type="text"
                  placeholder="John Doe"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="label">Email</label>
            <div style={styles.inputWrap}>
              <Mail size={16} color="var(--text-muted)" style={styles.inputIcon} />
              <input
                className="input"
                style={styles.inputField}
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Password</label>
            <div style={styles.inputWrap}>
              <Lock size={16} color="var(--text-muted)" style={styles.inputIcon} />
              <input
                className="input"
                style={styles.inputField}
                type="password"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? <div className="spinner" /> : isSignUp ? 'Create Account' : 'Sign In'}
          </button>

          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span style={styles.dividerText}>or</span>
            <span style={styles.dividerLine} />
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={signInWithGoogle}
          >
            Continue with Google
          </button>
        </form>

        <p style={styles.toggle}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            style={styles.toggleBtn}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>

        <div style={styles.features}>
          <FeatureItem title="AI Match Scoring" desc="See how well your resume matches each job" />
          <FeatureItem title="O*NET Intelligence" desc="Skill gap analysis from federal occupation data" />
          <FeatureItem title="Visual Analytics" desc="Track your funnel from applied to offer" />
        </div>
      </div>
    </div>
  )
}

function FeatureItem({ title, desc }) {
  return (
    <div style={styles.featureItem}>
      <p style={styles.featureTitle}>{title}</p>
      <p style={styles.featureDesc}>{desc}</p>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  container: {
    width: '100%',
    maxWidth: 420,
  },
  header: {
    textAlign: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    marginTop: 12,
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: 14,
    marginTop: 8,
  },
  form: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 28,
  },
  inputWrap: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    top: '50%',
    transform: 'translateY(-50%)',
  },
  inputField: {
    paddingLeft: 40,
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    margin: '16px 0',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: 'var(--border)',
  },
  dividerText: {
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  toggle: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 13,
    color: 'var(--text-secondary)',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    cursor: 'pointer',
    fontWeight: 600,
    marginLeft: 4,
    fontSize: 13,
  },
  features: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: 16,
    marginTop: 40,
  },
  featureItem: {
    textAlign: 'center',
    padding: 12,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 12,
    color: 'var(--text-muted)',
    lineHeight: 1.4,
  },
}
