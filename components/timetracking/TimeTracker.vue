<template>
  <div class="time-tracker">
    <b-card class="mb-3">
      <h4>Time Tracking</h4>
      
      <!-- Timer Controls -->
      <div v-if="!runningTimer" class="timer-controls mb-3">
        <b-button variant="primary" @click="startTimer" :disabled="!card">
          <b-icon icon="play-fill" aria-hidden="true"></b-icon>
          Start Timer
        </b-button>
        <b-button variant="outline-primary" @click="showManualEntryForm = true" class="ml-2">
          <b-icon icon="plus" aria-hidden="true"></b-icon>
          Add Time Manually
        </b-button>
      </div>
      
      <!-- Running Timer -->
      <div v-if="runningTimer" class="running-timer mb-3">
        <div class="d-flex align-items-center">
          <div class="timer-display">
            <h3 class="mb-0">{{ formattedElapsedTime }}</h3>
          </div>
          <div class="ml-3">
            <b-button variant="danger" @click="stopTimer">
              <b-icon icon="stop-fill" aria-hidden="true"></b-icon>
              Stop
            </b-button>
          </div>
        </div>
        <div class="mt-2">
          <small>Started at {{ formatTime(runningTimer.start_time) }}</small>
          <div v-if="runningTimer.description">{{ runningTimer.description }}</div>
        </div>
      </div>
      
      <!-- Manual Time Entry Form -->
      <b-collapse v-model="showManualEntryForm">
        <b-card class="mb-3">
          <h5>Add Time Manually</h5>
          <b-form @submit.prevent="addManualTimeEntry">
            <b-form-group label="Description">
              <b-form-input
                v-model="manualEntry.description"
                placeholder="What did you work on?"
              ></b-form-input>
            </b-form-group>
            
            <b-form-row>
              <b-col>
                <b-form-group label="Start Date/Time">
                  <b-form-datepicker
                    v-model="manualEntry.startDate"
                    class="mb-2"
                  ></b-form-datepicker>
                  <b-form-timepicker
                    v-model="manualEntry.startTime"
                  ></b-form-timepicker>
                </b-form-group>
              </b-col>
              <b-col>
                <b-form-group label="End Date/Time">
                  <b-form-datepicker
                    v-model="manualEntry.endDate"
                    class="mb-2"
                  ></b-form-datepicker>
                  <b-form-timepicker
                    v-model="manualEntry.endTime"
                  ></b-form-timepicker>
                </b-form-group>
              </b-col>
            </b-form-row>
            
            <div class="d-flex justify-content-end">
              <b-button
                variant="secondary"
                @click="showManualEntryForm = false"
                class="mr-2"
              >
                Cancel
              </b-button>
              <b-button type="submit" variant="primary">
                Save Time Entry
              </b-button>
            </div>
          </b-form>
        </b-card>
      </b-collapse>
      
      <!-- Time Entries List -->
      <div v-if="timeEntries.length > 0">
        <h5>Time Entries</h5>
        <b-table
          :items="timeEntries"
          :fields="timeEntryFields"
          striped
          hover
          responsive
        >
          <template #cell(duration)="data">
            {{ formatDuration(data.item.duration) }}
          </template>
          
          <template #cell(start_time)="data">
            {{ formatDateTime(data.item.start_time) }}
          </template>
          
          <template #cell(end_time)="data">
            {{ data.item.end_time ? formatDateTime(data.item.end_time) : '-' }}
          </template>
          
          <template #cell(actions)="data">
            <b-button
              size="sm"
              variant="danger"
              @click="deleteTimeEntry(data.item._id)"
            >
              <b-icon icon="trash" aria-hidden="true"></b-icon>
            </b-button>
          </template>
        </b-table>
        
        <div class="d-flex justify-content-between align-items-center mt-3">
          <div>
            <strong>Total Time:</strong> {{ formatDuration(totalDuration) }}
          </div>
        </div>
      </div>
      <div v-else class="text-center py-3">
        <p class="text-muted">No time entries yet</p>
      </div>
    </b-card>
  </div>
</template>

<script>
export default {
  props: {
    card: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      timeEntries: [],
      runningTimer: null,
      timerInterval: null,
      elapsedTime: 0,
      showManualEntryForm: false,
      manualEntry: {
        description: '',
        startDate: new Date().toISOString().substr(0, 10),
        startTime: new Date().toTimeString().substr(0, 5),
        endDate: new Date().toISOString().substr(0, 10),
        endTime: new Date().toTimeString().substr(0, 5)
      },
      timeEntryFields: [
        { key: 'description', label: 'Description' },
        { key: 'start_time', label: 'Start Time' },
        { key: 'end_time', label: 'End Time' },
        { key: 'duration', label: 'Duration' },
        { key: 'actions', label: 'Actions' }
      ]
    }
  },
  computed: {
    formattedElapsedTime() {
      const totalSeconds = Math.floor(this.elapsedTime / 1000)
      const hours = Math.floor(totalSeconds / 3600)
      const minutes = Math.floor((totalSeconds % 3600) / 60)
      const seconds = totalSeconds % 60
      
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    },
    totalDuration() {
      return this.timeEntries.reduce((total, entry) => {
        return total + (entry.duration || 0)
      }, 0)
    }
  },
  mounted() {
    this.fetchTimeEntries()
    this.checkForRunningTimer()
  },
  beforeDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval)
    }
  },
  methods: {
    async fetchTimeEntries() {
      try {
        const response = await this.$axios.$get('/api/time-entries', {
          params: {
            card: this.card._id
          }
        })
        this.timeEntries = response
      } catch (error) {
        console.error('Error fetching time entries:', error)
        this.$toast.error('Failed to load time entries')
      }
    },
    
    async checkForRunningTimer() {
      try {
        const response = await this.$axios.$get('/api/time-entries', {
          params: {
            card: this.card._id,
            is_running: true
          }
        })
        
        if (response.length > 0) {
          this.runningTimer = response[0]
          this.startTimerInterval()
        }
      } catch (error) {
        console.error('Error checking for running timer:', error)
      }
    },
    
    startTimerInterval() {
      if (this.runningTimer) {
        const startTime = new Date(this.runningTimer.start_time).getTime()
        
        this.timerInterval = setInterval(() => {
          const now = Date.now()
          this.elapsedTime = now - startTime
        }, 1000)
        
        // Initial calculation
        const now = Date.now()
        this.elapsedTime = now - startTime
      }
    },
    
    async startTimer() {
      try {
        const response = await this.$axios.$post('/api/time-entries/start', {
          card: this.card._id,
          description: ''
        })
        
        this.runningTimer = response
        this.startTimerInterval()
        this.$toast.success('Timer started')
      } catch (error) {
        console.error('Error starting timer:', error)
        this.$toast.error('Failed to start timer')
      }
    },
    
    async stopTimer() {
      try {
        await this.$axios.$post(`/api/time-entries/${this.runningTimer._id}/stop`)
        
        clearInterval(this.timerInterval)
        this.timerInterval = null
        this.runningTimer = null
        this.elapsedTime = 0
        
        this.fetchTimeEntries()
        this.$toast.success('Timer stopped')
      } catch (error) {
        console.error('Error stopping timer:', error)
        this.$toast.error('Failed to stop timer')
      }
    },
    
    async addManualTimeEntry() {
      try {
        // Combine date and time
        const startDateTime = new Date(`${this.manualEntry.startDate}T${this.manualEntry.startTime}:00`)
        const endDateTime = new Date(`${this.manualEntry.endDate}T${this.manualEntry.endTime}:00`)
        
        // Validate dates
        if (endDateTime <= startDateTime) {
          this.$toast.error('End time must be after start time')
          return
        }
        
        await this.$axios.$post('/api/time-entries', {
          card: this.card._id,
          description: this.manualEntry.description,
          start_time: startDateTime,
          end_time: endDateTime
        })
        
        // Reset form
        this.manualEntry = {
          description: '',
          startDate: new Date().toISOString().substr(0, 10),
          startTime: new Date().toTimeString().substr(0, 5),
          endDate: new Date().toISOString().substr(0, 10),
          endTime: new Date().toTimeString().substr(0, 5)
        }
        
        this.showManualEntryForm = false
        this.fetchTimeEntries()
        this.$toast.success('Time entry added')
      } catch (error) {
        console.error('Error adding time entry:', error)
        this.$toast.error('Failed to add time entry')
      }
    },
    
    async deleteTimeEntry(id) {
      if (confirm('Are you sure you want to delete this time entry?')) {
        try {
          await this.$axios.$delete(`/api/time-entries/${id}`)
          this.fetchTimeEntries()
          this.$toast.success('Time entry deleted')
        } catch (error) {
          console.error('Error deleting time entry:', error)
          this.$toast.error('Failed to delete time entry')
        }
      }
    },
    
    formatDateTime(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`
    },
    
    formatTime(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return date.toLocaleTimeString()
    },
    
    formatDuration(minutes) {
      if (!minutes) return '0h 0m'
      
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      
      return `${hours}h ${mins}m`
    }
  }
}
</script>

<style scoped>
.time-tracker {
  margin-top: 20px;
}

.timer-display {
  font-family: monospace;
}

.running-timer {
  padding: 10px;
  background-color: #f8f9fa;
  border-radius: 5px;
}
</style>