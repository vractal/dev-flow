<template>
  <div class="time-page">
    <div class="time-container">
      <!-- Left Column: Input + Entries -->
      <div class="time-main">
        <!-- Timer Input -->
        <CompactTimerInput @create-tag="handleCreateTag" />

        <!-- Entries List -->
        <div class="entries-section">
          <h3 class="section-title">
            <i class="pi pi-history" />
            Entradas Recentes
          </h3>

          <div v-if="loading" class="loading-state">
            <span>Carregando entradas...</span>
          </div>

          <div v-else-if="groupedEntries.length === 0" class="empty-state">
            <i class="pi pi-clock" />
            <p>Nenhuma entrada de tempo registrada</p>
            <small>Use o timer acima para comecar a rastrear seu tempo</small>
          </div>

          <div v-else class="entries-list">
            <div v-for="group in groupedEntries" :key="group.date" class="entry-group">
              <div class="group-header">
                <span class="group-date">{{ group.label }}</span>
                <span class="group-total">{{ formatDuration(group.total) }}</span>
              </div>

              <div
                v-for="entry in group.entries"
                :key="entry._id"
                class="entry-item"
                @click="openEntry(entry)"
              >
                <div class="entry-color" :style="{ backgroundColor: getProjectColor(entry.projectId) }" />
                <div class="entry-content">
                  <div class="entry-description">{{ entry.description || 'Sem descricao' }}</div>
                  <div class="entry-meta">
                    <span class="entry-project" :style="{ color: getProjectColor(entry.projectId) }">
                      {{ getProjectName(entry.projectId) }}
                    </span>
                    <span v-if="entry.cardId" class="entry-card">
                      <i class="pi pi-check-square" />
                      {{ getCardName(entry.cardId) }}
                    </span>
                    <span v-if="entry.tags && entry.tags.length" class="entry-tags">
                      <span v-for="tag in entry.tags" :key="tag" class="tag">#{{ tag }}</span>
                    </span>
                  </div>
                </div>
                <div class="entry-time-info">
                  <div class="entry-times">{{ formatTimeRange(entry) }}</div>
                  <div class="entry-duration">{{ formatEntryDuration(entry) }}</div>
                </div>
                <div class="entry-actions-row">
                  <button class="play-btn" title="Iniciar novamente" @click.stop="restartTracking(entry)">
                    <i class="pi pi-play" />
                  </button>
                  <button class="delete-btn" @click.stop="deleteEntry(entry)">
                    <i class="pi pi-trash" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Stats + Charts -->
      <div class="time-sidebar">
        <!-- Stats Cards -->
        <div class="stats-section">
          <div class="stat-card">
            <span class="stat-label">Hoje</span>
            <span class="stat-value">{{ formatDuration(todayTotal) }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Esta semana</span>
            <span class="stat-value">{{ formatDuration(weekTotal) }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Este mes</span>
            <span class="stat-value">{{ formatDuration(monthTotal) }}</span>
          </div>
        </div>

        <!-- Last 7 Days Chart -->
        <div class="chart-section">
          <TimeGraphLast7Days :entries="entries" title="Ultimos 7 dias" />
        </div>

        <!-- Projects Chart -->
        <div class="chart-section">
          <TimeGraphProjects
            :labels="projectLabels"
            :values="projectValues"
            :colors="projectColors"
            title="Por projeto (este mes)"
            :max-bars="5"
          />
        </div>
      </div>
    </div>

    <!-- Edit Entry Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
          <div class="modal-content">
            <button class="modal-close" @click="closeEditModal">
              <i class="pi pi-times" />
            </button>
            <TimeEntryForm :entry="selectedEntry" @saved="onEntrySaved" @close="closeEditModal" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { useTimeStore } from '~/stores/time'
import { useMainStore } from '~/stores/main'

const timeStore = useTimeStore()
const mainStore = useMainStore()

const loading = ref(true)
const showEditModal = ref(false)
const selectedEntry = ref(null)
const now = ref(Date.now())
let timer = null

const entries = computed(() => timeStore.entries || [])

const allProjects = computed(() => mainStore.projects || [])
const allCards = computed(() => mainStore.cards || [])

// Stats computed
const todayTotal = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return entries.value
    .filter((e) => e.startTime && new Date(e.startTime).toISOString().split('T')[0] === today)
    .reduce((acc, e) => acc + getEntryDurationMs(e), 0)
})

const weekTotal = computed(() => {
  const nowDate = new Date()
  const startOfWeek = new Date(nowDate)
  startOfWeek.setDate(nowDate.getDate() - nowDate.getDay())
  startOfWeek.setHours(0, 0, 0, 0)

  return entries.value
    .filter((e) => e.startTime && new Date(e.startTime) >= startOfWeek)
    .reduce((acc, e) => acc + getEntryDurationMs(e), 0)
})

const monthTotal = computed(() => {
  const nowDate = new Date()
  const startOfMonth = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1)

  return entries.value
    .filter((e) => e.startTime && new Date(e.startTime) >= startOfMonth)
    .reduce((acc, e) => acc + getEntryDurationMs(e), 0)
})

// Grouped entries by date
const groupedEntries = computed(() => {
  const groups = {}
  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  entries.value
    .filter((e) => e.startTime)
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .forEach((entry) => {
      const dateStr = new Date(entry.startTime).toISOString().split('T')[0]
      if (!groups[dateStr]) {
        let label = new Date(dateStr).toLocaleDateString('pt-BR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        })
        if (dateStr === today) label = 'Hoje'
        else if (dateStr === yesterday) label = 'Ontem'

        groups[dateStr] = {
          date: dateStr,
          label,
          entries: [],
          total: 0,
        }
      }
      groups[dateStr].entries.push(entry)
      groups[dateStr].total += getEntryDurationMs(entry)
    })

  return Object.values(groups)
})

// Project chart data
const projectStats = computed(() => {
  const nowDate = new Date()
  const startOfMonth = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1)
  const stats = {}

  entries.value
    .filter((e) => e.startTime && new Date(e.startTime) >= startOfMonth)
    .forEach((entry) => {
      const projectId = entry.projectId?._id || entry.projectId || 'no-project'
      if (!stats[projectId]) {
        stats[projectId] = { total: 0, name: getProjectName(entry.projectId), color: getProjectColor(entry.projectId) }
      }
      stats[projectId].total += getEntryDurationMs(entry)
    })

  return Object.values(stats)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)
})

const projectLabels = computed(() => projectStats.value.map((s) => s.name))
const projectValues = computed(() => projectStats.value.map((s) => Math.round(s.total / 60000)))
const projectColors = computed(() => projectStats.value.map((s) => s.color))

function getEntryDurationMs(entry) {
  if (!entry.startTime) return 0
  const start = new Date(entry.startTime).getTime()
  const end = entry.endTime ? new Date(entry.endTime).getTime() : now.value
  return end - start
}

function formatDuration(ms) {
  const totalMinutes = Math.floor(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m`
}

function formatEntryDuration(entry) {
  return formatDuration(getEntryDurationMs(entry))
}

function formatTimeRange(entry) {
  const start = new Date(entry.startTime)
  const startStr = start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  if (!entry.endTime) return `${startStr} - em andamento`
  const end = new Date(entry.endTime)
  const endStr = end.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return `${startStr} - ${endStr}`
}

function getProjectName(projectId) {
  if (!projectId) return 'Sem projeto'
  if (typeof projectId === 'object') return projectId.name || 'Sem projeto'
  const project = allProjects.value.find((p) => p._id === projectId)
  return project ? project.name : 'Sem projeto'
}

function getProjectColor(projectId) {
  if (!projectId) return '#6b7280'
  if (typeof projectId === 'object') return projectId.color || '#02d35f'
  const project = allProjects.value.find((p) => p._id === projectId)
  return project?.color || '#02d35f'
}

function getCardName(cardId) {
  if (!cardId) return ''
  if (typeof cardId === 'object') return cardId.title || ''
  const card = allCards.value.find((c) => c._id === cardId)
  return card?.title || ''
}

function openEntry(entry) {
  selectedEntry.value = entry
  showEditModal.value = true
}

function closeEditModal() {
  showEditModal.value = false
  selectedEntry.value = null
}

function onEntrySaved() {
  closeEditModal()
  timeStore.fetchEntries()
}

async function deleteEntry(entry) {
  if (!confirm('Tem certeza que deseja excluir esta entrada?')) return
  try {
    await timeStore.deleteEntry(entry._id)
  } catch (error) {
    console.error('Error deleting entry:', error)
  }
}

async function restartTracking(entry) {
  const { user } = useAuth()
  await timeStore.stopTracking()
  await timeStore.startTracking({
    description: entry.description || '',
    projectId: entry.projectId?._id || entry.projectId || null,
    userId: user.value?._id,
  })
  await timeStore.fetchEntries()
}

function handleCreateTag(tag) {
  console.log('New tag created:', tag)
}

onMounted(async () => {
  loading.value = true
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)
  try {
    await Promise.all([
      mainStore.loadProjects(),
      mainStore.loadCards(),
      timeStore.fetchEntries(),
    ])
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.time-page {
  height: calc(100vh - 64px);
  background: #0d1117;
  padding: 2rem;
  overflow-y: auto;
}

.time-container {
  display: grid;
  grid-template-columns: 1fr 440px;
  gap: 2rem;
  max-width: 1600px;
  margin: 0 auto;
}

.time-main {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.stats-section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 12px;
  padding: 1rem;
}

.stat-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #21262d;
}

.stat-card:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.stat-card:first-child {
  padding-top: 0;
}

.stat-label {
  color: #8b949e;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  color: #02d35f;
  font-size: 1.25rem;
  font-weight: 600;
  font-family: 'Monaco', monospace;
}

.entries-section {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 12px;
  overflow: hidden;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 1.25rem;
  margin: 0;
  color: #c9d1d9;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #21262d;
  background: #0d1117;
}

.loading-state,
.empty-state {
  padding: 3rem;
  text-align: center;
  color: #8b949e;
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: #30363d;
}

.empty-state p {
  margin: 0 0 0.5rem;
  font-size: 1rem;
}

.empty-state small {
  color: #6e7681;
}

.entries-list {
  max-height: 600px;
  overflow-y: auto;
}

.entry-group {
  border-bottom: 1px solid #21262d;
}

.entry-group:last-child {
  border-bottom: none;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.25rem;
  background: rgba(13, 17, 23, 0.5);
  position: sticky;
  top: 0;
  z-index: 1;
}

.group-date {
  color: #c9d1d9;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: capitalize;
}

.group-total {
  color: #02d35f;
  font-size: 0.8rem;
  font-weight: 600;
  font-family: 'Monaco', monospace;
}

.entry-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 1rem 1.25rem;
  cursor: pointer;
  transition: background 0.15s;
  border-bottom: 1px solid #21262d;
}

.entry-item:last-child {
  border-bottom: none;
}

.entry-item:hover {
  background: rgba(2, 211, 95, 0.05);
}

.entry-color {
  width: 4px;
  height: 40px;
  border-radius: 2px;
  flex-shrink: 0;
}

.entry-content {
  flex: 1;
  min-width: 0;
}

.entry-description {
  color: #c9d1d9;
  font-size: 0.9rem;
  font-weight: 500;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.entry-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.75rem;
  flex-wrap: wrap;
}

.entry-project {
  font-weight: 500;
}

.entry-card {
  color: #8b949e;
  display: flex;
  align-items: center;
  gap: 4px;
}

.entry-tags {
  display: flex;
  gap: 6px;
}

.tag {
  color: #6e7681;
}

.entry-time-info {
  text-align: right;
  flex-shrink: 0;
}

.entry-times {
  color: #8b949e;
  font-size: 0.75rem;
  margin-bottom: 2px;
}

.entry-duration {
  color: #c9d1d9;
  font-size: 0.9rem;
  font-weight: 600;
  font-family: 'Monaco', monospace;
}

.entry-actions-row {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.entry-item:hover .entry-actions-row {
  opacity: 1;
}

.play-btn,
.delete-btn {
  padding: 8px;
  background: none;
  border: none;
  color: #6e7681;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.play-btn:hover {
  background: rgba(2, 211, 95, 0.2);
  color: #02d35f;
}

.delete-btn:hover {
  background: rgba(248, 81, 73, 0.2);
  color: #f85149;
}

.time-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.chart-section {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 12px;
  overflow: hidden;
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
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 16px;
  width: 100%;
  max-width: 480px;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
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

/* Responsive */
@media (max-width: 1200px) {
  .time-container {
    grid-template-columns: 1fr;
  }

  .time-sidebar {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }

  .stats-section {
    grid-column: span 3;
    flex-direction: row;
    justify-content: space-around;
  }

  .stat-card {
    flex-direction: column;
    text-align: center;
    border-bottom: none;
    padding: 0;
  }
}

@media (max-width: 768px) {
  .time-page {
    padding: 1rem;
  }

  .time-sidebar {
    grid-template-columns: 1fr;
  }

  .stats-section {
    grid-column: span 1;
    flex-direction: column;
  }

  .stat-card {
    flex-direction: row;
    justify-content: space-between;
    text-align: left;
    border-bottom: 1px solid #21262d;
    padding: 0.5rem 0;
  }

  .stat-card:last-child {
    border-bottom: none;
  }
}
</style>
