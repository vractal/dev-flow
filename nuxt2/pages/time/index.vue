<template>
  <div class="time-page">
    <!-- Page Header with Stats -->

    <!-- Compact Timer Input (Top Priority) -->
    <div class="timer-section">
      <CompactTimerInput @create-tag="handleCreateTag" />
    </div>

    <!-- Two Column Layout -->
    <div class="main-layout">
      <!-- Left Column: Recent Entries grouped by day -->
      <div class="entries-column">
        <h3 class="column-title">
          <b-icon icon="clock-history" class="mr-2"></b-icon>
          Entradas Recentes
        </h3>
        <div class="entries-list">
          <div
            v-for="(dayEntries, date) in entriesGroupedByDay"
            :key="date"
            class="day-group"
          >
            <div class="day-header">
              <span class="day-date">{{ formatDayHeader(date) }}</span>
              <span class="day-total">{{ getDayTotal(dayEntries) }}</span>
            </div>
            <ul class="day-entries">
              <li
                v-for="entry in dayEntries"
                :key="entry._id"
                class="entry-card cursor-pointer"
                @click="openEditModal(entry)"
              >
                <div class="entry-main">
                  <div
                    class="entry-color-bar"
                    :style="{
                      backgroundColor: getProjectColor(entry.projectId),
                    }"
                  ></div>
                  <div class="entry-content">
                    <div class="entry-top-row">
                      <h5 class="entry-description">
                        {{ entry.description || 'Sem descrição' }}
                      </h5>
                      <div class="entry-duration-area">
                        <span class="duration">{{
                          formatDurationCompact(entry)
                        }}</span>
                        <button
                          v-if="entry.cardId"
                          class="icon-btn card-btn"
                          title="Card associado"
                          @click.stop
                        >
                          <b-icon icon="card-text"></b-icon>
                        </button>
                        <button
                          v-if="entry.endTime"
                          class="icon-btn synced-btn"
                          title="Sincronizado"
                          @click.stop
                        >
                          <b-icon icon="check-circle-fill"></b-icon>
                        </button>
                      </div>
                    </div>
                    <div class="entry-bottom-row">
                      <div class="entry-meta-left">
                        <span v-if="entry.projectId" class="project-indicator">
                          <span
                            class="project-dot"
                            :style="{
                              backgroundColor: getProjectColor(entry.projectId),
                            }"
                          ></span>
                          {{ getProjectName(entry.projectId) }}
                        </span>
                        <span
                          v-for="tag in entry.tags"
                          :key="tag"
                          class="tag-badge"
                        >
                          {{ tag }}
                        </span>
                        <span class="time-range">{{
                          formatTimeRange(entry)
                        }}</span>
                      </div>
                      <button
                        class="play-btn"
                        title="Iniciar novamente"
                        @click.stop="restartTracking(entry)"
                      >
                        <b-icon icon="play-fill"></b-icon>
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
        <button class="manual-entry-btn" @click="showNewForm = true">
          <b-icon icon="plus-circle-fill" class="mr-2"></b-icon>
          Adicionar entrada manualmente
        </button>
      </div>

      <!-- Right Column: Graphs -->
      <div class="stats-column">
        <!-- Graphs -->
        <div class="graphs-section">
          <div class="header-stats">
            <span class="header-stat">
              Hoje: <strong>{{ todayTotal }}</strong>
            </span>
            <span class="header-stat">
              Esta semana: <strong>{{ weekTotal }}</strong>
            </span>
          </div>
          <div class="chart-box">
            <TimeGraphLast7Days :entries="allEntries" title="Últimos 7 dias" />
          </div>
          <div v-if="chartDataByProject" class="chart-box">
            <TimeGraphProjects
              :labels="chartDataByProject.labels"
              :values="chartDataByProject.values"
              :colors="chartDataByProject.colors"
              title="Tempo por projeto"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <CustomModal :visible="showEditModal" @close="closeEditModal">
      <TimeEntryForm
        v-if="selectedEntry"
        :entry="selectedEntry"
        @saved="handleEntrySaved"
        @close="closeEditModal"
      />
    </CustomModal>

    <CustomModal :visible="showNewForm" @close="showNewForm = false">
      <TimeEntryForm @close="showNewForm = false" />
    </CustomModal>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
export default {
  components: {
    CompactTimerInput: () => import('~/components/CompactTimerInput.vue'),
    TimeEntryForm: () => import('~/components/TimeEntryForm.vue'),
    CustomModal: () => import('~/components/CustomModal.vue'),
    TimeGraphLast7Days: () => import('~/components/TimeGraphLast7Days.vue'),
    TimeGraphProjects: () => import('~/components/TimeGraphProjects.vue'),
  },
  data() {
    return {
      showNewForm: false,
      showEditModal: false,
      selectedEntry: null,
      timer: null,
      now: Date.now(),
      descriptionInput: '',
      activeView: 'latest',
    }
  },
  computed: {
    ...mapGetters({ allEntries: 'time/allEntries' }),
    todayTotal() {
      // Use this.now for reactivity
      const now = new Date(this.now)
      const dayStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        0,
        0,
        0,
        0
      )
      const dayEnd = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        23,
        59,
        59,
        999
      )
      const todayEntries = this.allEntries.filter((e) => {
        const startTime = new Date(e.startTime)
        return startTime >= dayStart && startTime <= dayEnd
      })
      const totalMinutes = todayEntries.reduce((sum, e) => {
        const start = new Date(e.startTime).getTime()
        const end = e.endTime ? new Date(e.endTime).getTime() : this.now
        return sum + (end - start) / 1000 / 60
      }, 0)
      const hours = Math.floor(totalMinutes / 60)
      const minutes = Math.round(totalMinutes % 60)
      return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
    },
    weekTotal() {
      // Use this.now for reactivity
      const now = new Date(this.now)
      const firstDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - now.getDay()
      )
      firstDay.setHours(0, 0, 0, 0)
      const lastDay = new Date(firstDay)
      lastDay.setDate(firstDay.getDate() + 6)
      lastDay.setHours(23, 59, 59, 999)
      const weekEntries = this.allEntries.filter((e) => {
        const startTime = new Date(e.startTime)
        return startTime >= firstDay && startTime <= lastDay
      })
      const totalMinutes = weekEntries.reduce((sum, e) => {
        const start = new Date(e.startTime).getTime()
        const end = e.endTime ? new Date(e.endTime).getTime() : this.now
        return sum + (end - start) / 1000 / 60
      }, 0)
      const hours = Math.floor(totalMinutes / 60)
      const minutes = Math.round(totalMinutes % 60)
      return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
    },
    monthTotal() {
      // Use this.now for reactivity
      const now = new Date(this.now)
      const monthStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        1,
        0,
        0,
        0,
        0
      )
      const monthEnd = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
      )
      const monthEntries = this.allEntries.filter((e) => {
        const startTime = new Date(e.startTime)
        return startTime >= monthStart && startTime <= monthEnd
      })
      const totalMinutes = monthEntries.reduce((sum, e) => {
        const start = new Date(e.startTime).getTime()
        const end = e.endTime ? new Date(e.endTime).getTime() : this.now
        return sum + (end - start) / 1000 / 60
      }, 0)
      const hours = Math.floor(totalMinutes / 60)
      const minutes = Math.round(totalMinutes % 60)
      return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
    },
    entries() {
      const all = [...this.$store.getters['time/allEntries']]
      let filtered = all
      const now = new Date()
      if (this.activeView === 'today') {
        const dayStart = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          0,
          0,
          0,
          0
        )
        const dayEnd = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          23,
          59,
          59,
          999
        )
        filtered = all.filter(
          (e) =>
            new Date(e.startTime) <= dayEnd &&
            (e.endTime ? new Date(e.endTime) : new Date()) >= dayStart
        )
      } else if (this.activeView === 'week') {
        const now = new Date()
        const firstDay = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - now.getDay()
        )
        firstDay.setHours(0, 0, 0, 0)
        const lastDay = new Date(firstDay)
        lastDay.setDate(firstDay.getDate() + 6)
        lastDay.setHours(23, 59, 59, 999)
        filtered = all.filter((e) => {
          const startTime = new Date(e.startTime)
          return startTime >= firstDay && startTime <= lastDay
        })
      }
      return filtered.sort(
        (a, b) =>
          new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
      )
    },
    latestEntries() {
      const all = [...this.$store.getters['time/allEntries']]
      return all
        .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
        .slice(0, 30)
    },
    entriesGroupedByDay() {
      const grouped = {}
      this.latestEntries.forEach((entry) => {
        const date = new Date(entry.startTime).toISOString().split('T')[0]
        if (!grouped[date]) {
          grouped[date] = []
        }
        grouped[date].push(entry)
      })
      // Sort days descending (most recent first)
      const sortedKeys = Object.keys(grouped).sort(
        (a, b) => new Date(b) - new Date(a)
      )
      const sortedGrouped = {}
      sortedKeys.forEach((key) => {
        sortedGrouped[key] = grouped[key]
      })
      return sortedGrouped
    },
    activeEntry() {
      return this.$store.getters['time/activeEntry']
    },
    activeElapsed() {
      if (!this.activeEntry) return ''
      const diff = this.now - new Date(this.activeEntry.startTime).getTime()
      return this.msToHMS(Math.max(0, diff))
    },
    chartDataByDay() {
      if (!this.entries.length) return null
      const totals = {}
      this.entries.forEach((e) => {
        const day = new Date(e.startTime).toLocaleDateString('pt-BR')
        const start = new Date(e.startTime).getTime()
        const end = e.endTime ? new Date(e.endTime).getTime() : this.now
        const duration = (end - start) / 1000 / 60 // minutes
        totals[day] = (totals[day] || 0) + duration
      })
      return {
        labels: Object.keys(totals),
        values: Object.values(totals).map((v) => Math.round(v)),
      }
    },
    chartDataByProject() {
      if (!this.entries.length) return null
      const totals = {}
      const projectColors = {}
      this.entries.forEach((e) => {
        const projectName = e.projectId?.name || 'Sem projeto'
        const projectColor = e.projectId?.color || '#02d35f'
        const start = new Date(e.startTime).getTime()
        const end = e.endTime ? new Date(e.endTime).getTime() : this.now
        const duration = (end - start) / 1000 / 60 // minutes
        totals[projectName] = (totals[projectName] || 0) + duration
        if (!projectColors[projectName]) {
          projectColors[projectName] = projectColor
        }
      })
      const labels = Object.keys(totals)
      return {
        labels,
        values: Object.values(totals).map((v) => Math.round(v)),
        colors: labels.map((label) => projectColors[label]),
      }
    },
  },
  async mounted() {
    // Load projects and cards using root store actions (same as TimeEntryForm)
    await this.$store.dispatch('loadProjects')
    await this.$store.dispatch('loadCards')
    await this.$store.dispatch('time/fetchEntries')
    this.timer = setInterval(() => {
      this.now = Date.now()
    }, 1000)
  },
  beforeDestroy() {
    if (this.timer) clearInterval(this.timer)
  },
  methods: {
    async startTracking() {
      await this.$store.dispatch('time/createEntry', {
        startTime: new Date(),
        description: this.descriptionInput,
        userId: this.$store.state.auth?.user?._id || null,
      })
      this.descriptionInput = ''
    },
    async stopTracking() {
      await this.$store.dispatch('time/stopEntry')
    },
    formatDate(date) {
      return new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date(date))
    },
    getProjectColor(project) {
      if (!project) return '#02d35f'
      // If it's just an ID string, look up the project from the store
      if (typeof project === 'string') {
        const found = this.$store.state.projects.find((p) => p._id === project)
        return found ? found.color || '#02d35f' : '#02d35f'
      }
      return project.color || '#02d35f'
    },
    getProjectName(project) {
      if (!project) return ''
      // If it's just an ID string, look up the project from the store
      if (typeof project === 'string') {
        const found = this.$store.state.projects.find((p) => p._id === project)
        return found ? found.name : ''
      }
      return project.name || ''
    },
    formatDuration(entry) {
      const start = new Date(entry.startTime).getTime()
      const end = entry.endTime ? new Date(entry.endTime).getTime() : this.now
      return this.msToHMS(end - start)
    },
    formatDurationCompact(entry) {
      const start = new Date(entry.startTime).getTime()
      const end = entry.endTime ? new Date(entry.endTime).getTime() : this.now
      const ms = end - start
      let seconds = Math.floor(ms / 1000)
      const h = Math.floor(seconds / 3600)
      seconds %= 3600
      const m = Math.floor(seconds / 60)
      const s = seconds % 60
      // Format as H:MM:SS like timer-desktop
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    },
    msToHMS(ms) {
      let seconds = Math.floor(ms / 1000)
      const h = Math.floor(seconds / 3600)
      seconds %= 3600
      const m = Math.floor(seconds / 60)
      const s = seconds % 60
      return `${h}h ${m}m ${s}s`
    },
    async restartTracking(entry) {
      await this.$store.dispatch('time/stopEntry')
      await this.$store.dispatch('time/createEntry', {
        startTime: new Date(),
        description: entry.description || '',
        cardId: entry.cardId?._id || entry.cardId || null,
        projectId: entry.projectId?._id || entry.projectId || null,
        userId: this.$store.state.auth?.user?._id || null,
      })
      // Ensure new entry has populated project/card objects
      await this.$store.dispatch('time/fetchEntries')
    },
    changeView(newView) {
      this.activeView = newView
    },
    handleCreateTag(tagName) {
      // TODO: Implement tag creation in store
      // For now, just log it
      // eslint-disable-next-line no-console
      console.log('Create tag:', tagName)
    },
    closeEditModal() {
      this.showEditModal = false
      this.selectedEntry = null
    },
    async handleEntrySaved() {
      this.closeEditModal()
      await this.$store.dispatch('time/fetchEntries')
    },
    openEditModal(entry) {
      this.selectedEntry = entry
      this.showEditModal = true
    },
    formatMinimal(entry) {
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
    },
    formatTimeRange(entry) {
      const start = new Date(entry.startTime)
      const end = entry.endTime ? new Date(entry.endTime) : null
      const startTime = start.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })
      const endTime = end
        ? end.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'em andamento'
      return `${startTime} - ${endTime}`
    },
    formatDayHeader(dateStr) {
      const date = new Date(dateStr + 'T00:00:00')
      const today = new Date()
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)

      const isToday = date.toDateString() === today.toDateString()
      const isYesterday = date.toDateString() === yesterday.toDateString()

      if (isToday) return 'Hoje'
      if (isYesterday) return 'Ontem'

      return date.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })
    },
    getDayTotal(entries) {
      const totalMinutes = entries.reduce((sum, e) => {
        const start = new Date(e.startTime).getTime()
        const end = e.endTime ? new Date(e.endTime).getTime() : this.now
        return sum + (end - start) / 1000 / 60
      }, 0)
      const hours = Math.floor(totalMinutes / 60)
      const minutes = Math.round(totalMinutes % 60)
      return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
    },
  },
}
</script>

<style scoped>
.time-page {
  padding: 2rem;
  min-height: 100vh;
  background: linear-gradient(135deg, #0d1117 0%, #161b22 100%);
  color: #e0e0e0;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #f0f6fc;
  margin: 0;
}

.header-stats {
  display: flex;
  gap: 2rem;
}

.header-stat {
  font-size: 0.9rem;
  color: #8b949e;
}

.header-stat strong {
  color: #f0f6fc;
  font-weight: 600;
}

/* Timer Input Section */
.timer-section {
  margin-bottom: 2rem;
}

/* Main Two Column Layout */
.main-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  align-items: start;
}

@media (max-width: 1200px) {
  .main-layout {
    grid-template-columns: 1fr;
  }

  .stats-column {
    order: -1;
  }
}

/* Column Titles */
.column-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #f0f6fc;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
}

/* Stats Row - Single Line */
.stats-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, #161b22 0%, #21262d 100%);
  border: 1px solid #30363d;
  border-radius: 12px;
  padding: 1rem;
}

.stat-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.stat-item:hover {
  background: rgba(255, 255, 255, 0.03);
}

.stat-icon-small {
  font-size: 1.25rem;
}

.stat-item.today .stat-icon-small {
  color: #02d35f;
}

.stat-item.week .stat-icon-small {
  color: #3b82f6;
}

.stat-item.month .stat-icon-small {
  color: #a855f7;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.stat-label-small {
  font-size: 0.7rem;
  font-weight: 500;
  color: #8b949e;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value-small {
  font-size: 1.1rem;
  font-weight: 700;
  color: #f0f6fc;
  font-family: 'Monaco', 'Menlo', monospace;
  font-variant-numeric: tabular-nums;
}

/* Day grouping styles */
.day-group {
  margin-bottom: 1.5rem;
}

.day-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #30363d;
  margin-bottom: 0.75rem;
}

.day-date {
  font-size: 0.9rem;
  font-weight: 600;
  color: #c9d1d9;
  text-transform: capitalize;
}

.day-total {
  font-size: 0.85rem;
  font-weight: 600;
  color: #02d35f;
  font-family: 'Monaco', 'Menlo', monospace;
}

.day-entries {
  list-style: none;
  padding: 0;
  margin: 0;
}

.time-range {
  color: #8b949e;
  font-size: 0.8rem;
}

.tag-chip {
  background: linear-gradient(135deg, #1e3a5f 0%, #1e4976 100%);
  border-color: #2f81f7;
  color: #79c0ff;
}

.project-chip {
  background: linear-gradient(135deg, #1a3d2e 0%, #1e5038 100%);
  border-color: #02d35f;
  color: #7ee787;
}

.card-chip {
  background: linear-gradient(135deg, #3d2e1a 0%, #504020 100%);
  border-color: #d29922;
  color: #e3b341;
}

/* Entries Column */
.entries-column {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.entries-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1.5rem 0;
  max-height: calc(100vh - 300px);
  overflow-y: auto;
}

/* Entry Cards - Timer Desktop Style */
.entry-card {
  border: 1px solid #30363d;
  border-radius: 12px;
  margin-bottom: 0.75rem;
  background: linear-gradient(135deg, #161b22 0%, #21262d 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  overflow: hidden;
}

.entry-card:hover {
  border-color: #02d35f;
  box-shadow: 0 4px 16px rgba(2, 211, 95, 0.15);
}

.entry-main {
  display: flex;
  align-items: stretch;
}

.entry-color-bar {
  width: 4px;
  flex-shrink: 0;
}

.entry-content {
  flex: 1;
  padding: 0.875rem 1rem;
  min-width: 0;
}

.entry-top-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.entry-description {
  font-size: 0.95rem;
  font-weight: 600;
  color: #f0f6fc;
  margin: 0;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.entry-duration-area {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.entry-duration-area .duration {
  font-weight: 600;
  font-size: 0.95rem;
  color: #c9d1d9;
  font-family: 'Monaco', 'Menlo', monospace;
  font-variant-numeric: tabular-nums;
}

.icon-btn {
  background: none;
  border: none;
  color: #8b949e;
  padding: 0.25rem;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-btn.card-btn {
  color: #8b949e;
}

.icon-btn.synced-btn {
  color: #02d35f;
}

.entry-bottom-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.entry-meta-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  min-width: 0;
}

.project-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8rem;
  color: #8b949e;
}

.project-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.tag-badge {
  background: rgba(47, 129, 247, 0.15);
  color: #79c0ff;
  padding: 0.125rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}

.entry-details {
  font-size: 0.8rem;
  color: #8b949e;
  margin-top: 0.5rem;
}

.manual-entry-btn {
  width: 100%;
  padding: 1rem;
  background: transparent;
  border: 2px dashed #30363d;
  border-radius: 12px;
  color: #8b949e;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.manual-entry-btn:hover {
  border-color: #02d35f;
  color: #02d35f;
  background: rgba(2, 211, 95, 0.05);
}

/* Graphs Section */
.graphs-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.icon-button {
  background: linear-gradient(135deg, #02d35f 0%, #01b84f 100%);
  color: #0d2c40;
  border: none;
  border-radius: 8px;
  padding: 0.625rem 1rem;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(2, 211, 95, 0.2);
}

.icon-button:hover {
  background: linear-gradient(135deg, #01b84f 0%, #019a42 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(2, 211, 95, 0.3);
}

.edit-button {
  margin-top: 0.75rem;
  background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
  color: #fff;
}

.edit-button:hover {
  background: linear-gradient(135deg, #1565c0 0%, #0d47a1 100%);
}

.light-backdrop {
  background-color: rgba(0, 0, 0, 0.15) !important;
}

.calendar-container {
  margin-top: 20px;
  background: #1e1e1e;
  border-radius: 8px;
  padding: 15px;
  border: 1px solid #333;
}

/* FullCalendar dark theme customization */
.calendar-container :deep(.fc) {
  background: #1e1e1e;
  color: #e0e0e0;
}

.calendar-container :deep(.fc-toolbar) {
  background: #2a2a2a;
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 15px;
}

.calendar-container :deep(.fc-button) {
  background: #2e7d32 !important;
  border-color: #2e7d32 !important;
  color: #fff !important;
}

.calendar-container :deep(.fc-button:hover) {
  background: #388e3c !important;
  border-color: #388e3c !important;
}

.calendar-container :deep(.fc-button:disabled) {
  background: #555 !important;
  border-color: #555 !important;
  opacity: 0.6;
}

.calendar-container :deep(.fc-daygrid-day) {
  background: #1e1e1e;
  border-color: #333;
}

.calendar-container :deep(.fc-timegrid-slot) {
  border-color: #333;
}

.calendar-container :deep(.fc-col-header-cell) {
  background: #2a2a2a;
  color: #e0e0e0;
  border-color: #333;
}

.calendar-container :deep(.fc-event) {
  border-radius: 4px;
  font-size: 12px;
}

.view-tabs {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 2rem;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 12px;
  padding: 0.5rem;
}

.view-tabs button {
  flex: 1;
  background: transparent;
  color: #8b949e;
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.25rem;
  cursor: pointer;
  font-weight: 500;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.view-tabs button:hover {
  background: rgba(2, 211, 95, 0.1);
  color: #02d35f;
}

.view-tabs button.active {
  background: linear-gradient(135deg, #02d35f 0%, #01b84f 100%);
  color: #0d2c40;
  box-shadow: 0 4px 12px rgba(2, 211, 95, 0.3);
}

.graphs-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 0;
}

/* Responsive adjustments for graphs */
@media (max-width: 768px) {
  .graphs-container {
    gap: 1.5rem;
  }
}

.chart-box {
  border-radius: 8px;
  background: linear-gradient(135deg, #161b22, #21262daf);
  padding: 1rem;
}

.chart-title {
  font-size: 0.9rem;
  font-weight: 500;
  color: #c9d1d9;
  margin-bottom: 0.5rem;
}

@media (max-width: 768px) {
  .chart-box {
    padding: 0.75rem;
  }
  .chart-title {
    font-size: 0.875rem;
  }
}
</style>

<style scoped>
.entry-meta {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  font-size: 0.85rem;
  color: #aaa;
}

.duration {
  font-weight: 500;
  color: #02d35f;
  font-family: 'Monaco', monospace;
}

.play-btn {
  opacity: 0;
  transition: all 0.2s ease-in-out;
  background: #02d35f;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  color: #0d2c40;
  cursor: pointer;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.play-btn:hover {
  background: #01b850;
  transform: scale(1.1);
}

.entry-card:hover .play-btn {
  opacity: 1;
}
</style>

<style scoped>
.cleaner-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.active-entry {
  background: linear-gradient(
    135deg,
    rgba(2, 211, 95, 0.1) 0%,
    rgba(1, 184, 79, 0.05) 100%
  );
  border: 2px solid #02d35f;
  animation: pulse-border 2s ease-in-out infinite;
}

@keyframes pulse-border {
  0%,
  100% {
    box-shadow: 0 0 20px rgba(2, 211, 95, 0.2);
  }
  50% {
    box-shadow: 0 0 30px rgba(2, 211, 95, 0.4);
  }
}

.active-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.active-header h2 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #f0f6fc;
  margin: 0;
}

.elapsed {
  font-weight: 700;
  font-size: 2rem;
  color: #02d35f;
  font-family: 'Monaco', 'Menlo', monospace;
  letter-spacing: 0.05em;
  font-variant-numeric: tabular-nums;
}

.started-at {
  font-size: 0.875rem;
  color: #8b949e;
  font-weight: 500;
}

.tracking-input {
  width: 100%;
  padding: 0.875rem 1rem;
  border-radius: 10px;
  border: 2px solid #30363d;
  background: #0d1117;
  color: #f0f6fc;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.tracking-input:focus {
  outline: none;
  border-color: #02d35f;
  box-shadow: 0 0 0 3px rgba(2, 211, 95, 0.1);
}

.tracking-input::placeholder {
  color: #8b949e;
}

.actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.start-btn {
  flex: 1;
  background: linear-gradient(135deg, #02d35f 0%, #01b84f 100%);
  color: #0d2c40;
  border: none;
  padding: 0.875rem 1.5rem;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(2, 211, 95, 0.3);
}

.start-btn:hover {
  background: linear-gradient(135deg, #01b84f 0%, #019a42 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(2, 211, 95, 0.4);
}

.manual-btn {
  background: #161b22;
  color: #8b949e;
  border: 1px solid #30363d;
  border-radius: 10px;
  padding: 0.875rem 1.25rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.manual-btn:hover {
  background: #21262d;
  color: #f0f6fc;
  border-color: #02d35f;
}

.stop-btn {
  align-self: flex-end;
  background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
}

.stop-btn:hover {
  background: linear-gradient(135deg, #c82333 0%, #bd2130 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(220, 53, 69, 0.4);
}
</style>

<style scoped>
.entry-line {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}

.entry-line h5 {
  font-size: 1rem;
  font-weight: 600;
  color: #f0f6fc;
  margin: 0;
  flex: 1;
}

.chips {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-top: 0.5rem;
}

.chip {
  background: linear-gradient(135deg, #161b22 0%, #21262d 100%);
  color: #8b949e;
  border: 1px solid #30363d;
  border-radius: 16px;
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.chip:hover {
  border-color: #02d35f;
  color: #02d35f;
}

.user-chip {
  background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
  border-color: #3b82f6;
  color: #dbeafe;
}

.user-chip:hover {
  border-color: #60a5fa;
  color: #fff;
}
</style>

<style scoped>
.dashboard-layout {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 2rem;
  align-items: start;
}

@media (max-width: 1200px) {
  .dashboard-layout {
    grid-template-columns: 1fr;
  }

  .calendar-side {
    order: -1;
  }
}

.entries-list {
  min-width: 0;
}

.calendar-side {
  min-width: 0;
}

.calendar-side :deep(.fc) {
  height: 100%;
}
</style>

<style scoped>
.custom-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
}
.custom-popup {
  position: relative;
  background: transparent;
  border: none;
}
.close-btn {
  position: absolute;
  top: 8px;
  right: 12px;
  border: none;
  background: transparent;
  font-size: 1.5rem;
  color: #fff;
  cursor: pointer;
}
</style>
