// stores/entities/projects.ts

import { defineStore } from 'pinia'
import { useDatabase, type DBProject } from '~/composables/useDatabase'

interface ProjectState {
  byOrg: Record<string, {
    projects: DBProject[]
    loadedAt: number | null
  }>
  loadingByOrg: Record<string, boolean>
}

export const useProjectsStore = defineStore('projects', {
  state: (): ProjectState => ({
    byOrg: {},
    loadingByOrg: {}
  }),

  getters: {
    getProjects: (state) => (orgId: string): DBProject[] => {
      return state.byOrg[orgId]?.projects || []
    },

    getProject: (state) => (orgId: string, projectId: string): DBProject | undefined => {
      return state.byOrg[orgId]?.projects.find(p => p._id === projectId)
    },

    isLoading: (state) => (orgId: string): boolean => {
      return state.loadingByOrg[orgId] || false
    }
  },

  actions: {
    async loadProjects(orgId: string, force = false) {
      if (!orgId) return

      const hasData = !!this.byOrg[orgId]?.projects?.length

      // 1. If no data in store, try IndexedDB first
      if (!hasData) {
        const database = useDatabase()
        const cached = await database.getProjects(orgId)
        if (cached.length > 0) {
          this.byOrg[orgId] = { projects: cached, loadedAt: null }
        }
      }

      // 2. Fetch if stale (background if we have data, blocking if not)
      const isStale = !this.byOrg[orgId]?.loadedAt ||
        Date.now() - this.byOrg[orgId].loadedAt! > 5 * 60 * 1000

      if (force || isStale) {
        if (this.byOrg[orgId]?.projects?.length) {
          // Have cached data - refresh in background
          this.fetchProjects(orgId)
        } else {
          // No data - must wait
          await this.fetchProjects(orgId)
        }
      }
    },

    async fetchProjects(orgId: string) {
      if (this.loadingByOrg[orgId]) return

      this.loadingByOrg[orgId] = true
      const database = useDatabase()

      try {
        const projects = await $fetch<DBProject[]>('/api/projects', {
          params: { organizationId: orgId }
        })

        const enriched = projects.map(p => ({
          ...p,
          _version: p._version || 1
        }))

        // UPDATE UI FIRST - don't wait for IndexedDB
        this.byOrg[orgId] = { projects: enriched, loadedAt: Date.now() }

        // Save to IndexedDB in background (fire-and-forget)
        database.clearOrgProjects(orgId)
          .then(() => database.saveProjects(enriched))
          .then(() => console.log(`[PERF] IndexedDB projects save complete - saved ${enriched.length} projects`))
          .catch(e => console.error('IndexedDB save error:', e))
      } catch (error) {
        console.error('Error fetching projects:', error)
        throw error
      } finally {
        this.loadingByOrg[orgId] = false
      }
    },

    async createProject(orgId: string, data: Partial<DBProject>): Promise<DBProject> {
      const database = useDatabase()

      const project = await $fetch<DBProject>('/api/projects', {
        method: 'POST',
        body: { ...data, organization: orgId }
      })

      const enriched = { ...project, _version: 1, _cachedAt: Date.now() }
      this.addProject(orgId, enriched)
      await database.saveProjects([enriched])

      return enriched
    },

    async updateProject(orgId: string, projectId: string, updates: Partial<DBProject>): Promise<DBProject> {
      const database = useDatabase()

      const currentProject = this.getProject(orgId, projectId)
      if (!currentProject) throw new Error('Project not found')

      // Store original for rollback
      const original = { ...currentProject }

      // 1. Apply optimistic update
      const optimisticProject: DBProject = {
        ...currentProject,
        ...updates,
        _version: (currentProject._version || 1) + 1
      }

      this.applyProjectUpdate(orgId, projectId, optimisticProject)

      try {
        // 2. Send to server
        const serverProject = await $fetch<DBProject>(`/api/projects/${projectId}`, {
          method: 'PUT',
          body: updates
        })

        // 3. Update with server response
        const finalProject = { ...serverProject, _cachedAt: Date.now() }
        this.applyProjectUpdate(orgId, projectId, finalProject)
        await database.saveProjects([finalProject])

        return finalProject
      } catch (error) {
        // Rollback on error
        this.applyProjectUpdate(orgId, projectId, original)
        throw error
      }
    },

    addProject(orgId: string, project: DBProject) {
      if (!this.byOrg[orgId]) {
        this.byOrg[orgId] = { projects: [], loadedAt: null }
      }
      this.byOrg[orgId].projects.push(project)
    },

    applyProjectUpdate(orgId: string, projectId: string, updates: Partial<DBProject>) {
      const orgData = this.byOrg[orgId]
      if (!orgData) return
      const index = orgData.projects.findIndex(p => p._id === projectId)
      if (index >= 0) {
        orgData.projects[index] = { ...orgData.projects[index], ...updates }
      }
    },

    clearOrg(orgId: string) {
      delete this.byOrg[orgId]
      delete this.loadingByOrg[orgId]
    }
  }
})
