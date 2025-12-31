<template>
  <div :id="card._id" class="kanban-card" @dblclick="open">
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

    <div class="pointer" @click="open">
      <!-- Project link when multiple -->
      <div v-if="multiple && card.project" class="mb-2">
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
      <div>
        <button
          class="btn btn-sm btn-outline-secondary"
          @click.stop="showComments = !showComments"
        >
          <i class="pi pi-comments" />
          <span v-if="commentsCount" class="ml-1">{{ commentsCount }}</span>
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
          <div class="modal-content">
            <button class="modal-close" @click="close">
              <i class="pi pi-times" />
            </button>
            <FormCardForm
              :project="card.project"
              :edit="card"
              @change="cardChanged"
            />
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

const showCard = computed(() => {
  return route.query.card === props.card._id
})

const statusList = computed(() => {
  const list = []
  Object.keys(columns).forEach((cid) => {
    columns[cid].status.forEach((status) => {
      list.push(status)
    })
  })
  return list
})

const currentStatusName = computed(() => {
  const status = statusList.value.find(s => s.id === props.card.status)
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
  const statusIndex = statusList.value.findIndex(s => s.id === props.card.status)
  if (statusIndex === -1 || statusIndex >= statusList.value.length - 1) return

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
        status: statusList.value[statusIndex + 1].id,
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
</script>

<style scoped>
.kanban-card {
  position: relative;
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.kanban-card:hover {
  border-color: #02d35f;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.date-badge {
  position: absolute;
  top: -10px;
  right: -6px;
  z-index: 1;
}

.badge {
  font-size: 0.7rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.badge-danger {
  background-color: #f85149;
  color: #fff;
}

.badge-warning {
  background-color: #d29922;
  color: #fff;
}

.badge-success {
  background-color: #238636;
  color: #fff;
}

.badge-secondary {
  background-color: #30363d;
  color: #c9d1d9;
}

.project-link {
  color: #58a6ff;
  text-decoration: none;
}

.project-link:hover {
  text-decoration: underline;
}

.card-title {
  font-size: 0.95rem;
  color: #c9d1d9;
  line-height: 1.4;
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
  color: #8b949e;
}

.time-row {
  display: flex;
  align-items: center;
  color: #8b949e;
}

.divider {
  border-color: #30363d;
  margin: 0.75rem 0;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-section {
  text-align: right;
}

.btn-outline-secondary {
  border-color: #30363d;
  color: #8b949e;
  background: transparent;
  padding: 0.25rem 0.5rem;
}

.btn-outline-secondary:hover {
  background-color: #30363d;
  color: #c9d1d9;
}

.btn-success {
  background-color: #238636;
  border-color: #238636;
  color: #fff;
  padding: 0.25rem 0.5rem;
}

.test-instructions {
  border-top: 1px solid #30363d;
  margin-top: 0.5rem;
}

.form-control {
  background-color: #0d1117;
  border-color: #30363d;
  color: #c9d1d9;
}

.form-control:focus {
  background-color: #0d1117;
  border-color: #02d35f;
  color: #c9d1d9;
  box-shadow: none;
}

.form-label {
  color: #8b949e;
  font-size: 0.85rem;
}

.gap-2 {
  gap: 0.5rem;
}

.pointer {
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
  background: #161b22;
  border: 1px solid #30363d;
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
  color: #8b949e;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.15s;
  z-index: 1;
}

.modal-close:hover {
  background: rgba(248, 81, 73, 0.15);
  color: #f85149;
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
</style>
