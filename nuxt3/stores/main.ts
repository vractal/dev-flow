import { defineStore } from 'pinia'

interface Organization {
  _id: string
  name?: string
  description?: string
  avatarUrl?: string
  members: any[]
  matrixRooms: string[]
}

interface Project {
  _id: string
  name: string
  slug: string
  color?: string
  organization: any
}

interface Card {
  _id: string
  title: string
  status: string
  project: any
  organization: any
  members: any[]
  order: number
}

// Cards stored per organization
interface OrgCards {
  cards: Card[]
  loadedAt: number | null
}

interface MainState {
  organization: Organization | null
  members: any[]
  projects: Project[]
  // Cards stored by organization ID for instant switching
  cardsByOrg: Record<string, OrgCards>
  cardsLoading: boolean
  projectsLoading: boolean
  clientPrepared: boolean
  activeRoom: string | null
  showVideoCall: boolean
  organizationInvite: string | null
}

export const useMainStore = defineStore('main', {
  state: (): MainState => ({
    organization: null,
    members: [],
    projects: [],
    cardsByOrg: {},
    cardsLoading: false,
    projectsLoading: false,
    clientPrepared: false,
    activeRoom: null,
    showVideoCall: false,
    organizationInvite: null,
  }),

  getters: {
    currentOrganization: (state) => state.organization,
    organizationMembers: (state) => state.members,
    allProjects: (state) => state.projects,

    // Cards for current organization only - never shows wrong org's cards
    cards: (state): Card[] => {
      if (!state.organization) return []
      const orgData = state.cardsByOrg[state.organization._id]
      return orgData?.cards || []
    },

    // Alias for backwards compatibility
    allCards(): Card[] {
      return this.cards
    },

    cardsByProject() {
      return (projectId: string) => this.cards.filter((c: Card) => {
        const cardProjectId = c.project?._id || c.project
        return cardProjectId === projectId
      })
    },

    cardsByStatus() {
      return (status: string) => this.cards.filter((c: Card) => c.status === status)
    },
  },

  actions: {
    setOrganization(organization: Organization | null) {
      this.organization = organization
      if (organization) {
        this.members = organization.members || []
      } else {
        this.members = []
      }
    },

    // Load organization and projects
    async loadOrganization(id: string) {
      try {
        const organization = await $fetch<Organization>(`/api/organizations/${id}`)
        this.setOrganization(organization)
        await this.loadProjects()
      } catch (error) {
        console.error('Error loading organization:', error)
        throw error
      }
    },

    // Load projects for current organization
    async loadProjects() {
      if (!this.organization) return

      this.projectsLoading = true
      try {
        this.projects = await $fetch<Project[]>('/api/projects', {
          params: { organizationId: this.organization._id },
        })
      } catch (error) {
        console.error('Error loading projects:', error)
      } finally {
        this.projectsLoading = false
      }
    },

    // Load cards for current organization
    // Cards are stored per-org so switching is instant
    async loadCards() {
      if (!this.organization) return

      const orgId = this.organization._id

      // Prevent duplicate concurrent requests
      if (this.cardsLoading) {
        return
      }

      this.cardsLoading = true
      try {
        const cards = await $fetch<Card[]>('/api/cards', {
          params: { organizationId: orgId },
        })

        // Store cards scoped to this organization
        this.cardsByOrg[orgId] = {
          cards,
          loadedAt: Date.now(),
        }
      } catch (error) {
        console.error('Error loading cards:', error)
      } finally {
        this.cardsLoading = false
      }
    },

    // Force refresh cards
    async refreshCards() {
      if (!this.organization) return
      // Clear current org's cache and reload
      delete this.cardsByOrg[this.organization._id]
      await this.loadCards()
    },

    // Switch organization - instant UI update, data loads in background
    switchOrganization(organization: Organization) {
      // Set new organization immediately for instant UI feedback
      this.setOrganization(organization)

      // Load projects and cards in background (no await - don't block UI)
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
      this.projects = []
      this.cardsByOrg = {}
      this.cardsLoading = false
      this.projectsLoading = false
      this.activeRoom = null
      this.showVideoCall = false
    },

    async activateDefaultOrganization() {
      const { user } = useAuth()
      if (!user.value?.organizations?.length) return

      const firstOrgId = user.value.organizations[0]
      if (typeof firstOrgId === 'string') {
        await this.loadOrganization(firstOrgId)
      } else if (firstOrgId?._id) {
        await this.loadOrganization(firstOrgId._id)
      }
    },

    // Backwards compatibility alias
    setActiveOrganization(organization: Organization) {
      this.switchOrganization(organization)
    },
  },
})
