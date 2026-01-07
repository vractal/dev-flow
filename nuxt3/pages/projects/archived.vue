<template>
  <div class="archived-page">
    <!-- Header -->
    <div class="archived-header">
      <div class="header-left">
        <NuxtLink to="/projects" class="back-link">
          <i class="pi pi-arrow-left" />
        </NuxtLink>
        <h1>Cards Arquivados</h1>
        <span class="cards-count">{{ cards.length }} cards</span>
      </div>
      <div class="header-right">
        <InputText
          v-model="searchQuery"
          placeholder="Buscar cards..."
          class="search-input"
        />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-container">
      <ProgressSpinner />
    </div>

    <!-- Empty state -->
    <div v-else-if="filteredCards.length === 0" class="empty-state">
      <i class="pi pi-inbox empty-icon" />
      <p v-if="searchQuery">Nenhum card encontrado para "{{ searchQuery }}"</p>
      <p v-else>Nenhum card arquivado</p>
    </div>

    <!-- Cards list -->
    <div v-else class="cards-list">
      <div
        v-for="card in filteredCards"
        :key="card._id"
        class="archived-card"
      >
        <div class="card-main">
          <div class="card-project" v-if="card.project">
            <span
              class="project-dot"
              :style="{ backgroundColor: card.project.color || '#02d35f' }"
            />
            <span class="project-name">{{ card.project.name }}</span>
          </div>
          <div class="card-title">{{ card.title }}</div>
          <div class="card-meta">
            <span class="meta-item">
              <i class="pi pi-calendar" />
              Arquivado em {{ formatDate(card.updatedAt) }}
            </span>
            <span v-if="card.tags?.length" class="meta-item tags">
              <span v-for="tag in card.tags" :key="tag" class="tag">#{{ tag }}</span>
            </span>
          </div>
        </div>
        <div class="card-actions">
          <Button
            icon="pi pi-replay"
            label="Restaurar"
            severity="secondary"
            size="small"
            @click="unarchiveCard(card)"
          />
          <Button
            icon="pi pi-trash"
            severity="danger"
            size="small"
            outlined
            @click="deleteCard(card)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'

const mainStore = useMainStore()
const { getAuthHeader } = useAuth()

const cards = ref([])
const loading = ref(true)
const searchQuery = ref('')

const orgId = computed(() => mainStore.organization?._id)

const filteredCards = computed(() => {
  if (!searchQuery.value) return cards.value
  const query = searchQuery.value.toLowerCase()
  return cards.value.filter(card =>
    card.title?.toLowerCase().includes(query) ||
    card.project?.name?.toLowerCase().includes(query) ||
    card.tags?.some(tag => tag.toLowerCase().includes(query))
  )
})

async function loadArchivedCards() {
  if (!orgId.value) return

  loading.value = true
  try {
    cards.value = await $fetch('/api/cards/archived', {
      params: { organizationId: orgId.value },
      headers: getAuthHeader(),
    })
  } catch (error) {
    console.error('Error loading archived cards:', error)
  } finally {
    loading.value = false
  }
}

async function unarchiveCard(card) {
  try {
    await $fetch(`/api/cards/${card._id}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: { archived: false },
    })
    cards.value = cards.value.filter(c => c._id !== card._id)
  } catch (error) {
    console.error('Error unarchiving card:', error)
  }
}

async function deleteCard(card) {
  if (!confirm('Excluir este card permanentemente? Esta ação não pode ser desfeita.')) return

  try {
    await $fetch(`/api/cards/${card._id}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    })
    cards.value = cards.value.filter(c => c._id !== card._id)
  } catch (error) {
    console.error('Error deleting card:', error)
  }
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

watch(orgId, () => {
  loadArchivedCards()
}, { immediate: true })
</script>

<style scoped>
.archived-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  overflow: hidden;
}

.archived-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  color: var(--app-text-muted);
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  transition: all 0.15s;
}

.back-link:hover {
  color: var(--app-text-primary);
  border-color: var(--app-primary);
}

h1 {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--app-text-primary);
  margin: 0;
}

.cards-count {
  background: var(--app-bg-tertiary);
  color: var(--app-text-muted);
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.85rem;
}

.search-input {
  width: 280px;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: var(--app-text-muted);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.cards-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  overflow-y: auto;
  flex: 1;
}

.archived-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  transition: border-color 0.15s;
}

.archived-card:hover {
  border-color: var(--app-border-hover);
}

.card-main {
  flex: 1;
  min-width: 0;
}

.card-project {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.project-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.project-name {
  font-size: 0.8rem;
  color: var(--app-text-muted);
}

.card-title {
  font-size: 1rem;
  font-weight: 500;
  color: var(--app-text-primary);
  margin-bottom: 0.5rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.8rem;
  color: var(--app-text-muted);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.tags {
  display: flex;
  gap: 0.5rem;
}

.tag {
  color: var(--app-text-muted);
}

.card-actions {
  display: flex;
  gap: 0.5rem;
  margin-left: 1rem;
}
</style>
