export default function SkillHeatmap({ skills }) {
  if (!skills?.length) {
    return (
      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
        Score some applications to see in-demand skills
      </p>
    )
  }

  const maxCount = Math.max(...skills.map((s) => s.count))

  return (
    <div style={styles.container}>
      {skills.map(({ skill, count }) => {
        const intensity = count / maxCount
        const alpha = 0.2 + intensity * 0.8
        return (
          <div
            key={skill}
            style={{
              ...styles.chip,
              background: `rgba(99, 102, 241, ${alpha})`,
              color: intensity > 0.5 ? 'white' : 'var(--accent)',
            }}
          >
            {skill}
            <span style={styles.count}>{count}</span>
          </div>
        )
      })}
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 12px',
    borderRadius: 99,
    fontSize: 12,
    fontWeight: 500,
  },
  count: {
    fontSize: 10,
    opacity: 0.7,
  },
}
