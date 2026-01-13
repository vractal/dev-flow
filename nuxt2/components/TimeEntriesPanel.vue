<template>
  <div class="time-entries-wrapper">
    <div
      class="tracked-time-container d-flex align-items-center justify-content-center"
      @click="toggleEntries"
    >
      <b-icon-clock class="mr-2" />
      <i class="mr-2">{{ totalTrackedTime }}</i
      ><small><i>(editar)</i></small>
    </div>

    <CustomModal :visible="showEntries" @close="toggleEntries">
      <h5 class="text-primary mb-3">
        <b-icon-clock class="mr-1" /> Registros de Tempo
      </h5>
      <div class="entries-container">
        <div v-if="timeEntries.length" class="entries-list">
          <div v-for="entry in timeEntries" :key="entry._id" class="entry-card">
            <div class="entry-header">
              <h5 class="entry-title">
                {{ entry.description || 'Sessão sem descrição' }}
              </h5>
              <span class="duration">{{ formatDuration(entry) }}</span>
            </div>
            <div class="entry-meta">
              <span class="minimal">{{ formatMinimal(entry) }}</span>
            </div>
            <div class="chips">
              <span v-if="entry.projectId" class="chip">
                Projeto: {{ entry.projectId.name || entry.projectId }}
              </span>
              <span v-if="entry.userId" class="chip user-chip">
                <b-icon icon="person-fill" class="mr-1"></b-icon>
                {{ entry.userId.name || entry.userId.email || entry.userId }}
              </span>
            </div>
          </div>
        </div>
        <div v-else class="empty-state">
          <b-icon icon="clock" class="empty-icon"></b-icon>
          <p class="empty-text">Nenhum registro de tempo</p>
        </div>
      </div>
    </CustomModal>
  </div>
</template>

<script>
import CustomModal from '@/components/CustomModal.vue'

export default {
  name: 'TimeEntriesPanel',
  components: { CustomModal },
  props: {
    cardId: {
      type: String,
      required: true,
    },
    showCard: {
      type: Boolean,
      required: true,
    },
    entries: {
      type: Array,
      required: false,
    },
  },
  data() {
    return {
      timeEntries: [],
      showEntries: false,
    }
  },
  computed: {
    totalTrackedTime() {
      if (!this.timeEntries.length) return '0h registradas'
      const totalMs = this.timeEntries.reduce((acc, e) => {
        if (!e.startTime || !e.endTime) return acc
        return acc + (new Date(e.endTime) - new Date(e.startTime))
      }, 0)
      const totalMinutes = Math.floor(totalMs / 60000)
      const h = Math.floor(totalMinutes / 60)
      const m = totalMinutes % 60
      return h ? `${h}h ${m}m registradas` : `${m}m registradas`
    },
  },
  watch: {
    showCard(val) {
      if (val) {
        this.$store
          .dispatch('time/fetchTimeEntriesByCard', this.cardId)
          .then((entries) => {
            this.timeEntries = entries
          })
      }
    },
  },
  mounted() {
    if (this.entries) {
      this.timeEntries = this.entries
    }
  },
  methods: {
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
    formatDuration(entry) {
      const start = new Date(entry.startTime).getTime()
      const end = entry.endTime ? new Date(entry.endTime).getTime() : Date.now()
      const diff = end - start
      let seconds = Math.floor(diff / 1000)
      const h = Math.floor(seconds / 3600)
      seconds %= 3600
      const m = Math.floor(seconds / 60)
      return `${h}h ${m}m`
    },
    toggleEntries() {
      this.showEntries = !this.showEntries
      if (this.showEntries) {
        this.$store
          .dispatch('time/fetchTimeEntriesByCard', this.cardId)
          .then((entries) => {
            this.timeEntries = entries
          })
      }
    },
  },
}
</script>
<style scoped>
.entries-container {
  max-height: 400px;
  overflow-y: auto;
  margin-top: 10px;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 12px;
}
.entries-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.entry-card {
  background: #1e1e1e;
  border: 1px solid #333;
  border-radius: 8px;
  padding: 14px;
  font-size: 0.9rem;
  color: #e0e0e0;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
}
.entry-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.entry-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 500;
  color: #f0f6fc;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 75%;
}
.entry-meta {
  font-size: 0.8rem;
  color: #aaa;
}
.chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 6px;
}
.chip {
  background: #2a2a2a;
  color: #e0e0e0;
  border: 1px solid #444;
  border-radius: 12px;
  padding: 2px 8px;
  font-size: 12px;
}
.user-chip {
  background: #1e3a8a;
  border-color: #3b82f6;
  color: #dbeafe;
}
.duration {
  font-weight: 600;
  color: #02d35f;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1rem;
  color: #8b949e;
}
.empty-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #444;
}
.empty-text {
  font-size: 0.9rem;
  font-style: italic;
}
.modal-title {
  color: #c9d1d9;
  font-weight: 600;
  margin-bottom: 15px;
}
.tracked-time-container {
  cursor: pointer;
}
@media (max-width: 768px) {
  .entry-card {
    font-size: 0.8rem;
    padding: 10px;
  }
  .entry-title {
    max-width: 65%;
    font-size: 0.85rem;
  }
  .duration {
    font-size: 0.8rem;
  }
}
</style>
