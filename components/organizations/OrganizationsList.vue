<template>
  <div class="org-list">
    <h3 class="list-title">Suas Organizacoes</h3>

    <div class="org-items">
      <div
        v-for="org in organizationsList"
        :key="org._id || org"
        class="org-item"
        :class="{ active: isActive(org) }"
        @click="selectOrganization(org)"
      >
        <AppAvatar
          :src="org.avatarUrl"
          :name="org.name || 'Org'"
          size="40px"
        />
        <span class="org-name">{{ org.name || 'Organizacao' }}</span>
        <div class="org-members-badge">
          <i class="pi pi-user" />
          <span class="badge">{{ org.members?.length || 0 }}</span>
        </div>
      </div>
    </div>

    <div v-if="!organizationsList.length" class="empty-list">
      <i class="pi pi-inbox" />
      <p>Nenhuma organizacao</p>
    </div>
  </div>
</template>

<script>
import { useMainStore } from '~/stores/main'

export default {
  props: {
    organizations: {
      type: Array,
      default: () => [],
    },
  },
  setup() {
    const mainStore = useMainStore()
    return { mainStore }
  },
  computed: {
    organizationsList() {
      return this.organizations.filter(o => o && (o._id || typeof o === 'string'))
    },
  },
  methods: {
    isActive(org) {
      const orgId = org._id || org
      return this.mainStore.organization?._id === orgId
    },
    selectOrganization(org) {
      // Set organization immediately for instant UI feedback
      // Then load data in background (no await)
      if (org._id) {
        this.mainStore.switchOrganization(org)
      } else {
        // If we only have an ID, we need to fetch the full org
        this.mainStore.loadOrganization(org)
      }
    },
  },
}
</script>

<style scoped>
.org-list {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  padding: 1rem;
}

.list-title {
  margin: 0 0 1rem 0;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--app-border-color);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--app-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.org-items {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.org-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
}

.org-item:hover {
  background: var(--app-bg-tertiary);
}

.org-item.active {
  background: var(--app-primary-bg);
}

.org-name {
  flex: 1;
  color: var(--app-text-secondary);
  font-weight: 500;
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.org-item.active .org-name {
  color: var(--app-primary);
}

.org-members-badge {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--app-text-muted);
}

.org-members-badge i {
  font-size: 0.85rem;
}

.org-members-badge .badge {
  background: var(--app-primary);
  color: var(--app-text-inverse);
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.15rem 0.5rem;
  border-radius: 10px;
  min-width: 1.25rem;
  text-align: center;
}

.empty-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1rem;
  color: #484f58;
  text-align: center;
}

.empty-list i {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.empty-list p {
  margin: 0;
  font-size: 0.85rem;
}
</style>
