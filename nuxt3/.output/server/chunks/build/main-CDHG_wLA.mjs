import { d as defineStore } from './server.mjs';
import { u as useAuth } from './useAuth-BMgSZGIL.mjs';

const useMainStore = defineStore("main", {
  state: () => ({
    organization: null,
    members: [],
    projects: [],
    cards: [],
    clientPrepared: false,
    activeRoom: null,
    showVideoCall: false,
    organizationInvite: null
  }),
  getters: {
    currentOrganization: (state) => state.organization,
    organizationMembers: (state) => state.members,
    allProjects: (state) => state.projects,
    allCards: (state) => state.cards,
    cardsByProject: (state) => {
      return (projectId) => state.cards.filter((c) => {
        var _a;
        const cardProjectId = ((_a = c.project) == null ? void 0 : _a._id) || c.project;
        return cardProjectId === projectId;
      });
    },
    cardsByStatus: (state) => {
      return (status) => state.cards.filter((c) => c.status === status);
    }
  },
  actions: {
    // Set active organization
    setOrganization(organization) {
      this.organization = organization;
      if (organization) {
        this.members = organization.members || [];
      } else {
        this.members = [];
      }
    },
    // Load organization details
    async loadOrganization(id) {
      try {
        const organization = await $fetch(`/api/organizations/${id}`);
        this.setOrganization(organization);
        await this.loadProjects();
        await this.loadCards();
      } catch (error) {
        console.error("Error loading organization:", error);
        throw error;
      }
    },
    // Load projects for current organization
    async loadProjects() {
      if (!this.organization) return;
      try {
        this.projects = await $fetch("/api/projects", {
          params: { organizationId: this.organization._id }
        });
      } catch (error) {
        console.error("Error loading projects:", error);
      }
    },
    // Load cards for current organization
    async loadCards(projectId) {
      if (!this.organization) return;
      try {
        const params = {
          organizationId: this.organization._id
        };
        if (projectId) {
          params.projectId = projectId;
        }
        this.cards = await $fetch("/api/cards", { params });
      } catch (error) {
        console.error("Error loading cards:", error);
      }
    },
    // Set active Matrix chat room
    setActiveRoom(roomId) {
      this.activeRoom = roomId;
    },
    // Set organization invite URL
    setOrganizationInvite(invite) {
      this.organizationInvite = invite;
    },
    // Toggle video call
    startVideoCall() {
      this.showVideoCall = true;
    },
    stopVideoCall() {
      this.showVideoCall = false;
    },
    // Clear all state (logout)
    clearState() {
      this.organization = null;
      this.members = [];
      this.projects = [];
      this.cards = [];
      this.activeRoom = null;
      this.showVideoCall = false;
    },
    // Activate default organization from user's organizations
    async activateDefaultOrganization() {
      var _a, _b;
      const { user } = useAuth();
      if (!((_b = (_a = user.value) == null ? void 0 : _a.organizations) == null ? void 0 : _b.length)) return;
      const firstOrgId = user.value.organizations[0];
      if (typeof firstOrgId === "string") {
        await this.loadOrganization(firstOrgId);
      } else if (firstOrgId == null ? void 0 : firstOrgId._id) {
        await this.loadOrganization(firstOrgId._id);
      }
    },
    // Set organization directly (for switching)
    async setActiveOrganization(organization) {
      this.setOrganization(organization);
      await this.loadProjects();
      await this.loadCards();
    }
  }
});

export { useMainStore as u };
//# sourceMappingURL=main-CDHG_wLA.mjs.map
