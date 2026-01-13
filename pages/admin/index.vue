<template>
  <div class="dashboard-page">
    <div class="dashboard-layout">
      <!-- Projects Sidebar -->
      <div class="dashboard-sidebar">
        <!-- Projects Card -->
        <div class="sidebar-card">
          <div class="card-header">
            <h3>Projetos</h3>
            <button class="add-project-btn" title="Novo projeto">
              <i class="pi pi-plus" />
            </button>
          </div>
          <div class="projects-list">
            <NuxtLink
              v-for="project in projects"
              :key="project._id"
              :to="`/projects/${project._id}`"
              class="project-item"
            >
              <span
                class="project-dot"
                :style="{ backgroundColor: project.color || '#02d35f' }"
              />
              <span class="project-name">{{ project.name }}</span>
            </NuxtLink>
            <div v-if="!projects?.length" class="empty-projects">
              <p>Nenhum projeto</p>
            </div>
          </div>
        </div>

        <!-- Paginas Marcadas Card -->
        <div
          v-if="wikiHomePage || dashboardWikiPages.length"
          class="sidebar-card"
        >
          <div class="card-header">
            <h3>
              <i class="pi pi-bookmark" />
              Paginas Marcadas
            </h3>
          </div>
          <div class="wiki-pages-list">
            <!-- Homepage first -->
            <NuxtLink
              v-if="wikiHomePage"
              :to="`/wiki/${wikiHomePage.id}`"
              class="wiki-page-link"
            >
              <i
                :class="
                  wikiHomePage.type === 'page'
                    ? 'pi pi-th-large'
                    : 'pi pi-file-edit'
                "
              />
              <span>{{ wikiHomePage.title || 'Sem titulo' }}</span>
              <i class="pi pi-home page-badge" title="Pagina inicial" />
            </NuxtLink>
            <!-- Other marked pages -->
            <NuxtLink
              v-for="page in dashboardWikiPages"
              :key="page.id"
              :to="`/wiki/${page.id}`"
              class="wiki-page-link"
            >
              <i
                :class="
                  page.type === 'page' ? 'pi pi-th-large' : 'pi pi-file-edit'
                "
              />
              <span>{{ page.title || 'Sem titulo' }}</span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="dashboard-main">
        <div class="cards-grid">
          <!-- My Active -->
          <div class="cards-column">
            <div class="column-header">
              <h3>Cartões ativos</h3>
              <span class="column-count active">{{
                cards?.active?.length || 0
              }}</span>
            </div>
            <div class="column-content">
              <KanbanCard
                v-for="card in cards?.active"
                :key="card._id"
                :card="card"
                multiple
                @change="loadCards"
              />
              <div v-if="!cards?.active?.length" class="empty-column">
                <i class="pi pi-check-circle" />
                <p>Nenhum item ativo</p>
              </div>
            </div>
          </div>

          <!-- My Queue -->
          <div class="cards-column">
            <div class="column-header">
              <h3>Não iniciadas</h3>
              <span class="column-count">{{
                cards?.backlog?.length || 0
              }}</span>
            </div>
            <div class="column-content">
              <KanbanCard
                v-for="card in cards?.backlog"
                :key="card._id"
                :card="card"
                multiple
                @change="loadCards"
              />
              <div v-if="!cards?.backlog?.length" class="empty-column">
                <i class="pi pi-inbox" />
                <p>Nenhum item na fila</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'
import { useCardsStore } from '~/stores/entities/cards'
import { useWikiStore } from '~/stores/wiki'

const { user } = useAuth()
const mainStore = useMainStore()
const cardsStore = useCardsStore()
const wikiStore = useWikiStore()

const orgId = computed(() => mainStore.organization?._id)
const userId = computed(() => user.value?._id)

// Get user's cards from the store (no direct $fetch!)
const cards = computed(() => {
  if (!orgId.value || !userId.value) return { backlog: [], active: [] }
  return cardsStore.getMyCards(orgId.value, userId.value)
})

const projects = computed(() => mainStore.projects || [])
const wikiHomePage = computed(() => {
  if (!wikiStore.homeNoteId) return null
  return wikiStore.notes.find((n) => n.id === wikiStore.homeNoteId)
})
const dashboardWikiPages = computed(() => {
  if (!wikiStore.dashboardNoteIds.length) return []
  return wikiStore.dashboardNoteIds
    .map((id) => wikiStore.notes.find((n) => n.id === id))
    .filter(Boolean)
})

// Reload cards from store
function loadCards() {
  if (orgId.value) {
    cardsStore.loadCards(orgId.value, true) // force refresh
  }
}

// Check if org wiki data needs loading
function needsWikiLoad(orgId) {
  const orgData = wikiStore.byOrg[orgId]
  return !orgData || (!orgData.notes.length && !orgData.folders.length && !orgData.loadedAt)
}

// Load cards and wiki when organization is available - non-blocking
watch(
  () => mainStore.organization,
  (org) => {
    if (org) {
      // Load cards through the store - non-blocking, UI updates reactively
      cardsStore.loadCards(org._id)
      // Set current org for wiki
      wikiStore.setCurrentOrg(org._id)
      // Load wiki data for the dashboard if needed
      if (needsWikiLoad(org._id)) {
        wikiStore.loadAll(org._id)
      }
      wikiStore.loadHomeNote(org._id)
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.dashboard-page {
  height: 100%;
  background: var(--app-bg-primary);
  overflow: hidden;
}

.dashboard-layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 1.5rem;
  height: 100%;
  padding: 1rem 1.5rem 0.5rem;
}

/* Sidebar */
.dashboard-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
}

.sidebar-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--app-border-color);
}

.card-header h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 0.95rem;
  font-weight: 600;
}

.card-header h3 i {
  color: var(--app-primary);
  font-size: 0.9rem;
}

.add-project-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-muted);
  cursor: pointer;
  transition: all 0.15s;
}

.add-project-btn:hover {
  border-color: var(--app-primary);
  color: var(--app-primary);
}

.projects-list {
  display: flex;
  flex-direction: column;
  padding: 0.5rem;
  max-height: 250px;
  overflow-y: auto;
}

.project-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  background: transparent;
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  text-decoration: none;
  transition: all 0.15s;
}

.project-item:hover {
  background: var(--app-bg-tertiary);
}

.project-item.router-link-active {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.project-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.project-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-projects {
  padding: 1.5rem 1rem;
  text-align: center;
  color: #6e7681;
  font-size: 0.85rem;
}

.empty-projects p {
  margin: 0;
}

/* Wiki Pages List */
.wiki-pages-list {
  display: flex;
  flex-direction: column;
  padding: 0.5rem;
  gap: 0.25rem;
  max-height: 250px;
  overflow-y: auto;
}

.wiki-page-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  background: transparent;
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.85rem;
  text-decoration: none;
  transition: all 0.15s;
}

.wiki-page-link:hover {
  background: var(--app-bg-tertiary);
}

.wiki-page-link > i:first-child {
  color: var(--app-text-muted);
  font-size: 1rem;
  flex-shrink: 0;
}

.wiki-page-link span {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.page-badge {
  font-size: 0.75rem;
  color: var(--app-primary);
  flex-shrink: 0;
}

/* Main Content */
.dashboard-main {
  overflow-y: auto;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.cards-column {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  overflow: hidden;
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--app-border-color);
}

.column-header h3 {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 0.95rem;
  font-weight: 600;
}

.column-count {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 0.5rem;
  background: var(--app-bg-tertiary);
  border-radius: 12px;
  color: var(--app-text-muted);
  font-size: 0.8rem;
  font-weight: 500;
}

.column-count.active {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.column-content {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 300px;
}

.empty-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  color: #484f58;
  text-align: center;
}

.empty-column i {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

.empty-column p {
  margin: 0;
  font-size: 0.9rem;
}

/* Responsive */
@media (max-width: 1200px) {
  .cards-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .dashboard-layout {
    grid-template-columns: 1fr;
    padding: 1rem;
  }

  .dashboard-sidebar {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .sidebar-card {
    flex: 1;
    min-width: 200px;
  }

  .wiki-pages-list {
    display: none;
  }
}
</style>
