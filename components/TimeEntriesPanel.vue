<template>
  <div class="time-entries-wrapper">
    <div class="tracked-time-display" @click="toggleEntries">
      <i class="pi pi-clock" />
      <span class="tracked-time">{{ totalTrackedTime }}</span>
      <small class="edit-hint">(editar)</small>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showEntries" class="modal-overlay" @click.self="toggleEntries">
          <div class="modal-content">
            <div class="modal-header">
              <h3>
                <i class="pi pi-clock" />
                Registros de Tempo
              </h3>
              <button class="modal-close" @click="toggleEntries">
                <i class="pi pi-times" />
              </button>
            </div>
            <div class="modal-body">
              <div v-if="timeEntries.length" class="entries-list">
                <div v-for="entry in timeEntries" :key="entry._id" class="entry-card">
                  <div class="entry-header">
                    <span class="entry-title">
                      {{ entry.description || 'Sessao sem descricao' }}
                    </span>
                    <span class="entry-duration">{{ formatDuration(entry) }}</span>
                  </div>
                  <div class="entry-meta">
                    {{ formatMinimal(entry) }}
                  </div>
                  <div v-if="entry.projectId || entry.userId" class="entry-chips">
                    <span v-if="entry.projectId" class="chip">
                      Projeto: {{ entry.projectId.name || entry.projectId }}
                    </span>
                    <span v-if="entry.userId" class="chip user-chip">
                      <i class="pi pi-user" />
                      {{ entry.userId.name || entry.userId.email || entry.userId }}
                    </span>
                  </div>
                </div>
              </div>
              <div v-else class="empty-state">
                <i class="pi pi-clock" />
                <p>Nenhum registro de tempo</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { useTimeStore } from '~/stores/time'

const props = defineProps({
  cardId: {
    type: String,
    required: true,
  },
  entries: {
    type: Array,
    default: () => [],
  },
})

const timeStore = useTimeStore()

const showEntries = ref(false)
const timeEntries = ref([])

const totalTrackedTime = computed(() => {
  if (!timeEntries.value.length) return '0h registradas'
  const totalMs = timeEntries.value.reduce((acc, e) => {
    if (!e.startTime || !e.endTime) return acc
    return acc + (new Date(e.endTime).getTime() - new Date(e.startTime).getTime())
  }, 0)
  const totalMinutes = Math.floor(totalMs / 60000)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return h ? `${h}h ${m}m registradas` : `${m}m registradas`
})

function formatMinimal(entry) {
  const start = new Date(entry.startTime)
  const end = entry.endTime ? new Date(entry.endTime) : null
  const date = start.toLocaleDateString('pt-BR')
  const startTime = start.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  const endTime = end
    ? end.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '...'
  return `${date} ${startTime}-${endTime}`
}

function formatDuration(entry) {
  const start = new Date(entry.startTime).getTime()
  const end = entry.endTime ? new Date(entry.endTime).getTime() : Date.now()
  const diff = end - start
  let seconds = Math.floor(diff / 1000)
  const h = Math.floor(seconds / 3600)
  seconds %= 3600
  const m = Math.floor(seconds / 60)
  return `${h}h ${m}m`
}

async function loadEntries() {
  try {
    const entries = await timeStore.fetchEntriesByCard(props.cardId)
    timeEntries.value = entries || []
  } catch (error) {
    console.error('Error loading time entries:', error)
  }
}

function toggleEntries() {
  showEntries.value = !showEntries.value
  if (showEntries.value) {
    loadEntries()
  }
}

// Initialize with passed entries
onMounted(() => {
  if (props.entries && props.entries.length) {
    timeEntries.value = props.entries
  }
})

watch(() => props.entries, (val) => {
  if (val && val.length) {
    timeEntries.value = val
  }
}, { deep: true })
</script>

<style scoped>
.tracked-time-display {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  color: var(--app-text-muted);
  font-size: 0.9rem;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background-color 0.15s;
}

.tracked-time-display:hover {
  background: var(--app-bg-tertiary);
}

.tracked-time-display i {
  color: var(--app-primary);
}

.tracked-time {
  color: var(--app-text-secondary);
}

.edit-hint {
  color: #6e7681;
  font-style: italic;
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
  max-width: 600px;
  max-height: calc(100vh - 2rem);
  overflow: hidden;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--app-border-color);
}

.modal-header h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  color: var(--app-primary);
  font-size: 1.1rem;
  font-weight: 600;
}

.modal-close {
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
}

.modal-close:hover {
  background: rgba(248, 81, 73, 0.15);
  color: var(--app-danger);
}

.modal-body {
  padding: 1.5rem;
  max-height: 400px;
  overflow-y: auto;
}

.entries-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.entry-card {
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  padding: 1rem;
}

.entry-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.entry-title {
  color: var(--app-text-primary);
  font-size: 0.95rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 70%;
}

.entry-duration {
  color: var(--app-primary);
  font-weight: 600;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.9rem;
}

.entry-meta {
  color: var(--app-text-muted);
  font-size: 0.8rem;
  margin-bottom: 0.5rem;
}

.entry-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  color: var(--app-text-secondary);
}

.user-chip {
  background: #1f3a5f;
  border-color: #3b82f6;
  color: #dbeafe;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  color: #484f58;
  text-align: center;
}

.empty-state i {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

.empty-state p {
  margin: 0;
  font-size: 0.9rem;
  font-style: italic;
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
