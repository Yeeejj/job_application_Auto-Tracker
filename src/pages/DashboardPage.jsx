import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Briefcase, TrendingUp, Target, BarChart3, Plus,
} from 'lucide-react'
import { useApplicationStore } from '../store/applicationStore'
import { useAuthStore } from '../store/authStore'
import FunnelChart from '../components/dashboard/FunnelChart'
import SkillHeatmap from '../components/dashboard/SkillHeatmap'
import ScoreResponseChart from '../components/dashboard/ScoreResponseChart'
import RecentApplications from '../components/dashboard/RecentApplications'

export default function DashboardPage() {
  const { applications, stats, fetchApplications, loading } = useApplicationStore()
  const { profile } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    fetchApplications()
  }, [fetchApplications])

  const greeting = profile?.full_name
    ? `Welcome back, ${profile.full_name.split(' ')[0]}`
    : 'Welcome back'

  return (
    <div className="fade-in">
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{greeting}</h1>
          <p style={styles.subtitle}>Your job search at a glance</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/applications?new=1')}
        >
          <Plus size={16} />
          Add Application
        </button>
      </div>

      {/* Stat cards */}
      <div style={styles.statGrid}>
        <StatCard
          icon={Briefcase}
          label="Total Applications"
          value={stats?.total || 0}
          color="var(--info)"
        />
        <StatCard
          icon={TrendingUp}
          label="Response Rate"
          value={`${stats?.responseRate || 0}%`}
          color="var(--success)"
        />
        <StatCard
          icon={Target}
          label="Avg Match Score"
          value={stats?.averageScore || '—'}
          color="var(--accent)"
        />
        <StatCard
          icon={BarChart3}
          label="Active (Interviewing)"
          value={stats?.statusCounts?.interviewing || 0}
          color="var(--warning)"
        />
      </div>

      {applications.length === 0 && !loading ? (
        <EmptyState onAdd={() => navigate('/applications?new=1')} />
      ) : (
        <>
          {/* Charts row */}
          <div style={styles.chartsRow}>
            <div className="card" style={{ flex: 1 }}>
              <h3 style={styles.chartTitle}>Application Funnel</h3>
              <FunnelChart statusCounts={stats?.statusCounts || {}} />
            </div>
            <div className="card" style={{ flex: 1 }}>
              <h3 style={styles.chartTitle}>Score vs Response Rate</h3>
              <ScoreResponseChart applications={applications} />
            </div>
          </div>

          {/* Bottom row */}
          <div style={styles.chartsRow}>
            <div className="card" style={{ flex: 1 }}>
              <h3 style={styles.chartTitle}>In-Demand Skills</h3>
              <SkillHeatmap skills={stats?.topSkills || []} />
            </div>
            <div className="card" style={{ flex: 1 }}>
              <h3 style={styles.chartTitle}>Recent Applications</h3>
              <RecentApplications applications={applications.slice(0, 5)} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card" style={styles.statCard}>
      <div style={{ ...styles.statIcon, background: `${color}20`, color }}>
        <Icon size={20} />
      </div>
      <div>
        <p style={styles.statValue}>{value}</p>
        <p style={styles.statLabel}>{label}</p>
      </div>
    </div>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div style={styles.empty}>
      <Briefcase size={48} color="var(--text-muted)" />
      <h2 style={{ marginTop: 16, fontSize: 20 }}>No applications yet</h2>
      <p style={{ color: 'var(--text-secondary)', margin: '8px 0 24px' }}>
        Start tracking your job applications to see insights here
      </p>
      <button className="btn btn-primary" onClick={onAdd}>
        <Plus size={16} /> Add Your First Application
      </button>
    </div>
  )
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: 700,
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: 14,
    marginTop: 4,
  },
  statGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 'var(--radius)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 700,
  },
  statLabel: {
    fontSize: 12,
    color: 'var(--text-muted)',
    marginTop: 2,
  },
  chartsRow: {
    display: 'flex',
    gap: 16,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: 600,
    marginBottom: 16,
  },
  empty: {
    textAlign: 'center',
    padding: '80px 0',
  },
}
