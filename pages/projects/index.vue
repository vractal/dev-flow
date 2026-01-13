<template>
  <div class="projects-page">
    <!-- Header -->
    <div class="projects-header">
      <div class="projects-tabs">
        <NuxtLink
          v-for="project in projects"
          :key="project._id"
          :to="`/projects/${project._id}`"
          class="project-tab"
        >
          <span
            class="project-color"
            :style="{ backgroundColor: project.color || '#02d35f' }"
          />
          {{ project.name }}
        </NuxtLink>
        <button class="add-project-btn" @click="showProjectForm = true">
          <i class="pi pi-plus" />
        </button>
      </div>
      <div class="header-actions">
        <NuxtLink to="/projects/archived" class="archived-link" title="Ver cards arquivados">
          <i class="pi pi-inbox" />
        </NuxtLink>
        <button class="add-card-btn" @click="showCardForm = true">
          <i class="pi pi-plus" />
          <span>Adicionar cartao</span>
        </button>
      </div>
    </div>

    <!-- Kanban Board -->
    <Kanban :cards="cards" :loading="cardsLoading" multiple @change="mainStore.refreshCards()" />

    <!-- Project Form Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showProjectForm" class="modal-overlay" @click.self="showProjectForm = false">
          <div class="modal-content project-modal">
            <button class="modal-close-btn" @click="showProjectForm = false">
              <i class="pi pi-times" />
            </button>
            <ProjectForm @change="projectSaved" />
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Card Form Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCardForm" class="modal-overlay" @click.self="saveAndCloseCard">
          <div class="modal-wrapper">
            <!-- Floating project badge above modal -->
            <div v-if="cardFormRef?.selectedProject" class="floating-project-badge">
              <span class="project-color-badge" :style="{ backgroundColor: cardFormRef.selectedProject.color || '#02d35f' }" />
              <span class="project-name-badge">{{ cardFormRef.selectedProject.name }}</span>
              <button type="button" class="clear-project-btn" @click="cardFormRef.clearProject()">
                <i class="pi pi-times" />
              </button>
            </div>
            <div class="modal-content large card-modal">
              <button class="modal-close" @click="cancelCard">
                <i class="pi pi-times" />
              </button>
              <CardForm ref="cardFormRef" @change="cardSaved" @cancel="cancelCard" />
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

const mainStore = useMainStore()
const cardsStore = useCardsStore()
const projectsStore = useProjectsStore()

const showCardForm = ref(false)
const showProjectForm = ref(false)
const cardFormRef = ref(null)

const orgId = computed(() => mainStore.organization?._id)
const projects = computed(() => orgId.value ? projectsStore.getProjects(orgId.value) : [])
const cards = computed(() => orgId.value ? cardsStore.getCards(orgId.value) : [])
const cardsLoading = computed(() => orgId.value ? cardsStore.isLoading(orgId.value) : false)

// Load data when org changes - non-blocking, UI updates reactively
watch(orgId, (newOrgId) => {
  if (newOrgId) {
    console.log(`[PERF] projects/index watch triggered at ${Date.now()}, orgId: ${newOrgId}`)
    console.log('[PERF] projects/index checking store state before loadCards:',
      'byOrg keys:', Object.keys(cardsStore.byOrg),
      'has data for this org:', !!cardsStore.byOrg[newOrgId]?.cards?.length
    )
    console.time('[PERF] projects/index store loads started')
    // Don't await - let stores handle loading states
    // UI will update reactively via computed properties
    cardsStore.loadCards(newOrgId)
    projectsStore.loadProjects(newOrgId)
    console.timeEnd('[PERF] projects/index store loads started')
  }
}, { immediate: true })

function projectSaved() {
  showProjectForm.value = false
  if (orgId.value) {
    projectsStore.fetchProjects(orgId.value)
  }
}

function cardSaved() {
  showCardForm.value = false
  mainStore.refreshCards()
}

async function saveAndCloseCard() {
  // Call save method directly on the form when clicking outside
  const formHasChanges = cardFormRef.value?.hasChanges?.value ?? cardFormRef.value?.hasChanges
  if (cardFormRef.value && formHasChanges) {
    await cardFormRef.value.save()
  } else {
    showCardForm.value = false
  }
}

function cancelCard() {
  showCardForm.value = false
}
</script>

<style scoped>
.projects-page {
  height: 100%;
  background: var(--app-bg-primary);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 1rem 1.5rem 0.5rem;
  gap: 1rem;
}

.projects-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.projects-tabs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.project-tab {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.85rem;
  text-decoration: none;
  transition: all 0.15s;
}

.project-tab:hover {
  border-color: var(--app-primary);
  color: var(--app-text-secondary);
}

.project-color {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.add-project-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--app-bg-tertiary);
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.archived-link {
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

.archived-link:hover {
  color: var(--app-text-primary);
  border-color: var(--app-primary);
  background: var(--app-bg-tertiary);
}

.add-card-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--app-primary);
  border: none;
  border-radius: 6px;
  color: var(--app-text-inverse);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.add-card-btn:hover {
  background: var(--app-primary-hover);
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

.clear-project-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background: none;
  border: none;
  color: #6e7681;
  cursor: pointer;
  border-radius: 4px;
  margin-left: 0.25rem;
  transition: all 0.15s;
}

.clear-project-btn:hover {
  background: rgba(248, 81, 73, 0.2);
  color: var(--app-danger);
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
@media (max-width: 768px) {
  .projects-page {
    padding: 1rem;
  }

  .add-card-btn span {
    display: none;
  }

  .project-tab {
    padding: 0.4rem 0.75rem;
    font-size: 0.8rem;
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
