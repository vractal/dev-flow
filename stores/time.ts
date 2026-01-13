import { defineStore } from 'pinia'

// Helper to get auth headers
function getAuthHeaders() {
  const token = useCookie('auth-token')
  return token.value ? { Authorization: `Token ${token.value}` } : {}
}

interface TimeEntry {
  _id: string
  startTime: string
  endTime?: string
  description: string
  tags: string[]
  cardId?: any
  projectId?: any
  organizationId?: any
  userId: any
  duration: number
  isActive: boolean
}

interface Project {
  _id: string
  name: string
  color?: string
}

interface Card {
  _id: string
  title: string
  project?: any
}

interface TimeState {
  entries: TimeEntry[]
  activeEntry: TimeEntry | null
  projects: Project[]
  cards: Card[]
  loadingProjects: boolean
  loadingCards: boolean
  elapsedSeconds: number
}

export const useTimeStore = defineStore('time', {
  state: (): TimeState => ({
    entries: [],
    activeEntry: null,
    projects: [],
    cards: [],
    loadingProjects: false,
    loadingCards: false,
    elapsedSeconds: 0,
  }),

  getters: {
    allEntries: (state) => state.entries,

    isTracking: (state) => !!(state.activeEntry && !state.activeEntry.endTime),

    projectsList: (state) => state.projects,

    cardsList: (state) => state.cards,

    // Computed elapsed time from active entry
    elapsedTime: (state) => {
      if (!state.activeEntry?.startTime) return 0
      const start = new Date(state.activeEntry.startTime).getTime()
      const now = Date.now()
      return Math.floor((now - start) / 1000)
    },

    // Get entries filtered by card
    getEntriesByCardId: (state) => {
      return (cardId: string) => state.entries.filter((e) => {
        const entryCardId = e.cardId?._id || e.cardId
        return entryCardId === cardId
      })
    },
  },

  actions: {
    // Fetch entries with optional filters
    async fetchEntries(params?: { start?: string; end?: string; userId?: string; organizationId?: string }) {
      try {
        const queryParams = new URLSearchParams()
        if (params?.start) queryParams.append('start', params.start)
        if (params?.end) queryParams.append('end', params.end)
        if (params?.userId) queryParams.append('userId', params.userId)
        if (params?.organizationId) queryParams.append('organizationId', params.organizationId)

        const queryString = queryParams.toString()
        const url = queryString ? `/api/time-entries?${queryString}` : '/api/time-entries'

        console.log('[TIME STORE] Fetching from:', url)

        const entries = await $fetch<TimeEntry[]>(url)
        console.log('[TIME STORE] Got entries:', entries.length)

        // Normalize populated objects (extract IDs for consistency)
        this.entries = entries.map((e) => ({
          ...e,
          cardId: e.cardId?._id ? e.cardId : e.cardId || null,
          projectId: e.projectId?._id ? e.projectId : e.projectId || null,
          userId: e.userId?._id ? e.userId : e.userId,
        }))

        // Find active entry (no endTime)
        const active = this.entries.find((e) => !e.endTime)
        if (active) {
          this.activeEntry = active
        }
      } catch (error) {
        console.error('Error fetching entries:', error)
        throw error
      }
    },

    // Fetch projects for dropdowns
    async fetchProjects(organizationId?: string) {
      this.loadingProjects = true
      try {
        const url = organizationId
          ? `/api/projects?organizationId=${organizationId}`
          : '/api/projects'
        this.projects = await $fetch<Project[]>(url)
      } catch (error) {
        console.error('Error fetching projects:', error)
      } finally {
        this.loadingProjects = false
      }
    },

    // Fetch cards for dropdowns
    async fetchCards(organizationId?: string) {
      this.loadingCards = true
      try {
        const url = organizationId
          ? `/api/cards?organizationId=${organizationId}`
          : '/api/cards'
        this.cards = await $fetch<Card[]>(url)
      } catch (error) {
        console.error('Error fetching cards:', error)
      } finally {
        this.loadingCards = false
      }
    },

    // Start tracking a new entry
    async startTracking(entry: Partial<TimeEntry> & { organizationId?: string }) {
      try {
        const payload = {
          startTime: new Date().toISOString(),
          endTime: null,
          description: entry.description || '',
          cardId: entry.cardId || null,
          projectId: entry.projectId || null,
          organizationId: entry.organizationId || null,
          tags: entry.tags || [],
          userId: entry.userId,
        }

        const created = await $fetch<TimeEntry>('/api/time-entries', {
          method: 'POST',
          body: payload,
        })

        this.entries.unshift(created)
        this.activeEntry = created
      } catch (error) {
        console.error('Error starting tracking:', error)
        throw error
      }
    },

    // Stop the active tracking
    async stopTracking() {
      if (!this.activeEntry) return

      try {
        const updated = await $fetch<TimeEntry>(`/api/time-entries/${this.activeEntry._id}`, {
          method: 'PUT',
          body: { endTime: new Date().toISOString() },
        })

        // Update in entries array
        const index = this.entries.findIndex((e) => e._id === updated._id)
        if (index !== -1) {
          this.entries[index] = updated
        }

        this.activeEntry = null
      } catch (error) {
        console.error('Error stopping tracking:', error)
        throw error
      }
    },

    // Update an existing entry
    async updateEntry(entry: Partial<TimeEntry> & { _id: string }) {
      try {
        const updated = await $fetch<TimeEntry>(`/api/time-entries/${entry._id}`, {
          method: 'PUT',
          body: entry,
        })

        // Update in entries array
        const index = this.entries.findIndex((e) => e._id === updated._id)
        if (index !== -1) {
          this.entries[index] = updated
        }

        // Update active if this is the active entry
        if (this.activeEntry?._id === updated._id) {
          if (updated.endTime) {
            this.activeEntry = null
          } else {
            this.activeEntry = updated
          }
        }

        return updated
      } catch (error) {
        console.error('Error updating entry:', error)
        throw error
      }
    },

    // Delete an entry
    async deleteEntry(id: string) {
      try {
        await $fetch(`/api/time-entries/${id}`, { method: 'DELETE' })

        // Remove from entries array
        this.entries = this.entries.filter((e) => e._id !== id)

        // Clear active if this was the active entry
        if (this.activeEntry?._id === id) {
          this.activeEntry = null
        }
      } catch (error) {
        console.error('Error deleting entry:', error)
        throw error
      }
    },

    // Fetch entries by card ID
    async fetchEntriesByCard(cardId: string) {
      try {
        const entries = await $fetch<TimeEntry[]>(`/api/time-entries?cardId=${cardId}`)
        return entries
      } catch (error) {
        console.error('Error fetching entries by card:', error)
        return []
      }
    },

    // Create a manual entry (with both start and end time)
    async createEntry(entry: Partial<TimeEntry>) {
      try {
        const created = await $fetch<TimeEntry>('/api/time-entries', {
          method: 'POST',
          body: entry,
        })

        this.entries.unshift(created)
        return created
      } catch (error) {
        console.error('Error creating entry:', error)
        throw error
      }
    },

    // Update elapsed seconds (called by interval)
    setElapsedSeconds(seconds: number) {
      this.elapsedSeconds = seconds
    },
  },
})
