<template>
  <div class="timeline-view">
    <!-- Date navigation -->
    <div class="timeline-nav">
      <div class="nav-controls">
        <button class="nav-btn" @click="changeDate(-1)">
          <i class="pi pi-chevron-left" />
        </button>
        <span class="date-label">{{
          viewMode === 'week' ? weekLabel : formattedDate
        }}</span>
        <button class="nav-btn" @click="changeDate(1)">
          <i class="pi pi-chevron-right" />
        </button>
      </div>
      <div class="nav-actions">
        <div class="view-toggle">
          <button
            :class="['toggle-btn', { active: viewMode === 'day' }]"
            @click="viewMode = 'day'"
          >
            Dia
          </button>
          <button
            :class="['toggle-btn', { active: viewMode === 'week' }]"
            @click="viewMode = 'week'"
          >
            Semana
          </button>
        </div>
        <button v-if="!isToday" class="today-btn" @click="goToToday">
          Hoje
        </button>
      </div>
    </div>

    <!-- DAY VIEW -->
    <div v-if="viewMode === 'day'" class="timeline-grid">
      <div class="hour-labels">
        <div v-for="hour in hours" :key="hour" class="hour-label">
          {{ formatHour(hour) }}
        </div>
      </div>

      <div
        ref="timelineRef"
        class="timeline-content"
        @mousedown="handleMouseDown($event)"
      >
        <div v-for="hour in hours" :key="hour" class="hour-line" />

        <div
          v-for="entry in todayEntries"
          :key="entry._id"
          class="timeline-entry"
          :style="getEntryStyle(entry)"
        >
          <div
            class="entry-color-bar"
            :style="{ backgroundColor: getProjectColor(entry.projectId) }"
          />
          <div class="entry-info">
            <div class="entry-description">
              {{ entry.description || 'Sem descricao' }}
            </div>
            <div class="entry-meta">
              <span
                class="entry-project"
                :style="{ color: getProjectColor(entry.projectId) }"
              >
                {{ getProjectName(entry.projectId) }}
              </span>
              <span class="entry-time">{{ formatEntryTime(entry) }}</span>
            </div>
          </div>
        </div>

        <div
          v-if="isDragging && dragStart !== null && dragEnd !== null"
          class="drag-selection"
          :style="getDragStyle()"
        >
          <div class="drag-time start">
            {{ formatTimeFromPosition(Math.min(dragStart, dragEnd)) }}
          </div>
          <div class="drag-time end">
            {{ formatTimeFromPosition(Math.max(dragStart, dragEnd)) }}
          </div>
        </div>
      </div>
    </div>

    <!-- WEEK VIEW -->
    <div v-else class="week-view">
      <div class="week-hour-labels">
        <div class="week-header-spacer" />
        <div v-for="hour in hours" :key="hour" class="week-hour-label">
          {{ formatHour(hour) }}
        </div>
      </div>

      <div class="week-columns">
        <div v-for="day in weekDays" :key="day.date" class="week-column">
          <div :class="['week-day-header', { today: day.isToday }]">
            <span class="day-name">{{ day.dayName }}</span>
            <span class="day-number">{{ day.label }}</span>
          </div>

          <div
            class="week-timeline"
            :data-date="day.date"
            @mousedown="handleMouseDown($event, day.date)"
          >
            <div v-for="hour in hours" :key="hour" class="week-hour-line" />

            <div
              v-for="entry in getEntriesForDate(day.date)"
              :key="entry._id"
              class="week-timeline-entry"
              :style="getWeekEntryStyle(entry)"
              :title="`${entry.description || 'Sem descricao'}\n${getProjectName(entry.projectId)}`"
            >
              <div
                class="week-entry-bar"
                :style="{ backgroundColor: getProjectColor(entry.projectId) }"
              />
              <div class="week-entry-text">
                {{ entry.description || '-' }}
              </div>
            </div>

            <div
              v-if="isDragging && dragStart !== null && dragEnd !== null && dragDate === day.date"
              class="drag-selection week"
              :style="getDragStyle()"
            >
              <div class="drag-time start small">
                {{ formatTimeFromPosition(Math.min(dragStart, dragEnd)) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="timeline-footer">Arraste para criar uma entrada de tempo</div>

    <!-- Entry Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showManualEntry" class="modal-overlay" @click.self="closeModal">
          <div class="modal-content">
            <button class="modal-close" @click="closeModal">
              <i class="pi pi-times" />
            </button>
            <TimeEntryForm
              :entry="entryForForm"
              @saved="handleEntrySaved"
              @close="closeModal"
            />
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

const timelineRef = ref(null)

const viewMode = ref('week')
const selectedDate = ref(new Date().toISOString().split('T')[0])
const startHour = 8
const endHour = 20

const isDragging = ref(false)
const dragStart = ref(null)
const dragEnd = ref(null)
const dragDate = ref(null)
const dragElement = ref(null)

const showManualEntry = ref(false)
const pendingEntry = ref(null)

const hours = computed(() =>
  Array.from({ length: endHour - startHour }, (_, i) => i + startHour)
)

const isToday = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  if (viewMode.value === 'week') {
    return weekDays.value.some((d) => d.isToday)
  }
  return selectedDate.value === today
})

const formattedDate = computed(() => {
  const date = new Date(selectedDate.value)
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
})

const weekStart = computed(() => {
  const date = new Date(selectedDate.value)
  const day = date.getDay()
  const diff = date.getDate() - day
  const start = new Date(date.setDate(diff))
  return start.toISOString().split('T')[0]
})

const weekDays = computed(() => {
  const days = []
  const today = new Date().toISOString().split('T')[0]
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart.value)
    date.setDate(date.getDate() + i)
    const dateStr = date.toISOString().split('T')[0]
    days.push({
      date: dateStr,
      label: date.getDate().toString(),
      dayName: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
      isToday: dateStr === today,
    })
  }
  return days
})

const weekLabel = computed(() => {
  const start = new Date(weekStart.value)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  const startStr = start.toLocaleDateString('pt-BR', {
    month: 'short',
    day: 'numeric',
  })
  const endStr = end.toLocaleDateString('pt-BR', {
    month: 'short',
    day: 'numeric',
  })
  return `${startStr} - ${endStr}`
})

const todayEntries = computed(() => {
  const entries = timeStore.entries || []
  return entries.filter((e) => {
    if (!e.startTime) return false
    const entryDate = new Date(e.startTime).toISOString().split('T')[0]
    return entryDate === selectedDate.value
  })
})

const allProjects = computed(() => mainStore.projects || [])
const allCards = computed(() => mainStore.cards || [])

const entryForForm = computed(() => {
  if (!pendingEntry.value) return null
  return {
    description: '',
    startTime: new Date(`${pendingEntry.value.date}T${pendingEntry.value.startTime}`).toISOString(),
    endTime: new Date(`${pendingEntry.value.date}T${pendingEntry.value.endTime}`).toISOString(),
    projectId: null,
    cardId: null,
    tags: [],
  }
})

function formatHour(hour) {
  if (hour === 0) return '12 AM'
  if (hour === 12) return '12 PM'
  if (hour < 12) return `${hour} AM`
  return `${hour - 12} PM`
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

function getEntriesForDate(date) {
  const entries = timeStore.entries || []
  return entries.filter((e) => {
    if (!e.startTime) return false
    const entryDate = new Date(e.startTime).toISOString().split('T')[0]
    return entryDate === date
  })
}

function getEntryStyle(entry) {
  const startDate = new Date(entry.startTime)
  const endDate = entry.endTime ? new Date(entry.endTime) : new Date()

  const startHourNum = startDate.getHours() + startDate.getMinutes() / 60
  const endHourNum = endDate.getHours() + endDate.getMinutes() / 60

  const top = ((startHourNum - startHour) / hours.value.length) * 100
  const height = ((endHourNum - startHourNum) / hours.value.length) * 100

  return {
    top: `${Math.max(0, top)}%`,
    height: `${Math.min(100 - top, height)}%`,
  }
}

function getWeekEntryStyle(entry) {
  return getEntryStyle(entry)
}

function formatEntryTime(entry) {
  const start = new Date(entry.startTime)
  const end = entry.endTime ? new Date(entry.endTime) : null
  const startStr = start.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  if (!end) return `${startStr} - ...`
  const endStr = end.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${startStr} - ${endStr}`
}

function getPositionFromY(y, ref) {
  const element = ref || timelineRef.value
  if (!element) return 0
  const rect = element.getBoundingClientRect()
  const relativeY = y - rect.top
  const hourHeight = rect.height / hours.value.length
  const hour = Math.floor(relativeY / hourHeight) + startHour
  const minuteFraction = (relativeY % hourHeight) / hourHeight
  const minutes = Math.round((minuteFraction * 60) / 15) * 15
  return Math.max(startHour, Math.min(endHour, hour + minutes / 60))
}

function formatTimeFromPosition(pos) {
  const hour = Math.floor(pos)
  const minutes = Math.round((pos - hour) * 60)
  return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function getDragStyle() {
  if (dragStart.value === null || dragEnd.value === null) return {}

  const start = Math.min(dragStart.value, dragEnd.value)
  const end = Math.max(dragStart.value, dragEnd.value)

  const top = ((start - startHour) / hours.value.length) * 100
  const height = ((end - start) / hours.value.length) * 100

  return {
    top: `${top}%`,
    height: `${height}%`,
  }
}

function handleMouseDown(e, date) {
  if (e.target.closest('.timeline-entry, .week-timeline-entry')) return
  const element = date
    ? e.target.closest('.week-timeline')
    : timelineRef.value
  if (!element) return
  isDragging.value = true
  dragDate.value = date || null
  dragElement.value = element
  const pos = getPositionFromY(e.clientY, element)
  dragStart.value = pos
  dragEnd.value = pos
}

function handleMouseMove(e) {
  if (!isDragging.value || !dragElement.value) return
  dragEnd.value = getPositionFromY(e.clientY, dragElement.value)
}

function handleMouseUp() {
  if (
    !isDragging.value ||
    dragStart.value === null ||
    dragEnd.value === null
  ) {
    isDragging.value = false
    dragDate.value = null
    dragElement.value = null
    return
  }

  const start = Math.min(dragStart.value, dragEnd.value)
  const end = Math.max(dragStart.value, dragEnd.value)

  if (end - start >= 0.25) {
    const startTime = formatTimeFromPosition(start)
    const endTime = formatTimeFromPosition(end)
    const date = dragDate.value || selectedDate.value

    pendingEntry.value = {
      date,
      startTime,
      endTime,
    }
    showManualEntry.value = true
  }

  isDragging.value = false
  dragStart.value = null
  dragEnd.value = null
  dragDate.value = null
  dragElement.value = null
}

function changeDate(delta) {
  const date = new Date(selectedDate.value)
  if (viewMode.value === 'week') {
    date.setDate(date.getDate() + delta * 7)
  } else {
    date.setDate(date.getDate() + delta)
  }
  selectedDate.value = date.toISOString().split('T')[0]
}

function goToToday() {
  selectedDate.value = new Date().toISOString().split('T')[0]
}

function closeModal() {
  showManualEntry.value = false
  pendingEntry.value = null
}

function handleEntrySaved() {
  closeModal()
}

onMounted(() => {
  document.addEventListener('mouseup', handleMouseUp)
  document.addEventListener('mousemove', handleMouseMove)
})

onUnmounted(() => {
  document.removeEventListener('mouseup', handleMouseUp)
  document.removeEventListener('mousemove', handleMouseMove)
})
</script>

<style scoped>
.timeline-view {
  display: flex;
  flex-direction: column;
  height: 600px;
  background: var(--app-bg-primary);
}

.timeline-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--app-bg-secondary);
  border-bottom: 1px solid var(--app-border-color);
}

.nav-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-btn {
  padding: 6px;
  background: none;
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.nav-btn:hover {
  background: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.date-label {
  min-width: 220px;
  text-align: center;
  font-weight: 500;
  color: var(--app-text-secondary);
  font-size: 14px;
}

.view-toggle {
  display: flex;
  background: var(--app-bg-primary);
  border-radius: 6px;
  padding: 2px;
  gap: 2px;
}

.toggle-btn {
  padding: 6px 12px;
  background: none;
  border: none;
  color: var(--app-text-muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.toggle-btn.active {
  background: var(--app-bg-tertiary);
  color: var(--app-primary);
}

.today-btn {
  padding: 6px 12px;
  background: none;
  border: none;
  color: var(--app-primary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.today-btn:hover {
  background: rgba(2, 211, 95, 0.1);
}

.timeline-grid {
  flex: 1;
  display: flex;
  overflow-y: auto;
  position: relative;
}

.hour-labels {
  width: 64px;
  flex-shrink: 0;
  border-right: 1px solid var(--app-border-color);
}

.hour-label {
  height: 48px;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding-right: 8px;
  padding-top: 2px;
  font-size: 11px;
  color: #6e7681;
}

.timeline-content {
  flex: 1;
  position: relative;
  cursor: crosshair;
  user-select: none;
}

.hour-line {
  height: 48px;
  border-bottom: 1px solid var(--app-border-color);
  background: linear-gradient(
    to bottom,
    transparent 0%,
    transparent 50%,
    rgba(33, 38, 45, 0.3) 50%,
    rgba(33, 38, 45, 0.3) 100%
  );
}

.hour-line:nth-child(odd) {
  background: rgba(22, 27, 34, 0.5);
}

.timeline-entry {
  position: absolute;
  left: 4px;
  right: 4px;
  border-radius: 6px;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  overflow: hidden;
  cursor: pointer;
  display: flex;
  transition: all 0.15s;
}

.timeline-entry:hover {
  border-color: var(--app-info);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.entry-color-bar {
  width: 4px;
  flex-shrink: 0;
}

.entry-info {
  flex: 1;
  padding: 6px 10px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.entry-description {
  font-size: 13px;
  font-weight: 500;
  color: #e6edf3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.entry-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}

.entry-project {
  font-size: 11px;
  font-weight: 500;
}

.entry-time {
  font-size: 11px;
  color: var(--app-text-muted);
}

.week-view {
  flex: 1;
  display: flex;
  overflow-y: auto;
}

.week-hour-labels {
  width: 56px;
  flex-shrink: 0;
  border-right: 1px solid var(--app-border-color);
}

.week-header-spacer {
  height: 48px;
  border-bottom: 1px solid var(--app-border-color);
}

.week-hour-label {
  height: 32px;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding-right: 6px;
  padding-top: 1px;
  font-size: 10px;
  color: #6e7681;
}

.week-columns {
  flex: 1;
  display: flex;
}

.week-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--app-bg-primary);
}

.week-column:last-child {
  border-right: none;
}

.week-day-header {
  height: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--app-border-color);
  gap: 2px;
}

.week-day-header.today {
  background: rgba(2, 211, 95, 0.1);
}

.day-name {
  font-size: 11px;
  color: var(--app-text-muted);
  text-transform: capitalize;
}

.day-number {
  font-size: 13px;
  font-weight: 500;
  color: var(--app-text-secondary);
}

.week-day-header.today .day-number {
  color: var(--app-primary);
}

.week-timeline {
  flex: 1;
  position: relative;
  cursor: crosshair;
  user-select: none;
}

.week-hour-line {
  height: 32px;
  border-bottom: 1px solid var(--app-bg-primary);
}

.week-hour-line:nth-child(odd) {
  background: rgba(22, 27, 34, 0.3);
}

.week-timeline-entry {
  position: absolute;
  left: 2px;
  right: 2px;
  border-radius: 4px;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  overflow: hidden;
  cursor: pointer;
  display: flex;
  transition: all 0.15s;
}

.week-timeline-entry:hover {
  border-color: var(--app-info);
  transform: scale(1.02);
  z-index: 10;
}

.week-entry-bar {
  width: 3px;
  flex-shrink: 0;
}

.week-entry-text {
  flex: 1;
  padding: 2px 4px;
  font-size: 10px;
  font-weight: 500;
  color: var(--app-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.drag-selection {
  position: absolute;
  left: 4px;
  right: 4px;
  background: rgba(2, 211, 95, 0.2);
  border: 2px dashed var(--app-primary);
  border-radius: 4px;
  pointer-events: none;
}

.drag-selection.week {
  left: 2px;
  right: 2px;
  border-width: 1px;
}

.drag-time {
  position: absolute;
  left: 0;
  font-size: 11px;
  font-weight: 500;
  color: var(--app-primary);
}

.drag-time.start {
  top: -20px;
}

.drag-time.end {
  bottom: -20px;
}

.drag-time.small {
  font-size: 9px;
  top: -16px;
}

.timeline-footer {
  padding: 12px 16px;
  text-align: center;
  font-size: 12px;
  color: #6e7681;
  border-top: 1px solid var(--app-border-color);
  background: var(--app-bg-secondary);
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
</style>
