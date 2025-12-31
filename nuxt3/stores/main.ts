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

interface MainState {
  organization: Organization | null
  members: any[]
  projects: Project[]
  cards: Card[]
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
    cards: [],
    clientPrepared: false,
    activeRoom: null,
    showVideoCall: false,
    organizationInvite: null,
  }),

  getters: {
    currentOrganization: (state) => state.organization,

    organizationMembers: (state) => state.members,

    allProjects: (state) => state.projects,

    allCards: (state) => state.cards,

    cardsByProject: (state) => {
      return (projectId: string) => state.cards.filter((c) => {
        const cardProjectId = c.project?._id || c.project
        return cardProjectId === projectId
      })
    },

    cardsByStatus: (state) => {
      return (status: string) => state.cards.filter((c) => c.status === status)
    },
  },

  actions: {
    // Set active organization
    setOrganization(organization: Organization | null) {
      this.organization = organization
      if (organization) {
        this.members = organization.members || []
      } else {
        this.members = []
      }
    },

    // Load organization details
    async loadOrganization(id: string) {
      try {
        const organization = await $fetch<Organization>(`/api/organizations/${id}`)
        this.setOrganization(organization)
        await this.loadProjects()
        await this.loadCards()
      } catch (error) {
        console.error('Error loading organization:', error)
        throw error
      }
    },

    // Load projects for current organization
    async loadProjects() {
      if (!this.organization) return

      try {
        this.projects = await $fetch<Project[]>('/api/projects', {
          params: { organizationId: this.organization._id },
        })
      } catch (error) {
        console.error('Error loading projects:', error)
      }
    },

    // Load cards for current organization
    async loadCards(projectId?: string) {
      if (!this.organization) return

      try {
        const params: Record<string, string> = {
          organizationId: this.organization._id,
        }
        if (projectId) {
          params.projectId = projectId
        }

        this.cards = await $fetch<Card[]>('/api/cards', { params })
      } catch (error) {
        console.error('Error loading cards:', error)
      }
    },

    // Set active Matrix chat room
    setActiveRoom(roomId: string | null) {
      this.activeRoom = roomId
    },

    // Set organization invite URL
    setOrganizationInvite(invite: string | null) {
      this.organizationInvite = invite
    },

    // Toggle video call
    startVideoCall() {
      this.showVideoCall = true
    },

    stopVideoCall() {
      this.showVideoCall = false
    },

    // Clear all state (logout)
    clearState() {
      this.organization = null
      this.members = []
      this.projects = []
      this.cards = []
      this.activeRoom = null
      this.showVideoCall = false
    },

    // Activate default organization from user's organizations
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

    // Set organization directly (for switching)
    async setActiveOrganization(organization: Organization) {
      this.setOrganization(organization)
      await this.loadProjects()
      await this.loadCards()
    },
  },
})
