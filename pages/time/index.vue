<template>
  <div class="time-page">
    <div class="view-tabs">
      <button
        :class="{ active: activeView === 'latest' }"
        @click="changeView('latest')"
      >
        Visão Geral
      </button>
      <button
        :class="{ active: activeView === 'week' }"
        @click="changeView('week')"
      >
        Calendário
      </button>
      <button
        :class="{ active: activeView === 'graphs' }"
        @click="changeView('graphs')"
      >
        Gráficos
      </button>
    </div>
    <!-- Últimos registros: show last 10 entries -->
    <div v-if="activeView === 'latest'" class="dashboard-layout">
      <ul class="entries-list">
        <div v-if="activeEntry" class="entry-card active-entry cleaner-card">
          <div class="active-header">
            <h2>{{ activeEntry.description || 'Sessão sem descrição' }}</h2>
            <span class="elapsed">{{ activeElapsed }}</span>
          </div>
          <p class="started-at">
            Iniciada em {{ formatDate(activeEntry.startTime) }}
          </p>
          <button class="stop-btn" @click="stopTracking">Parar</button>
        </div>

        <div v-else class="entry-card start-tracking cleaner-card">
          <input
            v-model="descriptionInput"
            type="text"
            class="tracking-input"
            placeholder="No que você está trabalhando?"
          />
          <div class="actions">
            <button class="start-btn" @click="startTracking">
              Iniciar cronômetro
            </button>
            <button class="manual-btn" @click="showNewForm = true">
              Adicionar manualmente
            </button>
          </div>
          <CustomModal :visible="showNewForm" @close="showNewForm = false">
            <TimeEntryForm @close="showNewForm = false" />
          </CustomModal>
        </div>
        <li
          v-for="entry in latestEntries"
          :key="entry._id"
          class="entry-card cursor-pointer"
          @click="openEditModal(entry)"
        >
          <div class="entry-line">
            <h5>{{ entry.description }}</h5>
            <div class="entry-meta">
              <span class="minimal">{{ formatMinimal(entry) }}</span>
              <span class="duration">{{ formatDuration(entry) }}</span>
              <button class="play-btn" @click.stop="restartTracking(entry)">
                ▶
              </button>
            </div>
          </div>
          <div class="chips">
            <span v-if="entry.cardId" class="chip">
              Card: {{ entry.cardId.title || entry.cardId }}
            </span>
            <span v-if="entry.projectId" class="chip">
              Projeto: {{ entry.projectId.name || entry.projectId }}
            </span>
          </div>
        </li>
      </ul>
      <div class="calendar-side">
        <FullCalendar :options="calendarOptions" />
      </div>
    </div>

    <!-- Edit Modal -->
    <CustomModal :visible="showEditModal" @close="closeEditModal">
      <TimeEntryForm
        v-if="selectedEntry"
        :entry="selectedEntry"
        @saved="handleEntrySaved"
        @close="closeEditModal"
      />
    </CustomModal>

    <!-- Calendar view for Week -->
    <div v-if="activeView === 'week'" class="calendar-container">
      <FullCalendar :options="calendarOptions" />
    </div>
  </div>
</template>

<script>
import FullCalendar from '@fullcalendar/vue'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
export default {
  components: {
    TimeEntryForm: () => import('~/components/TimeEntryForm.vue'),
    FullCalendar,
    CustomModal: () => import('~/components/CustomModal.vue'),
  },
  data() {
    return {
      showNewForm: false,
      showEditModal: false,
      selectedEntry: null,
      timer: null,
      now: Date.now(),
      descriptionInput: '',
      activeView: 'week',
    }
  },
  // removed incorrect created hook to avoid duplication
  computed: {
    calendarOptions() {
      const baseOptions = {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
        headerToolbar: {
          left: 'prev,next today',
          center: 'title',
          right: 'timeGridWeek timeGridDay',
        },
        initialView: 'timeGridWeek',
        events: this.calendarEvents,
        eventDisplay: 'block',
        height: 'auto',
        locale: 'pt-br',
        firstDay: 0, // Sunday
        eventTimeFormat: {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        },
        nowIndicator: true,
        eventClick: this.handleEventClick,
        dateClick: this.handleDateClick,
        selectable: true,
        select: this.handleSelect,
        unselectAuto: true,
        editable: true,
        allDaySlot: false,
      }

      return baseOptions
    },
    calendarEvents() {
      return this.entries.map((entry) => ({
        title: entry.description || 'Sem descrição',
        start: entry.startTime,
        end: entry.endTime || new Date(),
        backgroundColor: entry.endTime ? '#2e7d32' : '#ff9800',
        borderColor: entry.endTime ? '#1b5e20' : '#f57c00',
        textColor: '#ffffff',
        fullEntry: entry,
      }))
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
        .slice(0, 10)
    },
    activeEntry() {
      return this.$store.getters['time/activeEntry']
    },
    activeElapsed() {
      if (!this.activeEntry) return ''
      const diff = this.now - new Date(this.activeEntry.startTime).getTime()
      return this.msToHMS(diff)
    },
  },
  async mounted() {
    await this.$store.dispatch('time/fetchEntries')
    this.timer = setInterval(() => {
      this.now = Date.now()
    }, 1000)
  },
  beforeDestroy() {
    if (this.timer) clearInterval(this.timer)
  },
  methods: {
    handleEventClick(info) {
      this.selectedEntry = info.event.extendedProps.fullEntry
      this.showEditModal = true
    },
    handleDateClick(info) {
      // open modal to create entry at clicked time slot
      const startDate = info.date
      const endDate = new Date(startDate)
      endDate.setHours(startDate.getHours() + 1)

      this.selectedEntry = {
        description: '',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      }

      this.showEditModal = true
    },
    handleSelect(info) {
      const startDate = info.start
      const endDate = info.end
      this.selectedEntry = {
        date: startDate.toISOString().split('T')[0],
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      }
      this.showEditModal = true
    },
    closeEditModal() {
      this.showEditModal = false
      this.selectedEntry = null
    },
    handleEntrySaved() {
      this.closeEditModal()
    },
    async startTracking() {
      await this.$store.dispatch('time/createEntry', {
        startTime: new Date(),
        description: this.descriptionInput,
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
    formatDuration(entry) {
      const start = new Date(entry.startTime).getTime()
      const end = entry.endTime ? new Date(entry.endTime).getTime() : Date.now()
      return this.msToHMS(end - start)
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
      })
      // Ensure new entry has populated project/card objects
      await this.$store.dispatch('time/fetchEntries')
    },
    changeView(newView) {
      console.log('[DEBUG time/index.vue] changeView called with:', newView)
      this.activeView = newView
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
  },
}
</script>

<style scoped>
.time-page {
  padding: 20px;
  background-color: #121212;
  color: #e0e0e0;
}
.entry-card {
  border: 1px solid #333;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
  background: #1e1e1e;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}
.entries-list {
  list-style: none;
  padding: 0;
}
.icon-button {
  background: #2e7d32;
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 8px 12px;
  cursor: pointer;
}
.icon-button:hover {
  background: #388e3c;
}

.edit-button {
  margin-top: 10px;
  background: #1976d2;
}
.edit-button:hover {
  background: #1e88e5;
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
  gap: 10px;
  margin-bottom: 20px;
}

.view-tabs button {
  background: #2a2a2a;
  color: #e0e0e0;
  border: 1px solid #333;
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.view-tabs button:hover {
  background: #333;
}

.view-tabs button.active {
  background: #2e7d32;
  border-color: #2e7d32;
  color: #fff;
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
  transition: opacity 0.2s ease-in-out;
  background: #02d35f;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  color: #0d2c40;
  cursor: pointer;
  font-weight: bold;
}
.entry-card:hover .play-btn {
  opacity: 1;
}
</style>

<style scoped>
.cleaner-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.active-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.elapsed {
  font-weight: 600;
  color: #02d35f;
  font-family: 'Monaco', monospace;
}

.started-at {
  font-size: 0.85rem;
  color: #aaa;
}

.tracking-input {
  width: 100%;
  padding: 0.5rem;
  border-radius: 6px;
  border: 1px solid #444;
  background: #222;
  color: #eee;
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.start-btn {
  background-color: #02d35f;
  color: #0d2c40;
  border: none;
  padding: 0.5rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}
.start-btn:hover {
  background-color: #01b84f;
}

.manual-btn {
  background-color: #2a2a2a;
  color: #e0e0e0;
  border: 1px solid #444;
  border-radius: 4px;
  padding: 0.5rem 1rem;
  cursor: pointer;
}
.manual-btn:hover {
  background-color: #333;
}

.stop-btn {
  align-self: flex-end;
  background-color: #dc3545;
  color: #fff;
  border: none;
  padding: 0.4rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}
.stop-btn:hover {
  background-color: #c82333;
}
</style>

<style scoped>
.entry-line {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 5px;
}
.chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.chip {
  background: #2a2a2a;
  color: #e0e0e0;
  border: 1px solid #444;
  border-radius: 12px;
  padding: 2px 8px;
  font-size: 12px;
}
</style>

<style scoped>
.dashboard-layout {
  display: flex;
  gap: 20px;
}

.entries-list {
  flex: 1;
  max-width: 50%;
}

.calendar-side {
  flex: 1;
  max-width: 50%;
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
