<template>
  <div class="timeline-view">
    <!-- Date navigation -->
    <div class="timeline-nav">
      <div class="nav-controls">
        <button class="nav-btn" @click="changeDate(-1)">
          <b-icon icon="chevron-left"></b-icon>
        </button>
        <span class="date-label">{{
          viewMode === 'week' ? weekLabel : formattedDate
        }}</span>
        <button class="nav-btn" @click="changeDate(1)">
          <b-icon icon="chevron-right"></b-icon>
        </button>
      </div>
      <div class="nav-actions">
        <!-- View mode toggle -->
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
      <!-- Hour labels -->
      <div class="hour-labels">
        <div v-for="hour in hours" :key="hour" class="hour-label">
          {{ formatHour(hour) }}
        </div>
      </div>

      <!-- Timeline content -->
      <div
        ref="timelineRef"
        class="timeline-content"
        @mousedown="handleMouseDown($event)"
      >
        <!-- Hour lines -->
        <div v-for="hour in hours" :key="hour" class="hour-line"></div>

        <!-- Existing entries -->
        <div
          v-for="entry in todayEntries"
          :key="entry._id"
          class="timeline-entry"
          :style="getEntryStyle(entry)"
        >
          <div
            class="entry-color-bar"
            :style="{ backgroundColor: getProjectColor(entry.projectId) }"
          ></div>
          <div class="entry-info">
            <div class="entry-description">
              {{ entry.description || 'Sem descrição' }}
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

        <!-- Drag selection -->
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
      <!-- Hour labels -->
      <div class="week-hour-labels">
        <div class="week-header-spacer"></div>
        <div v-for="hour in hours" :key="hour" class="week-hour-label">
          {{ formatHour(hour) }}
        </div>
      </div>

      <!-- Week columns -->
      <div class="week-columns">
        <div v-for="day in weekDays" :key="day.date" class="week-column">
          <!-- Day header -->
          <div :class="['week-day-header', { today: day.isToday }]">
            <span class="day-name">{{ day.dayName }}</span>
            <span class="day-number">{{ day.label }}</span>
          </div>

          <!-- Timeline column -->
          <div
            class="week-timeline"
            :data-date="day.date"
            @mousedown="handleMouseDown($event, day.date)"
          >
            <!-- Hour lines -->
            <div v-for="hour in hours" :key="hour" class="week-hour-line"></div>

            <!-- Entries for this day -->
            <div
              v-for="entry in getEntriesForDate(day.date)"
              :key="entry._id"
              class="week-timeline-entry"
              :style="getWeekEntryStyle(entry)"
              :title="`${
                entry.description || 'Sem descrição'
              }\n${getProjectName(entry.projectId)}`"
            >
              <div
                class="week-entry-bar"
                :style="{ backgroundColor: getProjectColor(entry.projectId) }"
              ></div>
              <div class="week-entry-text">
                {{ entry.description || '-' }}
              </div>
            </div>

            <!-- Drag selection for this day -->
            <div
              v-if="
                isDragging &&
                dragStart !== null &&
                dragEnd !== null &&
                dragDate === day.date
              "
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

    <!-- Instructions -->
    <div class="timeline-footer">Arraste para criar uma entrada de tempo</div>

    <!-- Manual Entry Modal -->
    <div v-if="showManualEntry" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Nova Entrada de Tempo</h3>
          <button class="modal-close" @click="closeModal">
            <b-icon icon="x"></b-icon>
          </button>
        </div>

        <div class="modal-body">
          <!-- Description -->
          <div class="form-group">
            <label>Descrição</label>
            <input
              v-model="newEntry.description"
              type="text"
              class="form-input"
              placeholder="O que você fez?"
              autofocus
            />
          </div>

          <!-- Date and Time -->
          <div class="form-row">
            <div class="form-group">
              <label>Data</label>
              <input v-model="newEntry.date" type="date" class="form-input" />
            </div>
            <div class="form-group">
              <label>Início</label>
              <input
                v-model="newEntry.startTime"
                type="time"
                class="form-input"
              />
            </div>
            <div class="form-group">
              <label>Fim</label>
              <input
                v-model="newEntry.endTime"
                type="time"
                class="form-input"
              />
            </div>
          </div>

          <!-- Project -->
          <div class="form-group">
            <label>Projeto</label>
            <select v-model="newEntry.projectId" class="form-select">
              <option :value="null">Sem projeto</option>
              <option
                v-for="project in allProjects"
                :key="project._id"
                :value="project._id"
              >
                {{ project.name }}
              </option>
            </select>
          </div>

          <!-- Card -->
          <div class="form-group">
            <label>Card (opcional)</label>
            <select v-model="newEntry.cardId" class="form-select">
              <option :value="null">Sem card</option>
              <option
                v-for="card in allCards"
                :key="card._id"
                :value="card._id"
              >
                {{ card.title }}
              </option>
            </select>
          </div>

          <!-- Tags -->
          <div class="form-group">
            <label>Tags</label>
            <div class="tags-input">
              <span v-for="tag in newEntry.tags" :key="tag" class="tag-pill">
                {{ tag }}
                <button class="tag-remove" @click="removeTag(tag)">
                  <b-icon icon="x"></b-icon>
                </button>
              </span>
              <input
                v-model="tagInput"
                type="text"
                class="tag-input"
                placeholder="Adicionar tag..."
                @keydown.enter.prevent="addTag"
              />
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closeModal">Cancelar</button>
          <button
            class="btn-save"
            :disabled="!isEntryValid || saving"
            @click="saveEntry"
          >
            {{ saving ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TimelineView',
  data() {
    return {
      viewMode: 'week', // 'day' or 'week'
      selectedDate: new Date().toISOString().split('T')[0],
      startHour: 8,
      endHour: 20,
      // Drag state
      isDragging: false,
      dragStart: null,
      dragEnd: null,
      dragDate: null, // For week view - which day is being dragged
      dragElement: null, // Store the dragging element
      // Modal state
      showManualEntry: false,
      newEntry: {
        description: '',
        date: '',
        startTime: '',
        endTime: '',
        projectId: null,
        cardId: null,
        tags: [],
      },
      tagInput: '',
      saving: false,
    }
  },
  computed: {
    hours() {
      return Array.from(
        { length: this.endHour - this.startHour },
        (_, i) => i + this.startHour
      )
    },
    isToday() {
      const today = new Date().toISOString().split('T')[0]
      if (this.viewMode === 'week') {
        // Check if current week includes today
        return this.weekDays.some((d) => d.isToday)
      }
      return this.selectedDate === today
    },
    formattedDate() {
      const date = new Date(this.selectedDate)
      const options = { weekday: 'long', day: 'numeric', month: 'long' }
      return date.toLocaleDateString('pt-BR', options)
    },
    weekStart() {
      const date = new Date(this.selectedDate)
      const day = date.getDay()
      const diff = date.getDate() - day // Start on Sunday
      const start = new Date(date.setDate(diff))
      return start.toISOString().split('T')[0]
    },
    weekDays() {
      const days = []
      const today = new Date().toISOString().split('T')[0]
      for (let i = 0; i < 7; i++) {
        const date = new Date(this.weekStart)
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
    },
    weekLabel() {
      const start = new Date(this.weekStart)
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
    },
    todayEntries() {
      const entries = this.$store.state.time?.entries || []
      return entries.filter((e) => {
        if (!e.startTime) return false
        const entryDate = new Date(e.startTime).toISOString().split('T')[0]
        return entryDate === this.selectedDate
      })
    },
    allProjects() {
      return this.$store.state.projects || []
    },
    allCards() {
      return this.$store.state.cards || []
    },
    isEntryValid() {
      return (
        this.newEntry.description.trim() &&
        this.newEntry.date &&
        this.newEntry.startTime &&
        this.newEntry.endTime
      )
    },
  },
  mounted() {
    document.addEventListener('mouseup', this.handleMouseUp)
    document.addEventListener('mousemove', this.handleMouseMove)
  },
  beforeDestroy() {
    document.removeEventListener('mouseup', this.handleMouseUp)
    document.removeEventListener('mousemove', this.handleMouseMove)
  },
  methods: {
    formatHour(hour) {
      if (hour === 0) return '12 AM'
      if (hour === 12) return '12 PM'
      if (hour < 12) return `${hour} AM`
      return `${hour - 12} PM`
    },
    getProjectName(projectId) {
      if (!projectId) return 'Sem projeto'
      // Handle populated object
      if (typeof projectId === 'object') {
        return projectId.name || 'Sem projeto'
      }
      // Handle string ID - look up from store
      const project = this.allProjects.find((p) => p._id === projectId)
      return project ? project.name : 'Sem projeto'
    },
    getProjectColor(projectId) {
      if (!projectId) return '#6b7280'
      // Handle populated object
      if (typeof projectId === 'object') {
        return projectId.color || '#02d35f'
      }
      // Handle string ID - look up from store
      const project = this.allProjects.find((p) => p._id === projectId)
      return project?.color || '#02d35f'
    },
    getEntriesForDate(date) {
      const entries = this.$store.state.time?.entries || []
      return entries.filter((e) => {
        if (!e.startTime) return false
        const entryDate = new Date(e.startTime).toISOString().split('T')[0]
        return entryDate === date
      })
    },
    getEntryStyle(entry) {
      const startDate = new Date(entry.startTime)
      const endDate = entry.endTime ? new Date(entry.endTime) : new Date()

      const startHour = startDate.getHours() + startDate.getMinutes() / 60
      const endHour = endDate.getHours() + endDate.getMinutes() / 60

      const top = ((startHour - this.startHour) / this.hours.length) * 100
      const height = ((endHour - startHour) / this.hours.length) * 100

      return {
        top: `${Math.max(0, top)}%`,
        height: `${Math.min(100 - top, height)}%`,
      }
    },
    getWeekEntryStyle(entry) {
      const startDate = new Date(entry.startTime)
      const endDate = entry.endTime ? new Date(entry.endTime) : new Date()

      const startHour = startDate.getHours() + startDate.getMinutes() / 60
      const endHour = endDate.getHours() + endDate.getMinutes() / 60

      const top = ((startHour - this.startHour) / this.hours.length) * 100
      const height = ((endHour - startHour) / this.hours.length) * 100

      return {
        top: `${Math.max(0, top)}%`,
        height: `${Math.min(100 - top, height)}%`,
      }
    },
    formatEntryTime(entry) {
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
    },
    getPositionFromY(y, ref) {
      const element = ref || this.$refs.timelineRef
      if (!element) return 0
      const rect = element.getBoundingClientRect()
      const relativeY = y - rect.top
      const hourHeight = rect.height / this.hours.length
      const hour = Math.floor(relativeY / hourHeight) + this.startHour
      const minuteFraction = (relativeY % hourHeight) / hourHeight
      const minutes = Math.round((minuteFraction * 60) / 15) * 15 // Snap to 15 min
      return Math.max(
        this.startHour,
        Math.min(this.endHour, hour + minutes / 60)
      )
    },
    formatTimeFromPosition(pos) {
      const hour = Math.floor(pos)
      const minutes = Math.round((pos - hour) * 60)
      return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(
        2,
        '0'
      )}`
    },
    getDragStyle() {
      if (this.dragStart === null || this.dragEnd === null) return {}

      const start = Math.min(this.dragStart, this.dragEnd)
      const end = Math.max(this.dragStart, this.dragEnd)

      const top = ((start - this.startHour) / this.hours.length) * 100
      const height = ((end - start) / this.hours.length) * 100

      return {
        top: `${top}%`,
        height: `${height}%`,
      }
    },
    handleMouseDown(e, date) {
      if (e.target.closest('.timeline-entry, .week-timeline-entry')) return
      // Get the timeline element (either the day view or the specific week column)
      const element = date
        ? e.target.closest('.week-timeline')
        : this.$refs.timelineRef
      if (!element) return
      this.isDragging = true
      this.dragDate = date || null
      this.dragElement = element
      const pos = this.getPositionFromY(e.clientY, element)
      this.dragStart = pos
      this.dragEnd = pos
    },
    handleMouseMove(e) {
      if (!this.isDragging || !this.dragElement) return
      this.dragEnd = this.getPositionFromY(e.clientY, this.dragElement)
    },
    handleMouseUp() {
      if (
        !this.isDragging ||
        this.dragStart === null ||
        this.dragEnd === null
      ) {
        this.isDragging = false
        this.dragDate = null
        this.dragElement = null
        return
      }

      const start = Math.min(this.dragStart, this.dragEnd)
      const end = Math.max(this.dragStart, this.dragEnd)

      if (end - start >= 0.25) {
        // At least 15 minutes
        const startTime = this.formatTimeFromPosition(start)
        const endTime = this.formatTimeFromPosition(end)
        const date = this.dragDate || this.selectedDate

        this.newEntry = {
          description: '',
          date,
          startTime,
          endTime,
          projectId: null,
          cardId: null,
          tags: [],
        }
        this.showManualEntry = true
      }

      this.isDragging = false
      this.dragStart = null
      this.dragEnd = null
      this.dragDate = null
      this.dragElement = null
    },
    changeDate(delta) {
      const date = new Date(this.selectedDate)
      if (this.viewMode === 'week') {
        date.setDate(date.getDate() + delta * 7)
      } else {
        date.setDate(date.getDate() + delta)
      }
      this.selectedDate = date.toISOString().split('T')[0]
    },
    goToToday() {
      this.selectedDate = new Date().toISOString().split('T')[0]
    },
    addTag() {
      const tag = this.tagInput.trim()
      if (tag && !this.newEntry.tags.includes(tag)) {
        this.newEntry.tags.push(tag)
        this.tagInput = ''
      }
    },
    removeTag(tag) {
      const index = this.newEntry.tags.indexOf(tag)
      if (index !== -1) {
        this.newEntry.tags.splice(index, 1)
      }
    },
    closeModal() {
      this.showManualEntry = false
      this.newEntry = {
        description: '',
        date: '',
        startTime: '',
        endTime: '',
        projectId: null,
        cardId: null,
        tags: [],
      }
      this.tagInput = ''
    },
    async saveEntry() {
      if (!this.isEntryValid || this.saving) return
      this.saving = true
      try {
        const startDateTime = new Date(
          `${this.newEntry.date}T${this.newEntry.startTime}`
        )
        const endDateTime = new Date(
          `${this.newEntry.date}T${this.newEntry.endTime}`
        )
        await this.$store.dispatch('time/createEntry', {
          startTime: startDateTime,
          endTime: endDateTime,
          description: this.newEntry.description,
          projectId: this.newEntry.projectId,
          cardId: this.newEntry.cardId,
          userId: this.$store.state.auth?.user?._id || null,
          tags: this.newEntry.tags,
        })
        this.closeModal()
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Failed to save entry:', e)
      } finally {
        this.saving = false
      }
    },
  },
}
</script>

<style scoped>
.timeline-view {
  display: flex;
  flex-direction: column;
  height: 600px;
  background: #0d1117;
}

/* Navigation */
.timeline-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #161b22;
  border-bottom: 1px solid #21262d;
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
  color: #8b949e;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.nav-btn:hover {
  background: #21262d;
  color: #c9d1d9;
}

.date-label {
  min-width: 220px;
  text-align: center;
  font-weight: 500;
  color: #c9d1d9;
  font-size: 14px;
}

.view-toggle {
  display: flex;
  background: #0d1117;
  border-radius: 6px;
  padding: 2px;
  gap: 2px;
}

.toggle-btn {
  padding: 6px 12px;
  background: none;
  border: none;
  color: #8b949e;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.toggle-btn.active {
  background: #21262d;
  color: #02d35f;
}

.today-btn {
  padding: 6px 12px;
  background: none;
  border: none;
  color: #02d35f;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.today-btn:hover {
  background: rgba(2, 211, 95, 0.1);
}

/* DAY VIEW */
.timeline-grid {
  flex: 1;
  display: flex;
  overflow-y: auto;
  position: relative;
}

.hour-labels {
  width: 64px;
  flex-shrink: 0;
  border-right: 1px solid #21262d;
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
  border-bottom: 1px solid #21262d;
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
  background: #161b22;
  border: 1px solid #30363d;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  transition: all 0.15s;
}

.timeline-entry:hover {
  border-color: #58a6ff;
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
  color: #8b949e;
}

/* WEEK VIEW */
.week-view {
  flex: 1;
  display: flex;
  overflow-y: auto;
}

.week-hour-labels {
  width: 56px;
  flex-shrink: 0;
  border-right: 1px solid #21262d;
}

.week-header-spacer {
  height: 48px;
  border-bottom: 1px solid #21262d;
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
  border-right: 1px solid #161b22;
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
  border-bottom: 1px solid #21262d;
  gap: 2px;
}

.week-day-header.today {
  background: rgba(2, 211, 95, 0.1);
}

.day-name {
  font-size: 11px;
  color: #8b949e;
  text-transform: capitalize;
}

.day-number {
  font-size: 13px;
  font-weight: 500;
  color: #c9d1d9;
}

.week-day-header.today .day-number {
  color: #02d35f;
}

.week-timeline {
  flex: 1;
  position: relative;
  cursor: crosshair;
  user-select: none;
}

.week-hour-line {
  height: 32px;
  border-bottom: 1px solid #161b22;
}

.week-hour-line:nth-child(odd) {
  background: rgba(22, 27, 34, 0.3);
}

.week-timeline-entry {
  position: absolute;
  left: 2px;
  right: 2px;
  border-radius: 4px;
  background: #21262d;
  border: 1px solid #30363d;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  transition: all 0.15s;
}

.week-timeline-entry:hover {
  border-color: #58a6ff;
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
  color: #c9d1d9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

/* Drag selection */
.drag-selection {
  position: absolute;
  left: 4px;
  right: 4px;
  background: rgba(2, 211, 95, 0.2);
  border: 2px dashed #02d35f;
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
  color: #02d35f;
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

/* Footer */
.timeline-footer {
  padding: 12px 16px;
  text-align: center;
  font-size: 12px;
  color: #6e7681;
  border-top: 1px solid #21262d;
  background: #161b22;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #161b22;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid #21262d;
}

.modal-header h3 {
  margin: 0;
  color: #c9d1d9;
  font-size: 18px;
  font-weight: 600;
}

.modal-close {
  padding: 4px;
  background: none;
  border: none;
  color: #8b949e;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
}

.modal-close:hover {
  background: #21262d;
  color: #c9d1d9;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  color: #8b949e;
  font-size: 13px;
  font-weight: 500;
}

.form-input,
.form-select {
  width: 100%;
  padding: 10px 12px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  color: #c9d1d9;
  font-size: 14px;
  transition: all 0.15s;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #02d35f;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}

.tags-input {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  min-height: 42px;
}

.tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 12px;
  color: #c9d1d9;
  font-size: 12px;
}

.tag-remove {
  padding: 0;
  background: none;
  border: none;
  color: #8b949e;
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 10px;
  transition: color 0.15s;
}

.tag-remove:hover {
  color: #f85149;
}

.tag-input {
  flex: 1;
  min-width: 100px;
  background: none;
  border: none;
  color: #c9d1d9;
  font-size: 14px;
}

.tag-input:focus {
  outline: none;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #21262d;
}

.btn-cancel,
.btn-save {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-cancel {
  background: #21262d;
  color: #c9d1d9;
}

.btn-cancel:hover {
  background: #30363d;
}

.btn-save {
  background: #02d35f;
  color: white;
}

.btn-save:disabled {
  background: #30363d;
  color: #6e7681;
  cursor: not-allowed;
}

.btn-save:hover:not(:disabled) {
  background: #01b850;
}

/* Scrollbar styling */
.timeline-grid::-webkit-scrollbar,
.week-view::-webkit-scrollbar,
.modal-content::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.timeline-grid::-webkit-scrollbar-track,
.week-view::-webkit-scrollbar-track,
.modal-content::-webkit-scrollbar-track {
  background: #0d1117;
}

.timeline-grid::-webkit-scrollbar-thumb,
.week-view::-webkit-scrollbar-thumb,
.modal-content::-webkit-scrollbar-thumb {
  background: #21262d;
  border-radius: 4px;
}

.timeline-grid::-webkit-scrollbar-thumb:hover,
.week-view::-webkit-scrollbar-thumb:hover,
.modal-content::-webkit-scrollbar-thumb:hover {
  background: #30363d;
}
</style>
