<template>
  <div class="time-reports">
    <b-card>
      <h4>Time Reports</h4>
      
      <!-- Filters -->
      <b-form @submit.prevent="fetchTimeEntries" class="mb-4">
        <b-form-row>
          <b-col md="4">
            <b-form-group label="Date Range">
              <b-input-group>
                <b-form-datepicker
                  v-model="filters.startDate"
                  placeholder="Start Date"
                  class="mr-2"
                ></b-form-datepicker>
                <b-form-datepicker
                  v-model="filters.endDate"
                  placeholder="End Date"
                ></b-form-datepicker>
              </b-input-group>
            </b-form-group>
          </b-col>
          
          <b-col md="3">
            <b-form-group label="Project">
              <b-form-select
                v-model="filters.project"
                :options="projectOptions"
              ></b-form-select>
            </b-form-group>
          </b-col>
          
          <b-col md="3">
            <b-form-group label="User">
              <b-form-select
                v-model="filters.user"
                :options="userOptions"
              ></b-form-select>
            </b-form-group>
          </b-col>
          
          <b-col md="2" class="d-flex align-items-end">
            <b-button type="submit" variant="primary" block>
              Apply Filters
            </b-button>
          </b-col>
        </b-form-row>
      </b-form>
      
      <!-- Summary -->
      <div v-if="summary" class="mb-4">
        <b-row>
          <b-col md="4">
            <b-card bg-variant="light" class="text-center mb-3">
              <h5>Total Hours</h5>
              <h2>{{ (summary.totalHours || 0).toFixed(2) }}</h2>
            </b-card>
          </b-col>
          
          <b-col md="4">
            <b-card bg-variant="light" class="text-center mb-3">
              <h5>Projects</h5>
              <h2>{{ summary.projectSummary ? summary.projectSummary.length : 0 }}</h2>
            </b-card>
          </b-col>
          
          <b-col md="4">
            <b-card bg-variant="light" class="text-center mb-3">
              <h5>Tasks</h5>
              <h2>{{ summary.cardSummary ? summary.cardSummary.length : 0 }}</h2>
            </b-card>
          </b-col>
        </b-row>
      </div>
      
      <!-- Project Breakdown -->
      <div v-if="summary && summary.projectSummary && summary.projectSummary.length > 0" class="mb-4">
        <h5>Project Breakdown</h5>
        <b-table
          :items="summary.projectSummary"
          :fields="projectFields"
          striped
          hover
          responsive
        >
          <template #cell(project)="data">
            {{ data.item.project.name }}
          </template>
          
          <template #cell(totalHours)="data">
            {{ (data.item.totalMinutes / 60).toFixed(2) }}
          </template>
          
          <template #cell(percentage)="data">
            <div class="d-flex align-items-center">
              <div style="width: 100px">
                <b-progress
                  :value="(data.item.totalMinutes / summary.totalMinutes) * 100"
                  :variant="getProgressVariant(data.index)"
                  height="1.5rem"
                ></b-progress>
              </div>
              <span class="ml-2">
                {{ ((data.item.totalMinutes / summary.totalMinutes) * 100).toFixed(1) }}%
              </span>
            </div>
          </template>
        </b-table>
      </div>
      
      <!-- Task Breakdown -->
      <div v-if="summary && summary.cardSummary && summary.cardSummary.length > 0" class="mb-4">
        <h5>Task Breakdown</h5>
        <b-table
          :items="summary.cardSummary"
          :fields="cardFields"
          striped
          hover
          responsive
        >
          <template #cell(card)="data">
            {{ data.item.card.title }}
          </template>
          
          <template #cell(project)="data">
            <span v-if="data.item.entries[0] && data.item.entries[0].project">
              {{ data.item.entries[0].project.name }}
            </span>
            <span v-else>-</span>
          </template>
          
          <template #cell(totalHours)="data">
            {{ (data.item.totalMinutes / 60).toFixed(2) }}
          </template>
          
          <template #cell(percentage)="data">
            <div class="d-flex align-items-center">
              <div style="width: 100px">
                <b-progress
                  :value="(data.item.totalMinutes / summary.totalMinutes) * 100"
                  :variant="getProgressVariant(data.index)"
                  height="1.5rem"
                ></b-progress>
              </div>
              <span class="ml-2">
                {{ ((data.item.totalMinutes / summary.totalMinutes) * 100).toFixed(1) }}%
              </span>
            </div>
          </template>
        </b-table>
      </div>
      
      <!-- Time Entries -->
      <div v-if="summary && summary.entries && summary.entries.length > 0">
        <h5>Time Entries</h5>
        <b-table
          :items="summary.entries"
          :fields="entryFields"
          striped
          hover
          responsive
        >
          <template #cell(card)="data">
            {{ data.item.card ? data.item.card.title : '-' }}
          </template>
          
          <template #cell(project)="data">
            {{ data.item.project ? data.item.project.name : '-' }}
          </template>
          
          <template #cell(start_time)="data">
            {{ formatDateTime(data.item.start_time) }}
          </template>
          
          <template #cell(end_time)="data">
            {{ data.item.end_time ? formatDateTime(data.item.end_time) : '-' }}
          </template>
          
          <template #cell(duration)="data">
            {{ formatDuration(data.item.duration) }}
          </template>
        </b-table>
      </div>
      
      <div v-if="!summary || !summary.entries || summary.entries.length === 0" class="text-center py-3">
        <p class="text-muted">No time entries found for the selected filters</p>
      </div>
    </b-card>
  </div>
</template>

<script>
export default {
  props: {
    initialProject: {
      type: String,
      default: null
    },
    initialUser: {
      type: String,
      default: null
    }
  },
  data() {
    // Get the current date
    const today = new Date()
    
    // Calculate the start of the current month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    
    return {
      filters: {
        startDate: startOfMonth.toISOString().substr(0, 10),
        endDate: today.toISOString().substr(0, 10),
        project: this.initialProject || null,
        user: this.initialUser || null
      },
      summary: null,
      projects: [],
      users: [],
      projectFields: [
        { key: 'project', label: 'Project' },
        { key: 'totalHours', label: 'Hours' },
        { key: 'percentage', label: 'Percentage' }
      ],
      cardFields: [
        { key: 'card', label: 'Task' },
        { key: 'project', label: 'Project' },
        { key: 'totalHours', label: 'Hours' },
        { key: 'percentage', label: 'Percentage' }
      ],
      entryFields: [
        { key: 'description', label: 'Description' },
        { key: 'card', label: 'Task' },
        { key: 'project', label: 'Project' },
        { key: 'start_time', label: 'Start Time' },
        { key: 'end_time', label: 'End Time' },
        { key: 'duration', label: 'Duration' }
      ]
    }
  },
  computed: {
    projectOptions() {
      const options = [{ value: null, text: 'All Projects' }]
      
      if (this.projects && this.projects.length) {
        this.projects.forEach(project => {
          options.push({
            value: project._id,
            text: project.name
          })
        })
      }
      
      return options
    },
    userOptions() {
      const options = [{ value: null, text: 'All Users' }]
      
      if (this.users && this.users.length) {
        this.users.forEach(user => {
          options.push({
            value: user._id,
            text: `${user.firstName} ${user.lastName}`
          })
        })
      }
      
      return options
    }
  },
  mounted() {
    this.fetchProjects()
    this.fetchUsers()
    this.fetchTimeEntries()
  },
  methods: {
    async fetchProjects() {
      try {
        const response = await this.$axios.$get('/api/projects')
        this.projects = response
      } catch (error) {
        console.error('Error fetching projects:', error)
        this.$toast.error('Failed to load projects')
      }
    },
    
    async fetchUsers() {
      try {
        // Assuming there's an endpoint to get users/profiles
        const response = await this.$axios.$get('/api/organizations/members')
        this.users = response
      } catch (error) {
        console.error('Error fetching users:', error)
        this.$toast.error('Failed to load users')
      }
    },
    
    async fetchTimeEntries() {
      try {
        const params = {}
        
        if (this.filters.startDate) {
          params.start_date = this.filters.startDate
        }
        
        if (this.filters.endDate) {
          params.end_date = this.filters.endDate
        }
        
        if (this.filters.project) {
          params.project = this.filters.project
        }
        
        if (this.filters.user) {
          params.user = this.filters.user
        }
        
        const response = await this.$axios.$get('/api/time-entries/summary/user', {
          params
        })
        
        this.summary = response
      } catch (error) {
        console.error('Error fetching time entries:', error)
        this.$toast.error('Failed to load time entries')
      }
    },
    
    formatDateTime(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`
    },
    
    formatDuration(minutes) {
      if (!minutes) return '0h 0m'
      
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      
      return `${hours}h ${mins}m`
    },
    
    getProgressVariant(index) {
      const variants = ['primary', 'success', 'info', 'warning', 'danger']
      return variants[index % variants.length]
    }
  }
}
</script>

<style scoped>
.time-reports {
  margin-top: 20px;
}
</style>