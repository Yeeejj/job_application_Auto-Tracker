import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Search, Filter, SlidersHorizontal } from 'lucide-react'
import { useApplicationStore } from '../store/applicationStore'
import { useAuthStore } from '../store/authStore'
import { APPLICATION_STATUSES, FREE_TIER_LIMIT } from '../lib/constants'
import ApplicationCard from '../components/applications/ApplicationCard'
import ApplicationModal from '../components/applications/ApplicationModal'
import toast from 'react-hot-toast'

export default function ApplicationsPage() {
  const { applications, fetchApplications, loading } = useApplicationStore()
  const { isPro } = useAuthStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date')

  useEffect(() => {
    fetchApplications()
  }, [fetchApplications])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setShowModal(true)
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  const handleAddClick = () => {
    if (!isPro && applications.length >= FREE_TIER_LIMIT) {
      toast.error(`Free tier limited to ${FREE_TIER_LIMIT} applications. Upgrade to Pro for unlimited tracking!`)
      return
    }
    setShowModal(true)
  }

  let filtered = applications.filter((app) => {
    const matchesSearch =
      !search ||
      app.company.toLowerCase().includes(search.toLowerCase()) ||
      app.job_title.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = statusFilter === 'all' || app.status === statusFilter

    return matchesSearch && matchesStatus
  })

  if (sortBy === 'date') {
    filtered.sort((a, b) => new Date(b.applied_date) - new Date(a.applied_date))
  } else if (sortBy === 'score') {
    filtered.sort((a, b) => (b.scores?.overall_score || 0) - (a.scores?.overall_score || 0))
  } else if (sortBy === 'company') {
    filtered.sort((a, b) => a.company.localeCompare(b.company))
  }

  return (
    <div className="fade-in">
      <div style={styles.header}>
        <h1 style={styles.title}>Applications</h1>
        <button className="btn btn-primary" onClick={handleAddClick}>
          <Plus size={16} />
          Add Application
        </button>
      </div>

      {/* Filters bar */}
      <div style={styles.filters}>
        <div style={styles.searchWrap}>
          <Search size={16} color="var(--text-muted)" style={styles.searchIcon} />
          <input
            className="input"
            style={{ paddingLeft: 36 }}
            placeholder="Search company or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={styles.filterGroup}>
          <Filter size={14} color="var(--text-muted)" />
          <select
            className="input"
            style={{ width: 160 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div style={styles.filterGroup}>
          <SlidersHorizontal size={14} color="var(--text-muted)" />
          <select
            className="input"
            style={{ width: 140 }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Newest First</option>
            <option value="score">Highest Score</option>
            <option value="company">Company A-Z</option>
          </select>
        </div>
      </div>

      {/* Count badge */}
      <p style={styles.countText}>
        {filtered.length} application{filtered.length !== 1 ? 's' : ''}
        {!isPro && (
          <span style={{ color: 'var(--text-muted)' }}>
            {' '}({applications.length}/{FREE_TIER_LIMIT} free tier)
          </span>
        )}
      </p>

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <p>No applications match your filters</p>
        </div>
      ) : (
        <div style={styles.list}>
          {filtered.map((app) => (
            <ApplicationCard key={app.id} application={app} />
          ))}
        </div>
      )}

      {showModal && (
        <ApplicationModal onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: 700,
  },
  filters: {
    display: 'flex',
    gap: 12,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  searchWrap: {
    position: 'relative',
    flex: 1,
    minWidth: 200,
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    top: '50%',
    transform: 'translateY(-50%)',
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  countText: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    marginBottom: 16,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  empty: {
    textAlign: 'center',
    padding: 60,
    color: 'var(--text-muted)',
  },
}
