// stores/main.ts - Updated to delegate to entity stores

import { defineStore } from 'pinia'
import { useCardsStore } from './entities/cards'
import { useProjectsStore } from './entities/projects'

interface Organization {
  _id: string
  name?: string
  description?: string
  avatarUrl?: string
  members: any[]
  matrixRooms: string[]
}

interface MainState {
  organization: Organization | null
  members: any[]
  clientPrepared: boolean
  activeRoom: string | null
  showVideoCall: boolean
  organizationInvite: string | null
}

export const useMainStore = defineStore('main', {
  state: (): MainState => ({
    organization: null,
    members: [],
    clientPrepared: false,
    activeRoom: null,
    showVideoCall: false,
    organizationInvite: null,
  }),

  getters: {
    currentOrganization: (state) => state.organization,
    organizationMembers: (state) => state.members,

    // BACKWARDS COMPATIBLE: Delegate to cards store
    cards(): any[] {
      if (!this.organization) return []
      const cardsStore = useCardsStore()
      return cardsStore.getCards(this.organization._id)
    },

    allCards(): any[] {
      return this.cards
    },

    cardsLoading(): boolean {
      if (!this.organization) return false
      const cardsStore = useCardsStore()
      return cardsStore.isLoading(this.organization._id)
    },

    cardsByProject() {
      return (projectId: string) => {
        if (!this.organization) return []
        const cardsStore = useCardsStore()
        return cardsStore.getCardsByProject(this.organization._id, projectId)
      }
    },

    cardsByStatus() {
      return (status: string) => {
        if (!this.organization) return []
        const cardsStore = useCardsStore()
        return cardsStore.getCardsByStatus(this.organization._id, status)
      }
    },

    // BACKWARDS COMPATIBLE: Delegate to projects store
    projects(): any[] {
      if (!this.organization) return []
      const projectsStore = useProjectsStore()
      return projectsStore.getProjects(this.organization._id)
    },

    allProjects(): any[] {
      return this.projects
    },

    projectsLoading(): boolean {
      if (!this.organization) return false
      const projectsStore = useProjectsStore()
      return projectsStore.isLoading(this.organization._id)
    }
  },

  actions: {
    setOrganization(organization: Organization | null) {
      this.organization = organization
      this.members = organization?.members || []

      // Save to localStorage for cache hydration on next visit
      if (import.meta.client && organization?._id) {
        localStorage.setItem('lastActiveOrgId', organization._id)
        console.log('[STORE] Saved lastActiveOrgId to localStorage:', organization._id)
      }
    },

    async loadOrganization(id: string) {
      try {
        console.time('[PERF] loadOrganization API fetch')
        const organization = await $fetch<Organization>(`/api/organizations/${id}`)
        console.timeEnd('[PERF] loadOrganization API fetch')
        this.setOrganization(organization)
        console.time('[PERF] loadOrganization loadProjects')
        await this.loadProjects()
        console.timeEnd('[PERF] loadOrganization loadProjects')
      } catch (error) {
        console.error('Error loading organization:', error)
        throw error
      }
    },

    // BACKWARDS COMPATIBLE: Delegate to projects store
    async loadProjects() {
      if (!this.organization) return
      const projectsStore = useProjectsStore()
      await projectsStore.loadProjects(this.organization._id)
    },

    // BACKWARDS COMPATIBLE: Delegate to cards store
    async loadCards() {
      if (!this.organization) return
      const cardsStore = useCardsStore()
      await cardsStore.loadCards(this.organization._id)
    },

    async refreshCards() {
      if (!this.organization) return
      const cardsStore = useCardsStore()
      await cardsStore.fetchCards(this.organization._id)
    },

    // Switch organization - instant UI, background data load
    switchOrganization(organization: Organization) {
      this.setOrganization(organization)
      // Load in background
      this.loadProjects()
      this.loadCards()
    },

    setActiveRoom(roomId: string | null) {
      this.activeRoom = roomId
    },

    setOrganizationInvite(invite: string | null) {
      this.organizationInvite = invite
    },

    startVideoCall() {
      this.showVideoCall = true
    },

    stopVideoCall() {
      this.showVideoCall = false
    },

    clearState() {
      this.organization = null
      this.members = []
      this.activeRoom = null
      this.showVideoCall = false

      // Clear entity stores
      const cardsStore = useCardsStore()
      const projectsStore = useProjectsStore()
      cardsStore.$reset()
      projectsStore.$reset()
    },

    async activateDefaultOrganization() {
      const { user } = useAuth()
      if (!user.value?.organizations?.length) return

      // Prefer the last active org from localStorage if it's valid
      let targetOrgId: string | null = null

      if (import.meta.client) {
        const lastActiveOrgId = localStorage.getItem('lastActiveOrgId')
        if (lastActiveOrgId) {
          // Check if this org exists in user's organizations
          const isValid = user.value.organizations.some(org => {
            const orgId = typeof org === 'string' ? org : org._id
            return orgId === lastActiveOrgId
          })
          if (isValid) {
            targetOrgId = lastActiveOrgId
            console.log('[STORE] Using lastActiveOrgId from localStorage:', targetOrgId)
          }
        }
      }

      // Fall back to first org if no valid lastActiveOrgId
      if (!targetOrgId) {
        const firstOrg = user.value.organizations[0]
        targetOrgId = typeof firstOrg === 'string' ? firstOrg : firstOrg._id
        console.log('[STORE] Using first org as default:', targetOrgId)
      }

      if (targetOrgId) {
        await this.loadOrganization(targetOrgId)
      }
    },

    // Backwards compatibility
    setActiveOrganization(organization: Organization) {
      this.switchOrganization(organization)
    }
  }
})
