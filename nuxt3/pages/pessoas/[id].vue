<template>
  <div class="member-page">
    <div class="member-layout">
      <!-- Main Content -->
      <div class="member-main">
        <!-- Back Navigation -->
        <NuxtLink to="/members" class="back-link">
          <i class="pi pi-arrow-left" />
          Voltar para membros
        </NuxtLink>

        <div v-if="member" class="member-profile-card">
          <!-- Profile Header -->
          <div class="profile-header">
            <AppAvatar
              :src="member.avatarUrl"
              :name="member.name"
              size="120px"
            />
            <div class="profile-info">
              <h1 class="profile-name">{{ member.name || 'Sem nome' }}</h1>
              <p v-if="member.username" class="profile-username">@{{ member.username }}</p>
              <p class="profile-email">
                <i class="pi pi-envelope" />
                {{ member.email }}
              </p>
            </div>
          </div>

          <!-- Profile Stats -->
          <div class="profile-stats">
            <div class="stat-item">
              <i class="pi pi-building" />
              <span class="stat-label">Organizacao</span>
              <span class="stat-value">{{ organizationName }}</span>
            </div>
            <div class="stat-item">
              <i class="pi pi-calendar" />
              <span class="stat-label">Membro desde</span>
              <span class="stat-value">{{ memberSince }}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="profile-actions">
            <button v-if="member.email" class="btn-action" @click="sendEmail">
              <i class="pi pi-send" />
              Enviar email
            </button>
          </div>
        </div>

        <div v-else class="not-found">
          <i class="pi pi-user-minus" />
          <h3>Membro nao encontrado</h3>
          <p>Este membro nao existe ou foi removido da organizacao.</p>
          <NuxtLink to="/members" class="btn-back">
            <i class="pi pi-arrow-left" />
            Voltar para membros
          </NuxtLink>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="member-sidebar">
        <Sidebar />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMainStore } from '~/stores/main'

const route = useRoute()
const mainStore = useMainStore()

const member = computed(() => {
  const members = mainStore.organization?.members || []
  return members.find((m: any) => (m._id || m.id) === route.params.id)
})

const organizationName = computed(() => mainStore.organization?.name || 'N/A')

const memberSince = computed(() => {
  // If member has joinedAt or createdAt, format it
  const date = member.value?.joinedAt || member.value?.createdAt
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('pt-BR', {
    year: 'numeric',
    month: 'long',
  })
})

function sendEmail() {
  if (member.value?.email) {
    window.location.href = `mailto:${member.value.email}`
  }
}

onMounted(() => {
  // Ensure organization data is loaded
  if (mainStore.organization?._id && !mainStore.organization?.members?.length) {
    mainStore.loadOrganization(mainStore.organization._id)
  }
})
</script>

<style scoped>
.member-page {
  padding: 1.5rem;
  display: flex;
  justify-content: center;
}

.member-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 1.5rem;
  width: 100%;
  max-width: 1100px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--app-text-muted);
  font-size: 0.9rem;
  text-decoration: none;
  margin-bottom: 1.5rem;
  transition: color 0.15s ease;
}

.back-link:hover {
  color: var(--app-primary);
}

.member-profile-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  overflow: hidden;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 2rem;
  background: linear-gradient(135deg, var(--app-bg-tertiary) 0%, var(--app-bg-secondary) 100%);
  border-bottom: 1px solid var(--app-border-color);
}

.profile-info {
  flex: 1;
}

.profile-name {
  margin: 0 0 0.25rem 0;
  color: var(--app-text-primary);
  font-size: 1.75rem;
  font-weight: 600;
}

.profile-username {
  margin: 0 0 0.75rem 0;
  color: var(--app-info);
  font-size: 1rem;
}

.profile-email {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  color: var(--app-text-muted);
  font-size: 0.9rem;
}

.profile-email i {
  font-size: 0.85rem;
}

.profile-stats {
  display: flex;
  gap: 2rem;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid var(--app-border-color);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-item i {
  font-size: 1rem;
  color: var(--app-info);
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.75rem;
  color: #6e7681;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 0.9rem;
  color: var(--app-text-secondary);
  font-weight: 500;
}

.profile-actions {
  display: flex;
  gap: 0.75rem;
  padding: 1.5rem 2rem;
}

.btn-action {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-action:hover {
  background: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
}

.member-sidebar {
  position: sticky;
  top: 1.5rem;
  height: fit-content;
}

.not-found {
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

.not-found i {
  font-size: 3.5rem;
  color: #484f58;
  margin-bottom: 1.5rem;
}

.not-found h3 {
  margin: 0 0 0.5rem 0;
  color: var(--app-text-primary);
  font-size: 1.25rem;
}

.not-found p {
  margin: 0 0 1.5rem 0;
  color: var(--app-text-muted);
  font-size: 0.9rem;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.15s ease;
}

.btn-back:hover {
  border-color: var(--app-primary);
  color: var(--app-primary);
}

@media (max-width: 900px) {
  .member-layout {
    grid-template-columns: 1fr;
  }

  .member-sidebar {
    order: -1;
    position: static;
  }
}

@media (max-width: 600px) {
  .profile-header {
    flex-direction: column;
    text-align: center;
  }

  .profile-stats {
    flex-direction: column;
    gap: 1rem;
  }

  .profile-email {
    justify-content: center;
  }
}
</style>
