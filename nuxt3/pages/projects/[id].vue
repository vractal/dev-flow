<template>
  <div v-if="project" class="project-page">
    <!-- Header -->
    <div class="project-header">
      <div class="project-info">
        <div class="project-title-row">
          <NuxtLink
            to="/projects"
            class="back-btn"
            title="Voltar para projetos"
          >
            <i class="pi pi-arrow-left" />
          </NuxtLink>
          <span
            class="project-color"
            :style="{ backgroundColor: project.color || '#02d35f' }"
          />

          <h2 class="project-title">{{ project.name }}</h2>
          <p v-if="project.description" class="project-description">
            {{ project.description }}
          </p>
        </div>
        <!-- View Tabs (inline with title) -->
        <div class="view-tabs">
          <button
            class="view-tab"
            :class="{ active: showKanban }"
            @click="openKanban"
          >
            <i class="pi pi-th-large" />
            <span>Kanban</span>
          </button>
          <button
            class="view-tab"
            :class="{ active: showInformation }"
            @click="openInformation"
          >
            <i class="pi pi-info-circle" />
            <span>Informacoes</span>
          </button>
          <button
            class="view-tab"
            :class="{ active: showReport }"
            @click="openReport"
          >
            <i class="pi pi-file" />
            <span>Relatorios</span>
          </button>
          <button
            class="view-tab"
            :class="{ active: showNotes }"
            @click="openNotes"
          >
            <i class="pi pi-book" />
            <span>Notas</span>
          </button>
        </div>
      </div>
      <div class="project-actions">
        <button class="action-btn" @click="showProjectForm = true">
          <i class="pi pi-pencil" />
        </button>
        <button class="action-btn primary" @click="showCardForm = true">
          <i class="pi pi-plus" />
          <span>Adicionar cartao</span>
        </button>
      </div>
    </div>

    <!-- Content Area -->
    <div class="project-content">
      <Kanban v-if="showKanban" :cards="cards" :loading="cardsLoading" @change="cardSaved" />
      <Report v-if="showReport" :cards="cards" :project="project" />
      <Information v-if="showInformation" :project="project" />
      <div v-if="showNotes" class="notes-placeholder">
        <i class="pi pi-book" />
        <p>Notas em desenvolvimento</p>
      </div>
    </div>

    <!-- Project Form Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showProjectForm"
          class="modal-overlay"
          @click.self="showProjectForm = false"
        >
          <div class="modal-content project-modal">
            <button class="modal-close-btn" @click="showProjectForm = false">
              <i class="pi pi-times" />
            </button>
            <ProjectForm
              :edit="project"
              @change="projectSaved"
              @archived="projectArchived"
            />
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Card Form Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showCardForm"
          class="modal-overlay"
          @click.self="saveAndCloseCard"
        >
          <div class="modal-wrapper">
            <!-- Floating project badge above modal -->
            <div v-if="project" class="floating-project-badge">
              <span
                class="project-color-badge"
                :style="{ backgroundColor: project.color || '#02d35f' }"
              />
              <span class="project-name-badge">{{ project.name }}</span>
            </div>
            <div class="modal-content large card-modal">
              <button class="modal-close" @click="cancelCard">
                <i class="pi pi-times" />
              </button>
              <CardForm
                ref="cardFormRef"
                :project="project"
                @change="cardSaved"
                @cancel="cancelCard"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'
import { useCardsStore } from '~/stores/entities/cards'
import { useProjectsStore } from '~/stores/entities/projects'

const route = useRoute()
const router = useRouter()
const mainStore = useMainStore()
const cardsStore = useCardsStore()
const projectsStore = useProjectsStore()

const showProjectForm = ref(false)
const showCardForm = ref(false)
const showKanban = ref(true)
const showReport = ref(false)
const showInformation = ref(false)
const showNotes = ref(false)
const cardFormRef = ref(null)

const orgId = computed(() => mainStore.organization?._id)
const projectId = computed(() => String(route.params.id))

const projects = computed(() => orgId.value ? projectsStore.getProjects(orgId.value) : [])
const project = computed(() => {
  if (projects.value) {
    return projects.value.find((p) => p._id === projectId.value)
  }
  return null
})

// Get cards for this project from the cards store
const cards = computed(() => {
  if (!orgId.value) return []
  return cardsStore.getCardsByProject(orgId.value, projectId.value)
})

const cardsLoading = computed(() => orgId.value ? cardsStore.isLoading(orgId.value) : false)

// Load data when org changes - non-blocking, UI updates reactively
watch(orgId, (newOrgId) => {
  if (newOrgId) {
    console.log(`[PERF] projects/[id] watch triggered at ${Date.now()}, orgId: ${newOrgId}`)
    console.log('[PERF] projects/[id] checking store state before loadCards:',
      'byOrg keys:', Object.keys(cardsStore.byOrg),
      'has data for this org:', !!cardsStore.byOrg[newOrgId]?.cards?.length
    )
    // Don't await - let stores handle loading states
    // UI will update reactively via computed properties
    cardsStore.loadCards(newOrgId)
    projectsStore.loadProjects(newOrgId)
  }
}, { immediate: true })

function cardSaved() {
  if (orgId.value) {
    cardsStore.fetchCards(orgId.value)
  }
  showCardForm.value = false
}

async function saveAndCloseCard() {
  const formHasChanges =
    cardFormRef.value?.hasChanges?.value ?? cardFormRef.value?.hasChanges
  if (cardFormRef.value && formHasChanges) {
    await cardFormRef.value.save()
  } else {
    showCardForm.value = false
  }
}

function cancelCard() {
  showCardForm.value = false
}

function projectSaved() {
  showProjectForm.value = false
  if (orgId.value) {
    projectsStore.fetchProjects(orgId.value)
  }
}

function projectArchived() {
  projectSaved()
  router.push('/projects')
}

function openKanban() {
  showKanban.value = true
  showReport.value = false
  showInformation.value = false
  showNotes.value = false
}

function openReport() {
  showKanban.value = false
  showReport.value = true
  showInformation.value = false
  showNotes.value = false
}

function openInformation() {
  showKanban.value = false
  showReport.value = false
  showInformation.value = true
  showNotes.value = false
}

function openNotes() {
  showKanban.value = false
  showReport.value = false
  showInformation.value = false
  showNotes.value = true
}
</script>

<style scoped>
.project-page {
  height: 100%;
  background: var(--app-bg-primary);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.project-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  gap: 1rem;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--app-border-color);
}

.project-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  min-width: 0;
  flex-wrap: wrap;
}

.project-title-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--app-primary);
  text-decoration: none;
  border-radius: 6px;
  transition: all 0.15s;
}

.back-btn:hover {
  background: var(--app-primary-bg);
}

.back-btn i {
  font-size: 1rem;
}

.project-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

.project-title {
  margin: 0;
  color: var(--app-text-primary);
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.project-description {
  margin: 0;
  color: #6e7681;
  font-size: 0.85rem;
  margin-left: 0.75rem;
  padding-left: 0.75rem;
  border-left: 1px solid var(--app-border-color);
}

.project-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.15s;
}

.action-btn:hover {
  border-color: var(--app-primary);
  color: var(--app-primary);
}

.action-btn.primary {
  background: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
  font-weight: 500;
}

.action-btn.primary:hover {
  background: var(--app-primary-hover);
  border-color: var(--app-primary-hover);
}

/* View Tabs */
.view-tabs {
  display: flex;
  gap: 0.25rem;
  flex-wrap: wrap;
}

.view-tab {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.875rem;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--app-text-muted);
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.view-tab:hover {
  background: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.view-tab.active {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.view-tab i {
  font-size: 0.9rem;
}

/* Content */
.project-content {
  flex: 1;
  padding: 1rem 1.5rem 0.5rem;
  overflow: hidden;
  min-height: 0;
}

.notes-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  color: #484f58;
  text-align: center;
}

.notes-placeholder i {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.notes-placeholder p {
  margin: 0;
  font-size: 1rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-content {
  position: relative;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 16px;
  width: 100%;
  max-width: 560px;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
}

.modal-content.large {
  max-width: 900px;
}

.modal-content.project-modal {
  max-width: 520px;
  padding: 1.5rem;
}

.modal-close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: #6e7681;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.15s;
  z-index: 1;
}

.modal-close-btn:hover {
  background: rgba(248, 81, 73, 0.15);
  color: var(--app-danger);
}

.modal-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 900px;
  width: 100%;
}

.modal-content.card-modal {
  overflow: visible;
  max-height: none;
  width: 100%;
  padding: 1.5rem;
}

/* Floating project badge above modal */
.floating-project-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  margin-bottom: 0.75rem;
}

.project-color-badge {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.project-name-badge {
  color: var(--app-text-secondary);
  font-size: 0.85rem;
  font-weight: 500;
}

.modal-header .modal-close {
  position: static;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.15s;
}

.modal-header .modal-close:hover {
  background: rgba(248, 81, 73, 0.15);
  color: var(--app-danger);
}

/* Absolute positioned close for card modal */
.card-modal .modal-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(139, 148, 158, 0.1);
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.15s;
  z-index: 1;
}

.card-modal .modal-close:hover {
  background: rgba(248, 81, 73, 0.15);
  color: var(--app-danger);
}

/* Modal transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}

/* Responsive */
@media (max-width: 1024px) {
  .project-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .project-description {
    display: none;
  }
}

@media (max-width: 768px) {
  .project-header {
    padding: 0.75rem 1rem;
  }

  .project-title {
    font-size: 1rem;
  }

  .action-btn span {
    display: none;
  }

  .view-tab span {
    display: none;
  }

  .project-content {
    padding: 0.75rem 1rem 0.5rem;
  }
}

/* Force kanban card hover styles */
:deep(.kanban-card) {
  transition: all 0.2s ease;
}

:deep(.kanban-card:hover) {
  border-color: var(--app-primary) !important;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
}
</style>
