<template>
  <div class="members-page">
    <div class="members-layout">
      <!-- Main Content -->
      <div class="members-main">
        <div class="members-header">
          <h2>Pessoas</h2>
          <span class="member-count"
            >{{ members.length }} pessoa{{
              members.length !== 1 ? 's' : ''
            }}</span
          >
        </div>

        <div v-if="members.length" class="members-grid">
          <div
            v-for="member in members"
            :key="member._id || member.id"
            class="member-card"
            @click="navigateToMember(member)"
          >
            <AppAvatar :src="member.avatarUrl" :name="member.name" size="72px" />
            <div class="member-info">
              <h3 class="member-name">{{ member.name || 'Sem nome' }}</h3>
              <p class="member-email">{{ member.email }}</p>
              <span v-if="member.username" class="member-username"
                >@{{ member.username }}</span
              >
            </div>
            <button class="btn-view" @click.stop="navigateToMember(member)">
              <i class="pi pi-arrow-right" />
            </button>
          </div>
        </div>

        <div v-else class="empty-state">
          <i class="pi pi-users" />
          <p>Nenhum membro na organizacao</p>
          <small>Convide membros para colaborar</small>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="members-sidebar">
        <Sidebar />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMainStore } from '~/stores/main'

const router = useRouter()
const mainStore = useMainStore()

const members = computed(() => mainStore.organization?.members || [])

function navigateToMember(member: any) {
  const memberId = member._id || member.id
  if (memberId) {
    router.push(`/pessoas/${memberId}`)
  }
}

onMounted(() => {
  if (mainStore.organization?._id) {
    mainStore.loadOrganization(mainStore.organization._id)
  }
})
</script>

<style scoped>
.members-page {
  padding: 1.5rem;
  display: flex;
  justify-content: center;
}

.members-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 1.5rem;
  width: 100%;
  max-width: 1100px;
}

.members-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.members-header h2 {
  margin: 0;
  color: var(--app-text-primary);
  font-size: 1.5rem;
  font-weight: 600;
}

.member-count {
  background: var(--app-bg-tertiary);
  color: var(--app-text-muted);
  font-size: 0.8rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
}

.members-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.member-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.member-card:hover {
  border-color: var(--app-primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.member-info {
  flex: 1;
  min-width: 0;
}

.member-name {
  margin: 0 0 0.25rem 0;
  color: var(--app-text-primary);
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.member-email {
  margin: 0;
  color: var(--app-text-muted);
  font-size: 0.85rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.member-username {
  display: inline-block;
  margin-top: 0.375rem;
  color: var(--app-info);
  font-size: 0.8rem;
}

.btn-view {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-muted);
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.btn-view:hover {
  background: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
}

.member-card:hover .btn-view {
  background: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
}

.members-sidebar {
  position: sticky;
  top: 1.5rem;
  height: fit-content;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  text-align: center;
}

.empty-state i {
  font-size: 3rem;
  color: #484f58;
  margin-bottom: 1rem;
}

.empty-state p {
  margin: 0 0 0.5rem 0;
  color: var(--app-text-muted);
  font-size: 1rem;
}

.empty-state small {
  color: #6e7681;
  font-size: 0.85rem;
}

@media (max-width: 900px) {
  .members-layout {
    grid-template-columns: 1fr;
  }

  .members-sidebar {
    order: -1;
    position: static;
  }
}

@media (max-width: 900px) {
  .members-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .members-grid {
    grid-template-columns: 1fr;
  }
}
</style>
