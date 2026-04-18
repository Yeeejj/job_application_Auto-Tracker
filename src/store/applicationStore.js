import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export const useApplicationStore = create((set, get) => ({
  applications: [],
  loading: false,
  error: null,
  stats: null,

  fetchApplications: async () => {
    set({ loading: true, error: null })
    const { data, error } = await supabase
      .from('applications')
      .select('*, scores(*)')
      .order('applied_date', { ascending: false })

    if (error) {
      set({ error: error.message, loading: false })
      return
    }
    set({ applications: data || [], loading: false })
    get().computeStats()
  },

  addApplication: async (application) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase
      .from('applications')
      .insert({
        ...application,
        user_id: user.id,
      })
      .select('*, scores(*)')
      .single()

    if (error) throw error
    set((state) => ({
      applications: [data, ...state.applications],
    }))
    get().computeStats()
    return data
  },

  updateApplication: async (id, updates) => {
    const { data, error } = await supabase
      .from('applications')
      .update(updates)
      .eq('id', id)
      .select('*, scores(*)')
      .single()

    if (error) throw error
    set((state) => ({
      applications: state.applications.map((app) =>
        app.id === id ? data : app
      ),
    }))
    get().computeStats()
    return data
  },

  deleteApplication: async (id) => {
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', id)

    if (error) throw error
    set((state) => ({
      applications: state.applications.filter((app) => app.id !== id),
    }))
    get().computeStats()
  },

  saveScore: async (applicationId, scoreData) => {
    const { data, error } = await supabase
      .from('scores')
      .upsert({
        application_id: applicationId,
        ...scoreData,
      })
      .select()
      .single()

    if (error) throw error

    set((state) => ({
      applications: state.applications.map((app) =>
        app.id === applicationId ? { ...app, scores: data } : app
      ),
    }))
    return data
  },

  computeStats: () => {
    const apps = get().applications
    const statusCounts = {}
    const skillFrequency = {}
    let totalScore = 0
    let scoredCount = 0

    apps.forEach((app) => {
      statusCounts[app.status] = (statusCounts[app.status] || 0) + 1

      if (app.scores?.overall_score) {
        totalScore += app.scores.overall_score
        scoredCount++
      }

      if (app.scores?.matched_skills) {
        app.scores.matched_skills.forEach((skill) => {
          skillFrequency[skill] = (skillFrequency[skill] || 0) + 1
        })
      }
    })

    const topSkills = Object.entries(skillFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 15)
      .map(([skill, count]) => ({ skill, count }))

    set({
      stats: {
        total: apps.length,
        statusCounts,
        averageScore: scoredCount > 0 ? Math.round(totalScore / scoredCount) : 0,
        topSkills,
        responseRate:
          apps.length > 0
            ? Math.round(
                ((statusCounts.screening || 0) +
                  (statusCounts.interviewing || 0) +
                  (statusCounts.offer || 0)) /
                  apps.length *
                  100
              )
            : 0,
      },
    })
  },
}))
