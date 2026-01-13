<template>
  <form class="time-entry-form" @submit.prevent="saveEntry">
    <div class="form-field">
      <label class="form-label">Descrição</label>
      <input
        v-model="form.description"
        type="text"
        class="form-input"
        placeholder="Descrição opcional"
      />
    </div>

    <div class="form-field">
      <label class="form-label">Tags</label>
      <input
        v-model="tagsInput"
        type="text"
        class="form-input"
        placeholder="Tags separadas por vírgula"
      />
    </div>

    <div class="form-field">
      <label class="form-label">Início</label>
      <input
        v-model="form.startTime"
        type="datetime-local"
        class="form-input"
        required
      />
    </div>

    <div class="form-field">
      <label class="form-label">Término</label>
      <input v-model="form.endTime" type="datetime-local" class="form-input" />
    </div>

    <div class="form-field autocomplete-field">
      <label class="form-label">Projeto</label>
      <div class="autocomplete-container">
        <input
          v-model="projectSearch"
          type="text"
          class="form-input autocomplete-input"
          placeholder="Buscar projeto..."
          @focus="showProjectDropdown = true"
          @input="showProjectDropdown = true"
          @blur="handleProjectBlur"
          @keydown.esc="showProjectDropdown = false"
          @keydown.down.prevent="navigateProjectDropdown(1)"
          @keydown.up.prevent="navigateProjectDropdown(-1)"
          @keydown.enter.prevent="selectProjectByIndex"
        />
        <div
          v-if="showProjectDropdown && filteredProjects.length"
          class="autocomplete-dropdown"
        >
          <div
            v-for="(project, index) in filteredProjects"
            :key="project._id"
            :class="[
              'dropdown-item',
              { highlighted: highlightedProjectIndex === index },
            ]"
            @mousedown.prevent="selectProject(project)"
            @mouseenter="highlightedProjectIndex = index"
          >
            <div class="item-content">
              <span class="item-title">{{ project.name }}</span>
              <span v-if="project.description" class="item-subtitle">{{
                project.description
              }}</span>
            </div>
          </div>
        </div>
        <div
          v-if="
            showProjectDropdown && !filteredProjects.length && projectSearch
          "
          class="autocomplete-dropdown"
        >
          <div class="dropdown-item no-results">
            <b-icon icon="search" class="mr-2"></b-icon>
            Nenhum projeto encontrado
          </div>
        </div>
      </div>
    </div>

    <div class="form-field autocomplete-field">
      <label class="form-label">Cartão</label>
      <div class="autocomplete-container">
        <input
          v-model="cardSearch"
          type="text"
          class="form-input autocomplete-input"
          placeholder="Buscar cartão..."
          :disabled="!form.projectId"
          @focus="showCardDropdown = true"
          @input="showCardDropdown = true"
          @blur="handleCardBlur"
          @keydown.esc="showCardDropdown = false"
          @keydown.down.prevent="navigateCardDropdown(1)"
          @keydown.up.prevent="navigateCardDropdown(-1)"
          @keydown.enter.prevent="selectCardByIndex"
        />
        <div
          v-if="showCardDropdown && filteredCards.length"
          class="autocomplete-dropdown"
        >
          <div
            v-for="(card, index) in filteredCards"
            :key="card._id"
            :class="[
              'dropdown-item',
              { highlighted: highlightedCardIndex === index },
            ]"
            @mousedown.prevent="selectCard(card)"
            @mouseenter="highlightedCardIndex = index"
          >
            <div class="item-content">
              <span class="item-title">{{ card.title }}</span>
              <span
                v-if="card.status"
                class="item-badge"
                :class="`status-${card.status}`"
              >
                {{ card.status }}
              </span>
            </div>
          </div>
        </div>
        <div
          v-if="showCardDropdown && !filteredCards.length && form.projectId"
          class="autocomplete-dropdown"
        >
          <div class="dropdown-item no-results">
            <b-icon icon="inbox" class="mr-2"></b-icon>
            {{
              cardSearch
                ? 'Nenhum cartão encontrado'
                : 'Nenhum cartão disponível'
            }}
          </div>
        </div>
        <div
          v-if="showCardDropdown && !form.projectId"
          class="autocomplete-dropdown"
        >
          <div class="dropdown-item no-results">
            <b-icon icon="arrow-up" class="mr-2"></b-icon>
            Selecione um projeto primeiro
          </div>
        </div>
      </div>
    </div>

    <button type="submit" class="submit-btn">
      <b-icon icon="check-circle" class="mr-2"></b-icon>
      Salvar
    </button>

    <button
      v-if="isEdit"
      type="button"
      class="submit-btn delete-btn"
      @click="deleteEntry"
    >
      <b-icon icon="trash-fill" class="mr-2"></b-icon>
      Deletar
    </button>
  </form>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'

export default {
  components: {},
  props: {
    entry: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      form: {
        description: '',
        startTime: '',
        endTime: '',
        tags: [],
        cardId: '',
        projectId: '',
        userId: '',
      },
      tagsInput: '',
      cardSearch: '',
      projectSearch: '',
      showCardDropdown: false,
      showProjectDropdown: false,
      highlightedProjectIndex: -1,
      highlightedCardIndex: -1,
    }
  },
  watch: {
    entry: {
      immediate: true,
      handler(newVal) {
        if (newVal) {
          Object.assign(this.form, {
            description: newVal.description || '',
            startTime: newVal.startTime
              ? this.toLocalDateTimeString(new Date(newVal.startTime))
              : '',
            endTime: newVal.endTime
              ? this.toLocalDateTimeString(new Date(newVal.endTime))
              : '',
            tags: newVal.tags || [],
            _id: newVal._id,
            cardId: newVal.cardId?._id || newVal.cardId || '',
            projectId: newVal.projectId?._id || newVal.projectId || '',
            userId: newVal.userId?._id || newVal.userId || '',
          })
          this.tagsInput = (newVal.tags || []).join(', ')
          // populate search fields for editing
          const projId = newVal.projectId?._id || newVal.projectId
          const proj = this.projectsList.find((p) => p._id === projId)
          if (proj) this.projectSearch = proj.name
          const cardId = newVal.cardId?._id || newVal.cardId
          const card = this.cardsList.find((c) => c._id === cardId)
          if (card) this.cardSearch = card.title
        }
      },
    },
    projectSearch() {
      this.highlightedProjectIndex = -1
    },
    cardSearch() {
      this.highlightedCardIndex = -1
    },
  },
  computed: {
    isEdit() {
      return !!this.entry
    },
    ...mapGetters(['cardsByProject']),
    projectsList() {
      return this.$store.state.projects
    },
    cardsList() {
      if (!this.form.projectId) return []
      return this.cardsByProject(this.form.projectId)
    },
    filteredCards() {
      return this.cardsList.filter((c) =>
        c.title.toLowerCase().includes(this.cardSearch.toLowerCase())
      )
    },
    filteredProjects() {
      return this.projectsList.filter((p) =>
        p.name.toLowerCase().includes(this.projectSearch.toLowerCase())
      )
    },
  },
  methods: {
    ...mapActions('time', {
      createTimeEntry: 'createEntry',
      updateTimeEntry: 'updateEntry',
    }),
    ...mapActions(['loadCards']),
    ...mapActions('time', {
      deleteTimeEntry: 'deleteEntry',
    }),

    selectCard(card) {
      this.form.cardId = card._id
      this.cardSearch = card.title
      this.showCardDropdown = false
      this.highlightedCardIndex = -1
    },

    async selectProject(project) {
      this.form.projectId = project._id
      this.projectSearch = project.name
      this.showProjectDropdown = false
      this.highlightedProjectIndex = -1
      // Clear card selection when project changes
      this.form.cardId = ''
      this.cardSearch = ''
      // Fetch cards for the selected project
      await this.loadCards({ projectId: project._id })
    },

    handleProjectBlur() {
      setTimeout(() => {
        this.showProjectDropdown = false
        this.highlightedProjectIndex = -1
      }, 150)
    },

    handleCardBlur() {
      setTimeout(() => {
        this.showCardDropdown = false
        this.highlightedCardIndex = -1
      }, 150)
    },

    navigateProjectDropdown(direction) {
      const maxIndex = this.filteredProjects.length - 1
      if (direction === 1) {
        this.highlightedProjectIndex =
          this.highlightedProjectIndex < maxIndex
            ? this.highlightedProjectIndex + 1
            : 0
      } else {
        this.highlightedProjectIndex =
          this.highlightedProjectIndex > 0
            ? this.highlightedProjectIndex - 1
            : maxIndex
      }
    },

    navigateCardDropdown(direction) {
      const maxIndex = this.filteredCards.length - 1
      if (direction === 1) {
        this.highlightedCardIndex =
          this.highlightedCardIndex < maxIndex
            ? this.highlightedCardIndex + 1
            : 0
      } else {
        this.highlightedCardIndex =
          this.highlightedCardIndex > 0
            ? this.highlightedCardIndex - 1
            : maxIndex
      }
    },

    selectProjectByIndex() {
      if (
        this.highlightedProjectIndex >= 0 &&
        this.filteredProjects[this.highlightedProjectIndex]
      ) {
        this.selectProject(this.filteredProjects[this.highlightedProjectIndex])
      }
    },

    selectCardByIndex() {
      if (
        this.highlightedCardIndex >= 0 &&
        this.filteredCards[this.highlightedCardIndex]
      ) {
        this.selectCard(this.filteredCards[this.highlightedCardIndex])
      }
    },

    toLocalDateTimeString(date) {
      const pad = (n) => (n < 10 ? '0' + n : n)
      return (
        date.getFullYear() +
        '-' +
        pad(date.getMonth() + 1) +
        '-' +
        pad(date.getDate()) +
        'T' +
        pad(date.getHours()) +
        ':' +
        pad(date.getMinutes())
      )
    },

    toISOStringFromLocal(value) {
      const date = new Date(value)
      return date.toISOString()
    },

    async deleteEntry() {
      if (!(this.form._id || this.form.id)) return
      const id = this.form._id || this.form.id
      await this.deleteTimeEntry(id)
      await this.$store.dispatch('time/fetchEntries')
      this.$emit('close')

      this.form = {
        description: '',
        startTime: '',
        endTime: '',
        tags: [],
        cardId: '',
        projectId: '',
        userId: '',
      }
      this.tagsInput = ''
    },

    async saveEntry() {
      this.form.tags = this.tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

      // TODO: cleanup-ia
      // Ensure we have up-to-date cards/projects loaded
      if (!this.cardsList.length && this.$store.dispatch) {
        try {
          await this.$store.dispatch('time/fetchCards')
        } catch (e) {
          // ignore if cards module not available
        }
      }
      if (!this.projectsList.length && this.$store.dispatch) {
        try {
          await this.$store.dispatch('time/fetchProjects')
        } catch (e) {
          // ignore if projects load fails
        }
      }

      const payload = {
        ...this.form,
        cardId: this.form.cardId || null,
        projectId: this.form.projectId || null,
        userId: this.form.userId || this.$store.state.auth?.user?._id || null,
        startTime: this.form.startTime
          ? this.toISOStringFromLocal(this.form.startTime)
          : null,
        endTime: this.form.endTime
          ? this.toISOStringFromLocal(this.form.endTime)
          : null,
      }

      if (this.form._id || this.form.id) {
        await this.updateTimeEntry(payload)
      } else {
        await this.createTimeEntry(payload)
      }

      // refresh entries after save
      await this.$store.dispatch('time/fetchEntries')

      this.$emit('saved')
      this.form = {
        description: '',
        startTime: '',
        endTime: '',
        tags: [],
        cardId: '',
        projectId: '',
        userId: '',
      }
      this.tagsInput = ''
    },
  },
  async mounted() {
    // Load projects and cards
    await this.$store.dispatch('loadProjects')
    await this.loadCards()
  },
}
</script>

<style scoped>
.time-entry-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #161b22 0%, #21262d 100%);
  border-radius: 0.75rem;
  border: 1px solid #30363d;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  max-width: 500px;
  margin: 0 auto;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #c9d1d9;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0;
}

.form-input {
  background: rgba(13, 17, 23, 0.8);
  border: 1px solid #30363d;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  color: #c9d1d9;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  outline: none;
}

.form-input:focus {
  border-color: #02d35f;
  box-shadow: 0 0 0 2px rgba(2, 211, 95, 0.1);
  background: rgba(13, 17, 23, 0.95);
}

.form-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: rgba(13, 17, 23, 0.4);
}

.form-input::placeholder {
  color: #8b949e;
  font-style: italic;
}

/* Autocomplete specific styles */
.autocomplete-field {
  position: relative;
}

.autocomplete-container {
  position: relative;
}

.autocomplete-input {
  position: relative;
  z-index: 1;
}

.autocomplete-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 0.5rem;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.6);
  z-index: 1000;
  max-height: 240px;
  overflow-y: auto;
  margin-top: 4px;
}

.dropdown-item {
  padding: 1rem 1.25rem;
  cursor: pointer;
  border-bottom: 1px solid #30363d;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  font-size: 0.95rem;
  line-height: 1.4;
}

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown-item:hover,
.dropdown-item.highlighted {
  background: rgba(2, 211, 95, 0.15);
  color: #02d35f;
  border-left: 3px solid #02d35f;
  padding-left: calc(1.25rem - 3px);
}

.dropdown-item.no-results {
  color: #c9d1d9;
  cursor: default;
  font-style: italic;
  opacity: 0.7;
}

.dropdown-item.no-results:hover {
  background: transparent;
  color: #c9d1d9;
  border-left: none;
  padding-left: 1.25rem;
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.item-title {
  font-weight: 500;
  color: #f0f6fc;
  font-size: 0.95rem;
}

.item-subtitle {
  font-size: 0.85rem;
  color: #c9d1d9;
  opacity: 0.75;
  margin-top: 0.125rem;
}

.item-badge {
  padding: 0.375rem 0.625rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-left: auto;
  white-space: nowrap;
}

.status-developing {
  background: rgba(255, 193, 7, 0.2);
  color: #ffc107;
  border: 1px solid rgba(255, 193, 7, 0.3);
}

.status-testing {
  background: rgba(13, 202, 240, 0.2);
  color: #0dcaf0;
  border: 1px solid rgba(13, 202, 240, 0.3);
}

.status-done {
  background: rgba(25, 135, 84, 0.2);
  color: #198754;
  border: 1px solid rgba(25, 135, 84, 0.3);
}

.status-todo {
  background: rgba(108, 117, 125, 0.2);
  color: #6c757d;
  border: 1px solid rgba(108, 117, 125, 0.3);
}

.submit-btn {
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, #02d35f 0%, #01b84f 100%);
  color: #0d2c40;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 0.5rem;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(2, 211, 95, 0.3);
  background: linear-gradient(135deg, #01b84f 0%, #019a42 100%);
}

.submit-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(2, 211, 95, 0.2);
}

.delete-btn {
  background: linear-gradient(135deg, #dc3545 0%, #b02a37 100%);
  color: #fff;
  margin-top: 0.5rem;
}

.delete-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(220, 53, 69, 0.3);
  background: linear-gradient(135deg, #b02a37 0%, #922026 100%);
}

.delete-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.2);
}

/* Custom scrollbar for dropdown */
.autocomplete-dropdown::-webkit-scrollbar {
  width: 6px;
}

.autocomplete-dropdown::-webkit-scrollbar-track {
  background: #21262d;
  border-radius: 3px;
}

.autocomplete-dropdown::-webkit-scrollbar-thumb {
  background: #30363d;
  border-radius: 3px;
}

.autocomplete-dropdown::-webkit-scrollbar-thumb:hover {
  background: #8b949e;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .time-entry-form {
    padding: 1rem;
    gap: 0.75rem;
    max-width: 100%;
    margin: 0;
    border-radius: 0.5rem;
  }

  .form-input {
    padding: 0.625rem 0.75rem;
    font-size: 0.875rem;
  }

  .dropdown-item {
    padding: 0.875rem 1rem;
    font-size: 0.9rem;
  }

  .dropdown-item:hover,
  .dropdown-item.highlighted {
    padding-left: calc(1rem - 3px);
  }

  .dropdown-item.no-results:hover {
    padding-left: 1rem;
  }

  .autocomplete-dropdown {
    max-height: 180px;
  }

  .item-title {
    font-size: 0.9rem;
  }

  .item-subtitle {
    font-size: 0.8rem;
  }
}
</style>
