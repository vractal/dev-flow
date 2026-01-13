<template>
  <div :id="card._id" class="kanban-card">
    <!-- Due date badge -->
    <div class="date-badge">
      <span
        v-if="cardDueDate"
        class="badge"
        :class="dueDateBadgeClass"
      >
        <small>{{ cardDueDate }}</small>
      </span>
    </div>

    <div class="card-content" @dblclick="open">
      <!-- Project link when multiple -->
      <div v-if="multiple && card.project" class="project-row mb-2">
        <span class="project-dot" :style="{ backgroundColor: projectObject?.color || '#02d35f' }" />
        <NuxtLink :to="`/projects/${card.project._id || card.project}`" class="project-link">
          <small><strong>{{ projectName }}</strong></small>
        </NuxtLink>
      </div>

      <!-- Card title -->
      <div v-if="cardTitle" class="card-title mb-2">
        <span>{{ cardTitle }}</span>
      </div>



      <!-- Tags -->
      <div v-if="card.tags && card.tags.length" class="tags-row mb-3">
        <small v-for="(tag, index) in card.tags" :key="index" class="tag">
          #{{ tag }}
        </small>
      </div>

      <!-- Time tracking -->
      <div v-if="card.timeEntries && card.timeEntries.length" class="time-row mb-2">
        <i class="pi pi-clock mr-1" />
        <small>{{ totalTrackedTime }}</small>
      </div>
      <div v-else-if="card.time_spent || card.time_estimate" class="time-row mb-2">
        <i class="pi pi-clock mr-1" />
        <small>{{ card.time_spent || card.time_estimate }} h</small>
      </div>
    </div>

    <hr class="divider" />

    <!-- Footer: Comments and Status -->
    <div class="card-footer">
      <div class="footer-actions">
        <button
          class="btn btn-sm btn-outline-secondary"
          @click.stop="showComments = !showComments"
        >
          <i class="pi pi-comments" />
          <span v-if="commentsCount" class="ml-1">{{ commentsCount }}</span>
        </button>
        <button
          class="btn btn-sm btn-outline-secondary btn-archive"
          title="Arquivar card"
          @click.stop="archiveCard"
        >
          <i class="pi pi-inbox" />
        </button>
      </div>

      <div class="status-section">
        <div v-if="card.status === 'backlog'">
          <span v-if="card.reviewed" class="badge badge-success">Revisado</span>
          <small v-else class="text-muted">Aguardando revisao</small>
        </div>
        <div v-else class="d-flex align-items-center gap-2">
          <a href="#" @click.prevent="open">
            <small>{{ currentStatusName }}</small>
          </a>
          <button
            v-if="['ready_to_dev', 'ready_to_test'].includes(card.status)"
            class="btn btn-sm btn-outline-secondary"
            title="Iniciar"
            @click.stop="nextStatus"
          >
            <i class="pi pi-play" />
          </button>
          <button
            v-if="['developing', 'testing', 'ready_to_prod'].includes(card.status)"
            class="btn btn-sm btn-success"
            title="Finalizar"
            @click.stop="handleNextStatus"
          >
            <i class="pi pi-check" />
          </button>
        </div>
      </div>
    </div>

    <!-- Test instructions form -->
    <div v-if="showNextStatusForm && card.status === 'developing'" class="test-instructions pt-3">
      <div class="mb-3">
        <label class="form-label">Como testar essa funcionalidade?</label>
        <textarea v-model="testInstructions" class="form-control" rows="4" />
      </div>
      <button class="btn btn-success w-100" @click="nextStatus">
        <i class="pi pi-check mr-1" /> Finalizar
      </button>
    </div>

    <!-- Comments section -->
    <div v-if="showComments" class="pt-2">
      <Comments :target="target" @change="commentSaved" />
    </div>

    <!-- Edit modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCard" class="modal-overlay" @click.self="close">
          <div class="modal-wrapper">
            <!-- Floating project badge above modal -->
            <div v-if="projectObject" class="floating-project-badge">
              <span
                class="project-color-badge"
                :style="{ backgroundColor: projectObject.color || '#02d35f' }"
              />
              <span class="project-name-badge">{{ projectObject.name }}</span>
            </div>
            <div class="modal-content">
              <button class="modal-close" @click="close">
                <i class="pi pi-times" />
              </button>
              <CardForm
                :project="projectObject"
                :edit="card"
                @change="cardChanged"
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
import columns from '~/content/columns.json'

const props = defineProps({
  card: {
    type: Object,
    required: true,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['change'])

const route = useRoute()
const router = useRouter()
const { user, getAuthHeader } = useAuth()
const mainStore = useMainStore()

const showComments = ref(false)
const showNextStatusForm = ref(false)
const testInstructions = ref(props.card.test_instructions || '')
const comments = ref([])

// Lazy modal state - only becomes reactive when card is opened
const showCard = ref(false)

// Check route only when there's a card query param (not for every card)
watch(
  () => route.query.card,
  (cardId) => {
    showCard.value = cardId === props.card._id
  },
  { immediate: true }
)

const target = computed(() => `card-${props.card._id}`)

const cardTitle = computed(() => {
  const text = props.card.title || props.card.note || ''
  return text.replace(/(<([^>]+)>)/gi, '')
})

const projectName = computed(() => {
  if (typeof props.card.project === 'object') {
    return props.card.project.name
  }
  const project = mainStore.projects.find(p => p._id === props.card.project)
  return project?.name || ''
})

// Get full project object for the edit modal
const projectObject = computed(() => {
  if (typeof props.card.project === 'object') {
    return props.card.project
  }
  return mainStore.projects.find(p => p._id === props.card.project) || null
})

const memberIds = computed(() => {
  if (!props.card.members) return []
  return props.card.members.map(m => {
    if (typeof m === 'string') return m
    return m._id || m.id || m
  })
})

const warningDaysInMili = 3 * 24 * 60 * 60 * 1000

const timeToDueDate = computed(() => {
  if (!props.card.due_date) return null
  const today = new Date().getTime()
  const dueDate = new Date(props.card.due_date).getTime()
  return today - dueDate
})

const cardDueDate = computed(() => {
  if (!props.card.due_date) return null
  return new Date(props.card.due_date).toLocaleDateString('pt-BR')
})

const dueDateBadgeClass = computed(() => {
  if (!timeToDueDate.value) return ''
  if (timeToDueDate.value > 0) return 'badge-danger'
  if (timeToDueDate.value * -1 < warningDaysInMili) return 'badge-warning'
  return 'badge-secondary'
})

// Pre-computed status list - shared across all card instances
const statusList = Object.keys(columns).flatMap((cid) =>
  columns[cid].status.map((status) => status)
)

const currentStatusName = computed(() => {
  const status = statusList.find(s => s.id === props.card.status)
  return status?.name || props.card.status
})

const commentsCount = computed(() => comments.value.length)

const totalTrackedTime = computed(() => {
  if (!props.card.timeEntries || !props.card.timeEntries.length) return '0h'
  const totalMs = props.card.timeEntries.reduce((acc, e) => {
    if (!e.startTime || !e.endTime) return acc
    return acc + (new Date(e.endTime).getTime() - new Date(e.startTime).getTime())
  }, 0)
  const totalMinutes = Math.floor(totalMs / 60000)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return h ? `${h}h ${m}m` : `${m}m`
})

function open() {
  router.push({ path: route.path, query: { card: props.card._id } })
}

function close() {
  router.push({ path: route.path })
}

function cardChanged(card) {
  close()
  emit('change', card)
}

function handleNextStatus() {
  if (props.card.status === 'developing' && !props.card.test_instructions && !showNextStatusForm.value) {
    showNextStatusForm.value = true
  } else {
    nextStatus()
  }
}

async function nextStatus() {
  const statusIndex = statusList.findIndex(s => s.id === props.card.status)
  if (statusIndex === -1 || statusIndex >= statusList.length - 1) return

  const members = [...memberIds.value]
  if (props.card.status.startsWith('ready_to_') && user.value) {
    const userId = user.value._id || user.value.id
    if (!members.includes(userId?.toString())) {
      members.push(userId.toString())
    }
  }

  try {
    await $fetch(`/api/cards/${props.card._id}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: {
        status: statusList[statusIndex + 1].id,
        test_instructions: testInstructions.value,
        members,
      },
    })
    showNextStatusForm.value = false
    emit('change', props.card)
  } catch (error) {
    console.error('Error updating card status:', error)
  }
}

function commentSaved(comment) {
  comments.value.push(comment)
}

async function archiveCard() {
  if (!confirm('Arquivar este card?')) return

  try {
    await $fetch(`/api/cards/${props.card._id}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: { archived: true },
    })
    emit('change', props.card)
  } catch (error) {
    console.error('Error archiving card:', error)
  }
}
</script>

<style scoped>
.kanban-card {
  position: relative;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  padding: 1rem;
  padding-top: 1.25rem;
  cursor: grab;
  transition: all 0.2s ease;
  max-width: 100%;
}

.kanban-card:active {
  cursor: grabbing;
}

.kanban-card:hover {
  border-color: var(--app-primary);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
}

.date-badge {
  position: absolute;
  top: -6px;
  right: 8px;
  z-index: 1;
}

.badge {
  font-size: 0.7rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.badge-danger {
  background-color: var(--app-danger);
  color: #fff;
}

.badge-warning {
  background-color: var(--app-warning);
  color: #fff;
}

.badge-success {
  background-color: var(--app-primary);
  color: var(--app-text-inverse);
}

.badge-secondary {
  background-color: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.project-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.project-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.project-link {
  color: var(--app-text-secondary);
  text-decoration: none;
}

.project-link:hover {
  text-decoration: underline;
}

.card-title {
  font-size: 1.05rem;
  color: var(--app-text-secondary);
  line-height: 1.45;
  font-weight: 500;
}

.members-row {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-wrap: wrap;
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  color: var(--app-text-muted);
}

.time-row {
  display: flex;
  align-items: center;
  color: var(--app-text-muted);
}

.divider {
  border-color: var(--app-border-color);
  margin: 0.75rem 0;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-archive {
  opacity: 0;
  transition: opacity 0.15s;
}

.kanban-card:hover .btn-archive {
  opacity: 1;
}

.btn-archive:hover {
  color: var(--app-warning) !important;
  border-color: var(--app-warning) !important;
}

.status-section {
  text-align: right;
}

.btn-outline-secondary {
  border-color: var(--app-border-color);
  color: var(--app-text-muted);
  background: transparent;
  padding: 0.25rem 0.5rem;
}

.btn-outline-secondary:hover {
  background-color: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.btn-success {
  background-color: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
  padding: 0.25rem 0.5rem;
}

.test-instructions {
  border-top: 1px solid var(--app-border-color);
  margin-top: 0.5rem;
}

.form-control {
  background-color: var(--app-bg-primary);
  border-color: var(--app-border-color);
  color: var(--app-text-secondary);
}

.form-control:focus {
  background-color: var(--app-bg-primary);
  border-color: var(--app-primary);
  color: var(--app-text-secondary);
  box-shadow: none;
}

.form-label {
  color: var(--app-text-muted);
  font-size: 0.85rem;
}

.gap-2 {
  gap: 0.5rem;
}

.card-content {
  cursor: pointer;
}

/* Modal styles */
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
  max-width: 900px;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
  padding: 1.5rem;
}

.modal-close {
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

.modal-close:hover {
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

.modal-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 900px;
  width: 100%;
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
</style>
