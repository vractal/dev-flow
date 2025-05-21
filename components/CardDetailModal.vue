<template>
  <b-modal
    v-model="showModal"
    size="xl"
    hide-footer
    :title="card ? card.title : 'Card Details'"
    @hidden="onHidden"
  >
    <div v-if="card">
      <b-tabs content-class="mt-3">
        <b-tab title="Details" active>
          <div class="card-details">
            <div v-if="card.note" class="mb-4">
              <h5>Description</h5>
              <div v-html="card.note"></div>
            </div>
            
            <div v-if="card.test_instructions" class="mb-4">
              <h5>Test Instructions</h5>
              <div v-html="card.test_instructions"></div>
            </div>
            
            <div class="mb-4">
              <h5>Status</h5>
              <b-badge :variant="getStatusVariant(card.status)">{{ getStatusName(card.status) }}</b-badge>
            </div>
            
            <div class="mb-4">
              <h5>Dates</h5>
              <div class="row">
                <div class="col-md-4">
                  <strong>Due Date:</strong> {{ formatDate(card.due_date) }}
                </div>
                <div class="col-md-4">
                  <strong>Start Date:</strong> {{ formatDate(card.start_date) }}
                </div>
                <div class="col-md-4">
                  <strong>End Date:</strong> {{ formatDate(card.end_date) }}
                </div>
              </div>
            </div>
            
            <div class="mb-4">
              <h5>Time</h5>
              <div class="row">
                <div class="col-md-6">
                  <strong>Estimated:</strong> {{ card.time_estimate ? `${card.time_estimate} hours` : 'Not set' }}
                </div>
                <div class="col-md-6">
                  <strong>Spent:</strong> {{ card.time_spent ? `${card.time_spent} hours` : 'Not tracked' }}
                </div>
              </div>
            </div>
            
            <div v-if="card.tags && card.tags.length > 0" class="mb-4">
              <h5>Tags</h5>
              <div>
                <b-badge
                  v-for="(tag, index) in card.tags"
                  :key="index"
                  variant="success"
                  class="mr-2"
                >
                  {{ tag }}
                </b-badge>
              </div>
            </div>
            
            <div class="mb-4">
              <h5>Members</h5>
              <div v-if="card.members && card.members.length > 0">
                <b-avatar
                  v-for="member in getMembers(card.members)"
                  :key="member._id"
                  :src="member.avatarUrl"
                  class="mr-2"
                  size="2rem"
                  :alt="member.name"
                ></b-avatar>
              </div>
              <div v-else>No members assigned</div>
            </div>
            
            <div class="text-right mt-4">
              <b-button variant="primary" @click="editCard">
                <b-icon-pencil /> Edit Card
              </b-button>
            </div>
          </div>
        </b-tab>
        
        <b-tab title="Time Tracking">
          <time-tracker :card="card" />
        </b-tab>
        
        <b-tab title="Comments">
          <div class="comments-section">
            <h5>Comments</h5>
            <!-- Comments implementation would go here -->
            <p class="text-muted">Comments feature coming soon</p>
          </div>
        </b-tab>
      </b-tabs>
    </div>
    <div v-else class="text-center py-5">
      <b-spinner variant="primary"></b-spinner>
      <p class="mt-3">Loading card details...</p>
    </div>
  </b-modal>
</template>

<script>
import TimeTracker from '@/components/timetracking/TimeTracker.vue'
import columns from '@/content/columns.json'

export default {
  components: {
    TimeTracker
  },
  props: {
    cardId: {
      type: String,
      default: null
    },
    show: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      card: null,
      showModal: false
    }
  },
  watch: {
    show(newVal) {
      this.showModal = newVal
      if (newVal && this.cardId) {
        this.fetchCardDetails()
      }
    },
    cardId(newVal) {
      if (newVal && this.showModal) {
        this.fetchCardDetails()
      }
    }
  },
  mounted() {
    this.showModal = this.show
    if (this.show && this.cardId) {
      this.fetchCardDetails()
    }
  },
  methods: {
    async fetchCardDetails() {
      try {
        this.card = await this.$axios.$get(`/api/cards/${this.cardId}`)
      } catch (error) {
        console.error('Error fetching card details:', error)
        this.$toast.error('Failed to load card details')
      }
    },
    onHidden() {
      this.$emit('hidden')
    },
    editCard() {
      this.$emit('edit', this.card)
    },
    formatDate(dateString) {
      if (!dateString) return 'Not set'
      const date = new Date(dateString)
      return date.toLocaleDateString()
    },
    getStatusName(statusId) {
      for (const columnId in columns) {
        const statusList = columns[columnId].status
        const status = statusList.find(s => s.id === statusId)
        if (status) {
          return status.name
        }
      }
      return statusId
    },
    getStatusVariant(statusId) {
      const statusMap = {
        'backlog': 'secondary',
        'ready_to_develop': 'info',
        'developing': 'primary',
        'ready_to_test': 'warning',
        'testing': 'warning',
        'ready_to_publish': 'success',
        'published': 'success'
      }
      
      return statusMap[statusId] || 'secondary'
    },
    getMembers(memberIds) {
      if (!memberIds || !this.$store.state.organization) return []
      
      return this.$store.state.organization.members.filter(member => 
        memberIds.includes(member._id.toString())
      )
    }
  }
}
</script>

<style scoped>
.card-details {
  padding: 0 1rem;
}
</style>