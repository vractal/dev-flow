<template>
  <div class="time-tracker-header">
    <span
      v-if="isTracking"
      class="entry-name clickable"
      :title="(activeEntry && activeEntry.description) || 'Clique para editar'"
      @click="openEditModal"
    >
      {{ truncatedEntryName || 'Sem descrição' }}
    </span>
    <input
      v-else
      v-model="entryDescription"
      type="text"
      class="entry-input"
      placeholder="No que está trabalhando?"
      @keyup.enter="startTracking"
    />
    <span v-if="isTracking" class="time-display">{{
      formattedElapsedTime
    }}</span>
    <b-icon icon="clock" scale="1.2"></b-icon>
    <button
      :class="['track-btn', { tracking: isTracking }]"
      @click="toggleTracking"
    >
      {{ isTracking ? '■' : '▶' }}
    </button>

    <!-- Edit Modal -->
    <CustomModal :visible="showEditModal" @close="closeEditModal">
      <TimeEntryForm
        v-if="activeEntry"
        :entry="activeEntry"
        @saved="handleEntrySaved"
      />
    </CustomModal>
  </div>
</template>

<script>
import CustomModal from '~/components/CustomModal.vue'
export default {
  name: 'TimeTrackerHeader',
  components: {
    TimeEntryForm: () => import('~/components/TimeEntryForm.vue'),
    CustomModal,
  },
  data() {
    return {
      timer: null,
      now: Date.now(),
      entryDescription: '',
      showEditModal: false,
    }
  },
  computed: {
    activeEntry() {
      return this.$store.state.time.activeEntry
    },
    isTracking() {
      return this.$store.getters['time/isTracking']
    },
    formattedElapsedTime() {
      if (!this.isTracking || !this.activeEntry) return ''
      const start = new Date(this.activeEntry.startTime).getTime()
      const diff = Math.max(0, this.now - start)
      const totalSeconds = Math.floor(diff / 1000)
      const hours = Math.floor(totalSeconds / 3600)
        .toString()
        .padStart(2, '0')
      const minutes = Math.floor((totalSeconds % 3600) / 60)
        .toString()
        .padStart(2, '0')
      const seconds = (totalSeconds % 60).toString().padStart(2, '0')
      return `${hours}:${minutes}:${seconds}`
    },
    truncatedEntryName() {
      if (!this.activeEntry || !this.activeEntry.description) return ''
      return this.activeEntry.description.length > 25
        ? this.activeEntry.description.slice(0, 25) + '…'
        : this.activeEntry.description
    },
  },
  watch: {
    activeEntry: {
      handler(newEntry) {
        if (newEntry && !this.isTracking) {
          this.entryDescription = newEntry.description || ''
        }
      },
      immediate: true,
    },
  },
  mounted() {
    // Start the timer to update elapsed time every second
    this.timer = setInterval(() => {
      this.now = Date.now()
    }, 1000)
  },
  beforeDestroy() {
    // Clean up the timer when component is destroyed
    if (this.timer) {
      clearInterval(this.timer)
    }
  },
  methods: {
    async toggleTracking() {
      if (this.isTracking) {
        await this.$store.dispatch('time/stopEntry')
        this.entryDescription = ''
      } else {
        await this.startTracking()
      }
    },
    async startTracking() {
      if (!this.isTracking) {
        const description =
          this.entryDescription.trim() || 'Sessão sem descrição'
        await this.$store.dispatch('time/createEntry', {
          startTime: new Date(),
          description,
        })
      }
    },
    openEditModal() {
      if (this.activeEntry) {
        this.showEditModal = true
      }
    },
    closeEditModal() {
      this.showEditModal = false
    },
    async handleEntrySaved() {
      this.closeEditModal()
      // Refresh entries to get updated data
      await this.$store.dispatch('time/fetchEntries')
    },
  },
}
</script>

<style scoped>
.time-tracker-header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-size: 0.875rem;
  color: #c9d1d9;
  gap: 0.875rem;
  margin-left: auto;
}

.track-btn {
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #02d35f 0%, #01b84f 100%);
  color: #0d2c40;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(2, 211, 95, 0.3);
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.track-btn:hover {
  background: linear-gradient(135deg, #01b84f 0%, #019a42 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(2, 211, 95, 0.4);
}

.track-btn.tracking {
  background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(220, 53, 69, 0.3);
}

.track-btn.tracking:hover {
  background: linear-gradient(135deg, #c82333 0%, #bd2130 100%);
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.4);
}

.track-btn:active {
  transform: translateY(0);
}

.time-display {
  font-weight: 700;
  color: #02d35f;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 1rem;
  letter-spacing: 0.05em;
  white-space: nowrap;
  text-shadow: 0 0 10px rgba(2, 211, 95, 0.3);
  font-variant-numeric: tabular-nums;
}

.entry-input {
  background: rgba(13, 17, 23, 0.6);
  border: 1px solid #30363d;
  border-radius: 6px;
  color: #f0f6fc;
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 220px;
  outline: none;
  padding: 0.375rem 0.75rem;
  margin: 0;
  transition: all 0.3s ease;
}

.entry-input:focus {
  border-color: #02d35f;
  box-shadow: 0 0 0 2px rgba(2, 211, 95, 0.1);
  background: rgba(13, 17, 23, 0.9);
}

.entry-input::placeholder {
  color: #8b949e;
  font-style: italic;
}

.entry-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.entry-name {
  color: #8b949e;
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 220px;
  padding: 0;
  margin: 0;
}

.entry-name.clickable {
  cursor: pointer;
  transition: all 0.3s ease;
}

.entry-name.clickable:hover {
  color: #02d35f;
  text-decoration: underline;
}

/* Responsive behavior for smaller screens */
@media (max-width: 768px) {
  .time-tracker-header {
    font-size: 0.8rem;
    gap: 0.5rem;
  }

  .track-btn {
    padding: 0.25rem 0.5rem;
    font-size: 0.8rem;
  }

  .time-display {
    font-size: 0.85rem;
  }

  .entry-input {
    max-width: 120px;
    font-size: 0.75rem;
  }

  .entry-name {
    max-width: 120px;
    font-size: 0.75rem;
  }
}

@media (max-width: 576px) {
  .entry-input,
  .entry-name {
    display: none;
  }

  .time-tracker-header {
    gap: 0.5rem;
  }
}
</style>
