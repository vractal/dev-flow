<template>
  <div class="compact-timer-card">
    <!-- Mode tabs -->
    <div class="mode-tabs">
      <button
        :class="['mode-tab', { active: mode === 'timer' }]"
        @click="mode = 'timer'"
      >
        <b-icon icon="clock"></b-icon>
        <span>Timer</span>
      </button>
      <button
        :class="['mode-tab', { active: mode === 'manual' }]"
        @click="mode = 'manual'"
      >
        <b-icon icon="pencil-square"></b-icon>
        <span>Manual</span>
      </button>
      <button
        :class="['mode-tab', { active: mode === 'calendar' }]"
        @click="mode = 'calendar'"
      >
        <b-icon icon="calendar3"></b-icon>
      </button>
    </div>

    <!-- Calendar mode -->
    <div v-if="mode === 'calendar'" class="calendar-view">
      <TimelineView />
    </div>

    <!-- Timer/Manual mode -->
    <div v-else class="timer-content">
      <!-- Main input row -->
      <div class="input-row">
        <!-- Input field -->
        <div class="input-container">
          <input
            ref="inputRef"
            v-model="inputValue"
            type="text"
            class="main-input"
            :placeholder="
              mode === 'timer'
                ? 'No que você está trabalhando? Use @projeto !card #tag'
                : 'Descreva a atividade... Use @projeto !card #tag'
            "
            @input="handleInput"
            @keydown="handleKeydown"
            @click="handleClick"
            @blur="handleBlur"
            @focus="checkForSuggestions"
          />

          <!-- Suggestions dropdown -->
          <div
            v-if="
              showSuggestions &&
              (filteredSuggestions.length > 0 || canCreateNew)
            "
            class="suggestions-dropdown"
          >
            <button
              v-for="(item, index) in filteredSuggestions"
              :key="item.id || item._id"
              :class="[
                'suggestion-item',
                { highlighted: highlightedIndex === index },
              ]"
              @mousedown.prevent="selectSuggestion(item)"
              @mouseenter="highlightedIndex = index"
            >
              <span
                v-if="suggestionType === 'project'"
                class="project-dot"
                :style="{ backgroundColor: item.color || '#02d35f' }"
              ></span>
              <span v-else-if="suggestionType === 'card'" class="card-icon"
                >!</span
              >
              <span v-else class="tag-icon">#</span>
              <span>{{ item.name }}</span>
              <span v-if="item.projectName" class="suggestion-project-name"
                >({{ item.projectName }})</span
              >
            </button>

            <!-- Create new tag -->
            <button
              v-if="canCreateNew && suggestionType === 'tag'"
              :class="[
                'suggestion-item create-new',
                {
                  highlighted: highlightedIndex === filteredSuggestions.length,
                },
              ]"
              @mousedown.prevent="createNewTag"
            >
              <span class="create-icon">+</span>
              <span>Criar "{{ suggestionQuery }}"</span>
            </button>
          </div>
        </div>

        <!-- Timer display and controls (Timer mode) -->
        <template v-if="mode === 'timer'">
          <div class="timer-display">{{ formattedTime }}</div>
          <div class="timer-actions">
            <button
              v-if="!isTracking"
              class="btn-start"
              :disabled="!canStart"
              @click="startTimer"
            >
              <b-icon icon="play-fill"></b-icon>
            </button>
            <button v-else class="btn-stop" @click="stopTimer">
              <b-icon icon="stop-fill"></b-icon>
            </button>
          </div>
        </template>

        <!-- Editable duration display (Manual mode) -->
        <template v-else>
          <div class="timer-display editable">
            <input
              ref="hoursInput"
              v-model="hoursDisplay"
              type="text"
              maxlength="2"
              class="duration-digit"
              @focus="$event.target.select()"
              @keydown="onDurationKeydown($event, 'hours')"
            /><span class="duration-separator">:</span
            ><input
              ref="minutesInput"
              v-model="minutesDisplay"
              type="text"
              maxlength="2"
              class="duration-digit"
              @focus="$event.target.select()"
              @keydown="onDurationKeydown($event, 'minutes')"
            /><span class="duration-separator">:</span
            ><input
              ref="secondsInput"
              v-model="secondsDisplay"
              type="text"
              maxlength="2"
              class="duration-digit"
              @focus="$event.target.select()"
              @keydown="onDurationKeydown($event, 'seconds')"
            />
          </div>
          <button
            class="btn-add"
            :disabled="!isManualValid || saving"
            @click="saveManualEntry"
          >
            {{ saving ? 'Salvando...' : 'Adicionar' }}
          </button>
        </template>
      </div>

      <!-- Manual mode: Date/Time controls -->
      <div v-if="mode === 'manual'" class="manual-controls">
        <div class="control-group">
          <input v-model="manualDate" type="date" class="control-input" />
        </div>
        <div class="control-group">
          <input
            v-model="manualStartTime"
            type="time"
            class="control-input time-input"
          />
          <span class="separator">-</span>
          <input
            v-model="manualEndTime"
            type="time"
            class="control-input time-input"
          />
        </div>
      </div>

      <!-- Project, Card, Tags row -->
      <div class="metadata-row">
        <!-- Project input with autocomplete -->
        <div class="autocomplete-field">
          <label class="field-label">
            <span class="label-icon">@</span>
            <span>Projeto</span>
          </label>
          <div class="autocomplete-container">
            <div class="input-with-clear">
              <input
                v-model="projectSearchQuery"
                type="text"
                class="metadata-input"
                placeholder="Selecionar projeto..."
                @focus="showProjectDropdown = true"
                @input="handleProjectInput"
                @blur="handleProjectBlur"
              />
              <button
                v-if="selectedProjectId"
                class="clear-btn"
                type="button"
                @mousedown.prevent="clearProject"
              >
                ×
              </button>
            </div>
            <div
              v-if="showProjectDropdown && filteredProjectsForDropdown.length"
              class="autocomplete-dropdown"
            >
              <div
                v-for="project in filteredProjectsForDropdown"
                :key="project._id"
                class="autocomplete-item"
                @mousedown.prevent="selectProject(project)"
              >
                <span
                  class="project-dot"
                  :style="{ backgroundColor: project.color || '#02d35f' }"
                ></span>
                {{ project.name }}
              </div>
            </div>
          </div>
        </div>

        <!-- Card input with autocomplete -->
        <div class="autocomplete-field">
          <label class="field-label">
            <span class="label-icon card">!</span>
            <span>Card</span>
          </label>
          <div class="autocomplete-container">
            <div class="input-with-clear">
              <input
                v-model="cardSearchQuery"
                type="text"
                class="metadata-input"
                placeholder="Vincular card..."
                @focus="showCardDropdown = true"
                @input="handleCardInput"
                @blur="handleCardBlur"
              />
              <button
                v-if="selectedCardId"
                class="clear-btn"
                type="button"
                @mousedown.prevent="clearCard"
              >
                ×
              </button>
            </div>
            <div
              v-if="showCardDropdown && filteredCardsForDropdown.length"
              class="autocomplete-dropdown"
            >
              <div
                v-for="card in filteredCardsForDropdown"
                :key="card._id"
                class="autocomplete-item"
                @mousedown.prevent="selectCard(card)"
              >
                {{ card.title }}
              </div>
            </div>
          </div>
        </div>

        <!-- Tags input -->
        <div class="autocomplete-field tags-field">
          <label class="field-label">
            <span class="label-icon tag">#</span>
            <span>Tags</span>
          </label>
          <div class="autocomplete-container">
            <div class="tags-input-container">
              <span
                v-for="(tag, index) in tagsArray"
                :key="index"
                class="tag-chip"
              >
                {{ tag }}
                <button class="tag-remove" @click="removeTagByIndex(index)">
                  ×
                </button>
              </span>
              <input
                v-model="currentTagInput"
                type="text"
                class="tags-input"
                placeholder="Adicionar..."
                @focus="showTagDropdown = true"
                @blur="handleTagBlur"
                @keydown.enter.prevent="addCurrentTag"
                @keydown.tab.prevent="addCurrentTag"
                @keydown.backspace="handleTagBackspace"
              />
            </div>
            <div
              v-if="showTagDropdown && filteredTagSuggestions.length"
              class="autocomplete-dropdown"
            >
              <div
                v-for="tag in filteredTagSuggestions"
                :key="tag"
                class="autocomplete-item"
                @mousedown.prevent="selectTagSuggestion(tag)"
              >
                #{{ tag }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import TimelineView from './TimelineView.vue'

export default {
  name: 'CompactTimerInput',
  components: {
    TimelineView,
  },
  data() {
    return {
      mode: 'timer', // 'timer', 'manual', 'calendar'
      inputValue: '',
      inputRef: null,
      showSuggestions: false,
      suggestionType: null, // 'project' or 'tag'
      suggestionQuery: '',
      highlightedIndex: -1,
      cursorPosition: 0,
      showProjectDropdown: false,
      showCardDropdown: false,
      showTagDropdown: false,
      projectSearchQuery: '',
      tagSearchQuery: '',
      cardSearchQuery: '',
      selectedProjectId: null,
      selectedCardId: null,
      tagsArray: [],
      currentTagInput: '',
      // Timer
      now: Date.now(),
      timerInterval: null,
      // Manual mode
      manualDate: new Date().toISOString().split('T')[0],
      manualStartTime: new Date().toTimeString().slice(0, 5),
      manualEndTime: '',
      manualDurationHours: 0,
      manualDurationMinutes: 0,
      manualDurationSeconds: 0,
      hoursDisplay: '00',
      minutesDisplay: '00',
      secondsDisplay: '00',
      saving: false,
    }
  },
  computed: {
    ...mapGetters(['cardsByProject']),
    allProjects() {
      return this.$store.state.projects || []
    },
    cardsForSelectedProject() {
      if (!this.selectedProjectId) return []
      // Filter cards locally instead of using Vuex getter
      return this.allCards.filter((c) => {
        const cardProjectId =
          c.project && c.project._id ? c.project._id : c.project
        return cardProjectId === this.selectedProjectId
      })
    },
    filteredProjectsForDropdown() {
      const query = this.projectSearchQuery.toLowerCase().trim()
      if (!this.allProjects || !this.allProjects.length) return []
      return this.allProjects
        .filter((p) => !query || p.name.toLowerCase().includes(query))
        .slice(0, 10)
    },
    filteredCardsForDropdown() {
      const query = this.cardSearchQuery.toLowerCase().trim()
      // Use project-filtered cards if project selected, otherwise all cards
      const cards = this.selectedProjectId
        ? this.cardsForSelectedProject
        : this.allCards
      if (!cards || !cards.length) return []
      return cards
        .filter((c) => !query || c.title.toLowerCase().includes(query))
        .slice(0, 8)
    },
    filteredTagSuggestions() {
      const query = this.currentTagInput.toLowerCase().trim()
      if (!query) return this.existingTags.slice(0, 6)
      return this.existingTags
        .filter(
          (t) => t.toLowerCase().includes(query) && !this.tagsArray.includes(t)
        )
        .slice(0, 6)
    },
    selectedCard() {
      if (!this.selectedCardId) return null
      return this.cardsForSelectedProject.find(
        (c) => c._id === this.selectedCardId
      )
    },
    // Tags are stored as string arrays on time entries, gather existing ones
    existingTags() {
      const entries = this.$store.state.time?.entries || []
      const tagSet = new Set()
      entries.forEach((e) => {
        if (e.tags && Array.isArray(e.tags)) {
          e.tags.forEach((t) => tagSet.add(t))
        }
      })
      return Array.from(tagSet)
    },
    filteredExistingTags() {
      const query = this.tagSearchQuery.toLowerCase().trim()
      return this.existingTags
        .filter((t) => !query || t.toLowerCase().includes(query))
        .slice(0, 8)
    },
    canCreateTagFromDropdown() {
      const query = this.tagSearchQuery.trim()
      if (!query) return false
      return !this.existingTags.some(
        (t) => t.toLowerCase() === query.toLowerCase()
      )
    },
    allTags() {
      // Compatibility - not used anymore but kept for reference
      return []
    },
    isTracking() {
      return this.$store.state.time?.activeEntry !== null
    },
    elapsedSeconds() {
      // Use getter which calculates from activeEntry, trigger reactivity with now
      // eslint-disable-next-line no-unused-expressions
      this.now
      return this.$store.getters['time/elapsedTime'] || 0
    },
    formattedTime() {
      const hours = Math.floor(this.elapsedSeconds / 3600)
      const minutes = Math.floor((this.elapsedSeconds % 3600) / 60)
      const seconds = this.elapsedSeconds % 60
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
        2,
        '0'
      )}:${String(seconds).padStart(2, '0')}`
    },
    // Parse input for @project and #tag tokens
    parsedInput() {
      const text = this.inputValue
      const tokens = []
      let i = 0
      let currentText = ''
      let currentTextStart = 0

      while (i < text.length) {
        const char = text[i]

        if (char === '#' || char === '@') {
          if (currentText) {
            tokens.push({
              type: 'text',
              value: currentText,
              start: currentTextStart,
              end: i,
            })
            currentText = ''
          }

          const tokenStart = i
          const tokenType = char === '#' ? 'tag' : 'project'
          i++
          let tokenValue = ''

          while (
            i < text.length &&
            text[i] !== ' ' &&
            text[i] !== '#' &&
            text[i] !== '@'
          ) {
            tokenValue += text[i]
            i++
          }

          if (tokenValue) {
            const isValid =
              tokenType === 'tag'
                ? this.allTags.some(
                    (t) => t.name.toLowerCase() === tokenValue.toLowerCase()
                  )
                : this.allProjects.some(
                    (p) => p.name.toLowerCase() === tokenValue.toLowerCase()
                  )

            tokens.push({
              type: isValid ? tokenType : `${tokenType}-pending`,
              value: tokenValue,
              start: tokenStart,
              end: i,
            })
          } else {
            tokens.push({
              type: `${tokenType}-pending`,
              value: '',
              start: tokenStart,
              end: i,
            })
          }

          currentTextStart = i
        } else {
          if (!currentText) currentTextStart = i
          currentText += char
          i++
        }
      }

      if (currentText) {
        tokens.push({
          type: 'text',
          value: currentText,
          start: currentTextStart,
          end: i,
        })
      }

      return tokens
    },
    description() {
      return this.parsedInput
        .filter((t) => t.type === 'text')
        .map((t) => t.value)
        .join('')
        .trim()
    },
    selectedProject() {
      if (!this.selectedProjectId) return null
      return this.allProjects.find((p) => p._id === this.selectedProjectId)
    },
    selectedTags() {
      return this.selectedTagNames.map((name) => ({ name, _id: name }))
    },
    allCards() {
      return this.$store.state.cards || []
    },
    cardsForSuggestions() {
      // If a project is selected, filter cards by that project
      if (this.selectedProjectId) {
        return this.allCards.filter((c) => {
          const cardProjectId =
            c.project && c.project._id ? c.project._id : c.project
          return cardProjectId === this.selectedProjectId
        })
      }
      // Otherwise, show all cards
      return this.allCards
    },
    filteredSuggestions() {
      if (this.suggestionType === 'project') {
        const query = this.suggestionQuery.toLowerCase()
        return this.allProjects
          .filter((p) => !query || p.name.toLowerCase().includes(query))
          .slice(0, 6)
      } else if (this.suggestionType === 'card') {
        const query = this.suggestionQuery.toLowerCase()
        return this.cardsForSuggestions
          .filter((c) => !query || c.title.toLowerCase().includes(query))
          .map((c) => {
            // Get project name for display when no project is selected
            let projectName = null
            if (!this.selectedProjectId && c.project) {
              const projectId = c.project._id || c.project
              const project = this.allProjects.find((p) => p._id === projectId)
              projectName = project ? project.name : null
            }
            return { ...c, name: c.title, projectName }
          })
          .slice(0, 6)
      } else if (this.suggestionType === 'tag') {
        const query = this.suggestionQuery.toLowerCase()
        return this.existingTags
          .filter((t) => !query || t.toLowerCase().includes(query))
          .map((t) => ({ name: t, _id: t }))
          .slice(0, 6)
      }
      return []
    },
    canCreateNew() {
      if (this.suggestionType !== 'tag') return false
      const query = this.suggestionQuery.trim().toLowerCase()
      if (!query) return false
      return !this.existingTags.some((t) => t.toLowerCase() === query)
    },
    canStart() {
      return this.description.length > 0
    },
    isManualValid() {
      return (
        this.description.trim().length > 0 &&
        this.manualDate &&
        this.manualStartTime &&
        this.manualEndTime
      )
    },
    formattedHours() {
      return String(this.manualDurationHours || 0).padStart(2, '0')
    },
    formattedMinutes() {
      return String(this.manualDurationMinutes || 0).padStart(2, '0')
    },
    formattedSeconds() {
      return String(this.manualDurationSeconds || 0).padStart(2, '0')
    },
  },
  watch: {
    manualStartTime() {
      this.updateDurationFromTimes()
    },
    manualEndTime() {
      this.updateDurationFromTimes()
    },
    manualDurationHours(val) {
      this.hoursDisplay = String(val || 0).padStart(2, '0')
    },
    manualDurationMinutes(val) {
      this.minutesDisplay = String(val || 0).padStart(2, '0')
    },
    manualDurationSeconds(val) {
      this.secondsDisplay = String(val || 0).padStart(2, '0')
    },
    hoursDisplay(val) {
      const num = parseInt(val.replace(/\D/g, ''), 10) || 0
      if (this.manualDurationHours !== num) {
        this.manualDurationHours = num
        this.updateEndTimeFromDuration()
      }
      // Auto-advance after typing 2 digits
      if (val.replace(/\D/g, '').length >= 2) {
        this.$nextTick(() => {
          if (this.$refs.minutesInput) {
            this.$refs.minutesInput.focus()
            this.$refs.minutesInput.select()
          }
        })
      }
    },
    minutesDisplay(val) {
      let num = parseInt(val.replace(/\D/g, ''), 10) || 0
      if (num > 59) num = 59
      if (this.manualDurationMinutes !== num) {
        this.manualDurationMinutes = num
        this.updateEndTimeFromDuration()
      }
      // Auto-advance after typing 2 digits or if first digit > 5
      const digits = val.replace(/\D/g, '')
      if (
        digits.length >= 2 ||
        (digits.length === 1 && parseInt(digits, 10) > 5)
      ) {
        this.$nextTick(() => {
          if (this.$refs.secondsInput) {
            this.$refs.secondsInput.focus()
            this.$refs.secondsInput.select()
          }
        })
      }
    },
    secondsDisplay(val) {
      let num = parseInt(val.replace(/\D/g, ''), 10) || 0
      if (num > 59) num = 59
      if (this.manualDurationSeconds !== num) {
        this.manualDurationSeconds = num
        this.updateEndTimeFromDuration()
      }
    },
  },
  async mounted() {
    // Ensure organization is set first
    if (!this.$store.state.organization) {
      await this.$store.dispatch('activateDefaultOrganization')
    }
    // Load projects and cards
    try {
      await this.$store.dispatch('loadProjects')
      await this.$store.dispatch('loadCards')
      await this.$store.dispatch('time/fetchEntries')
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Error loading data:', e)
    }

    // Close dropdowns when clicking outside
    document.addEventListener('click', this.handleDocumentClick)

    // Start timer for elapsed time display
    this.timerInterval = setInterval(() => {
      this.now = Date.now()
    }, 1000)
  },
  beforeDestroy() {
    document.removeEventListener('click', this.handleDocumentClick)
    if (this.timerInterval) {
      clearInterval(this.timerInterval)
    }
  },
  methods: {
    ...mapActions(['loadCards']),
    handleDocumentClick(e) {
      // Close dropdowns when clicking outside
      const target = e.target
      if (!this.$el.contains(target)) {
        this.showProjectDropdown = false
        this.showCardDropdown = false
        this.showTagDropdown = false
      }
    },
    handleProjectBlur() {
      setTimeout(() => {
        this.showProjectDropdown = false
      }, 150)
    },
    handleCardBlur() {
      setTimeout(() => {
        this.showCardDropdown = false
      }, 150)
    },
    handleProjectInput() {
      this.showProjectDropdown = true
      // If user clears the input manually, clear the selection
      if (!this.projectSearchQuery.trim()) {
        this.selectedProjectId = null
        this.selectedCardId = null
        this.cardSearchQuery = ''
      }
    },
    handleCardInput() {
      this.showCardDropdown = true
      // If user clears the input manually, clear the selection
      if (!this.cardSearchQuery.trim()) {
        this.selectedCardId = null
      }
    },
    clearProject() {
      this.selectedProjectId = null
      this.projectSearchQuery = ''
      this.selectedCardId = null
      this.cardSearchQuery = ''
    },
    clearCard() {
      this.selectedCardId = null
      this.cardSearchQuery = ''
    },
    selectProject(project) {
      this.selectedProjectId = project._id
      this.projectSearchQuery = project.name
      this.showProjectDropdown = false
      // Clear card when project changes
      this.selectedCardId = null
      this.cardSearchQuery = ''
      // Cards are filtered locally via computed properties, no need to reload
    },
    selectCard(card) {
      this.selectedCardId = card._id
      this.cardSearchQuery = card.title
      this.showCardDropdown = false
      // Auto-select the card's project if not already selected
      const cardProjectId =
        card.project && card.project._id ? card.project._id : card.project
      if (cardProjectId && !this.selectedProjectId) {
        this.selectedProjectId = cardProjectId
        // Find and set project name
        const project = this.allProjects.find((p) => p._id === cardProjectId)
        if (project) {
          this.projectSearchQuery = project.name
        }
      }
    },
    addCurrentTag() {
      const tag = this.currentTagInput.trim()
      if (tag && !this.tagsArray.includes(tag)) {
        this.tagsArray.push(tag)
      }
      this.currentTagInput = ''
    },
    removeTagByIndex(index) {
      this.tagsArray.splice(index, 1)
    },
    handleTagBackspace() {
      if (!this.currentTagInput && this.tagsArray.length > 0) {
        this.tagsArray.pop()
      }
    },
    handleTagBlur() {
      setTimeout(() => {
        this.showTagDropdown = false
      }, 150)
    },
    selectTagSuggestion(tag) {
      if (!this.tagsArray.includes(tag)) {
        this.tagsArray.push(tag)
      }
      this.currentTagInput = ''
      this.showTagDropdown = false
    },
    handleInput(e) {
      this.cursorPosition = e.target.selectionStart || 0
      this.checkForSuggestions()
    },
    handleKeydown(e) {
      const currentSuggestions = this.filteredSuggestions

      if (
        this.showSuggestions &&
        (currentSuggestions.length > 0 || this.canCreateNew)
      ) {
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          const max = currentSuggestions.length + (this.canCreateNew ? 0 : -1)
          this.highlightedIndex = Math.min(this.highlightedIndex + 1, max)
          return
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          this.highlightedIndex = Math.max(this.highlightedIndex - 1, 0)
          return
        } else if (e.key === 'Enter' || e.key === 'Tab') {
          e.preventDefault()
          if (
            this.highlightedIndex === currentSuggestions.length &&
            this.canCreateNew
          ) {
            this.createNewTag()
          } else if (
            this.highlightedIndex >= 0 &&
            this.highlightedIndex < currentSuggestions.length
          ) {
            this.selectSuggestion(currentSuggestions[this.highlightedIndex])
          }
          return
        } else if (e.key === 'Escape') {
          e.preventDefault()
          this.showSuggestions = false
          return
        }
      }

      if (e.key === 'Enter' && !this.showSuggestions) {
        e.preventDefault()
        if (this.mode === 'timer') {
          if (!this.isTracking) {
            this.startTimer()
          }
        } else {
          this.saveManualEntry()
        }
      }
    },
    handleClick() {
      const target = this.$refs.inputRef
      if (target) {
        this.cursorPosition = target.selectionStart || 0
        this.checkForSuggestions()
      }
    },
    handleBlur() {
      setTimeout(() => {
        this.showSuggestions = false
      }, 150)
    },
    checkForSuggestions() {
      const pos = this.cursorPosition
      const text = this.inputValue.substring(0, pos)

      const lastAt = text.lastIndexOf('@')
      const lastHash = text.lastIndexOf('#')
      const lastExclaim = text.lastIndexOf('!')

      // Find the most recent trigger character
      const lastTrigger = Math.max(lastAt, lastHash, lastExclaim)

      if (lastTrigger === -1) {
        this.showSuggestions = false
        this.suggestionType = null
        this.suggestionQuery = ''
        return
      }

      const query = text.substring(lastTrigger + 1)
      if (query.includes(' ')) {
        this.showSuggestions = false
        this.suggestionType = null
        this.suggestionQuery = ''
        return
      }

      if (lastTrigger === lastAt) {
        this.suggestionType = 'project'
      } else if (lastTrigger === lastExclaim) {
        this.suggestionType = 'card'
      } else {
        this.suggestionType = 'tag'
      }

      this.suggestionQuery = query
      this.showSuggestions = true
      this.highlightedIndex = 0
    },
    selectSuggestion(item) {
      const pos = this.cursorPosition
      const text = this.inputValue

      const beforeCursor = text.substring(0, pos)
      const lastSymbol = Math.max(
        beforeCursor.lastIndexOf('@'),
        beforeCursor.lastIndexOf('#'),
        beforeCursor.lastIndexOf('!')
      )

      if (lastSymbol !== -1) {
        const before = text.substring(0, lastSymbol + 1)
        const afterCursor = text.substring(pos)
        let afterTokenEnd = 0
        while (
          afterTokenEnd < afterCursor.length &&
          afterCursor[afterTokenEnd] !== ' ' &&
          afterCursor[afterTokenEnd] !== '@' &&
          afterCursor[afterTokenEnd] !== '#' &&
          afterCursor[afterTokenEnd] !== '!'
        ) {
          afterTokenEnd++
        }
        const after = afterCursor.substring(afterTokenEnd)

        this.inputValue = before + item.name + ' ' + after.trimStart()

        // Actually set the selected values based on suggestion type
        if (this.suggestionType === 'project') {
          this.selectedProjectId = item._id
          this.projectSearchQuery = item.name
          // Clear card when project changes
          this.selectedCardId = null
          this.cardSearchQuery = ''
          // Cards are filtered locally via computed properties, no need to reload
        } else if (this.suggestionType === 'card') {
          this.selectedCardId = item._id
          this.cardSearchQuery = item.title || item.name
          // Auto-select the card's project if not already selected
          const cardProjectId =
            item.project && item.project._id ? item.project._id : item.project
          if (cardProjectId && !this.selectedProjectId) {
            this.selectedProjectId = cardProjectId
            // Find and set project name
            const project = this.allProjects.find(
              (p) => p._id === cardProjectId
            )
            if (project) {
              this.projectSearchQuery = project.name
            }
          }
        } else if (this.suggestionType === 'tag') {
          // Add tag to tagsArray if not already present
          if (!this.tagsArray.includes(item.name)) {
            this.tagsArray.push(item.name)
          }
        }

        this.$nextTick(() => {
          const newPos = before.length + item.name.length + 1
          this.$refs.inputRef.setSelectionRange(newPos, newPos)
          this.cursorPosition = newPos
          this.$refs.inputRef.focus()
        })
      }

      this.showSuggestions = false
      this.highlightedIndex = -1
    },
    createNewTag() {
      const name = this.suggestionQuery.trim()
      if (!name) return

      try {
        // Emit event to parent to handle tag creation
        this.$emit('create-tag', name)
        // For now, just insert it
        const tag = { name, _id: Date.now().toString() }
        this.selectSuggestion(tag)
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Failed to create tag:', e)
      }
    },
    async selectProjectFromDropdown(project) {
      if (project) {
        this.selectedProjectId = project._id
        // Clear card when project changes
        this.selectedCardId = null
        // Load cards for project using mapActions
        await this.loadCards({ projectId: project._id })
      } else {
        this.selectedProjectId = null
        this.selectedCardId = null
      }
      this.showProjectDropdown = false
      this.projectSearchQuery = ''
    },
    selectCardFromDropdown(card) {
      this.selectedCardId = card ? card._id : null
      this.showCardDropdown = false
      this.cardSearchQuery = ''
    },
    closeCardDropdown() {
      this.showCardDropdown = false
    },
    toggleTagByName(tagName) {
      const index = this.selectedTagNames.indexOf(tagName)
      if (index >= 0) {
        this.selectedTagNames.splice(index, 1)
      } else {
        this.selectedTagNames.push(tagName)
      }
    },
    addTagFromInput() {
      const name = this.tagSearchQuery.trim()
      if (!name) return
      if (!this.selectedTagNames.includes(name)) {
        this.selectedTagNames.push(name)
      }
      this.tagSearchQuery = ''
    },
    removeTag(tag) {
      const index = this.selectedTagNames.indexOf(tag.name)
      if (index >= 0) {
        this.selectedTagNames.splice(index, 1)
      }
    },
    closeProjectDropdown() {
      this.showProjectDropdown = false
    },
    closeTagDropdown() {
      this.showTagDropdown = false
    },
    updateDurationFromTimes() {
      if (!this.manualStartTime || !this.manualEndTime) return
      const [startHours, startMinutes] = this.manualStartTime
        .split(':')
        .map(Number)
      const [endHours, endMinutes] = this.manualEndTime.split(':').map(Number)
      const startTotalSeconds = startHours * 3600 + startMinutes * 60
      const endTotalSeconds = endHours * 3600 + endMinutes * 60
      let durationSeconds = endTotalSeconds - startTotalSeconds
      if (durationSeconds < 0) durationSeconds += 24 * 3600
      this.manualDurationHours = Math.floor(durationSeconds / 3600)
      this.manualDurationMinutes = Math.floor((durationSeconds % 3600) / 60)
      this.manualDurationSeconds = durationSeconds % 60
    },
    updateEndTimeFromDuration() {
      const [hours, minutes] = this.manualStartTime.split(':').map(Number)
      const startSeconds = hours * 3600 + minutes * 60
      const endSeconds =
        startSeconds +
        (this.manualDurationHours || 0) * 3600 +
        (this.manualDurationMinutes || 0) * 60 +
        (this.manualDurationSeconds || 0)
      const endHours = Math.floor(endSeconds / 3600) % 24
      const endMins = Math.floor((endSeconds % 3600) / 60)
      this.manualEndTime = `${String(endHours).padStart(2, '0')}:${String(
        endMins
      ).padStart(2, '0')}`
    },
    onDurationKeydown(e, field) {
      // Arrow up/down to increment/decrement
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (field === 'hours') {
          this.manualDurationHours = (this.manualDurationHours || 0) + 1
        } else if (field === 'minutes') {
          this.manualDurationMinutes =
            ((this.manualDurationMinutes || 0) + 1) % 60
        } else {
          this.manualDurationSeconds =
            ((this.manualDurationSeconds || 0) + 1) % 60
        }
        this.updateEndTimeFromDuration()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (field === 'hours') {
          this.manualDurationHours = Math.max(
            0,
            (this.manualDurationHours || 0) - 1
          )
        } else if (field === 'minutes') {
          this.manualDurationMinutes =
            (this.manualDurationMinutes || 0) > 0
              ? this.manualDurationMinutes - 1
              : 59
        } else {
          this.manualDurationSeconds =
            (this.manualDurationSeconds || 0) > 0
              ? this.manualDurationSeconds - 1
              : 59
        }
        this.updateEndTimeFromDuration()
      } else if (e.key === ':' || e.key === 'Tab') {
        // Move to next field on colon or tab
        if (field === 'hours') {
          e.preventDefault()
          this.$refs.minutesInput.focus()
          this.$refs.minutesInput.select()
        } else if (field === 'minutes' && e.key === ':') {
          e.preventDefault()
          this.$refs.secondsInput.focus()
          this.$refs.secondsInput.select()
        }
      } else if (e.key === 'Backspace' && e.target.value === '') {
        // Move to previous field on backspace when empty
        if (field === 'seconds') {
          this.$refs.minutesInput.focus()
        } else if (field === 'minutes') {
          this.$refs.hoursInput.focus()
        }
      }
    },
    async startTimer() {
      if (!this.canStart) return
      try {
        await this.$store.dispatch('time/startTracking', {
          description: this.description,
          projectId: this.selectedProjectId || null,
          cardId: this.selectedCardId || null,
          tags: [...this.tagsArray],
        })
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Failed to start timer:', e)
      }
    },
    async stopTimer() {
      try {
        await this.$store.dispatch('time/stopTracking')
        this.inputValue = ''
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Failed to stop timer:', e)
      }
    },
    async saveManualEntry() {
      if (!this.isManualValid || this.saving) return
      this.saving = true
      try {
        const startDateTime = new Date(
          `${this.manualDate}T${this.manualStartTime}`
        )
        const endDateTime = new Date(`${this.manualDate}T${this.manualEndTime}`)
        await this.$store.dispatch('time/createEntry', {
          startTime: startDateTime,
          endTime: endDateTime,
          description: this.description,
          projectId: this.selectedProjectId || null,
          cardId: this.selectedCardId || null,
          userId: this.$store.state.auth?.user?._id || null,
          tags: [...this.tagsArray],
        })
        // Reset
        this.inputValue = ''
        this.selectedProjectId = null
        this.selectedCardId = null
        this.projectSearchQuery = ''
        this.cardSearchQuery = ''
        this.tagsArray = []
        this.currentTagInput = ''
        this.manualDate = new Date().toISOString().split('T')[0]
        this.manualStartTime = new Date().toTimeString().slice(0, 5)
        this.manualEndTime = ''
        this.manualDurationHours = 0
        this.manualDurationMinutes = 0
        this.manualDurationSeconds = 0
        this.hoursDisplay = '00'
        this.minutesDisplay = '00'
        this.secondsDisplay = '00'
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('Failed to save manual entry:', e)
      } finally {
        this.saving = false
      }
    },
  },
}
</script>

<style scoped>
.compact-timer-card {
  background: #1a1d23;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* Mode tabs */
.mode-tabs {
  display: flex;
  background: #0d1117;
  border-bottom: 1px solid #21262d;
}

.mode-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: none;
  border: none;
  color: #8b949e;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.mode-tab:hover {
  background: #161b22;
  color: #c9d1d9;
}

.mode-tab.active {
  background: #1a1d23;
  color: #02d35f;
  border-bottom: 2px solid #02d35f;
}

/* Content */
.timer-content {
  padding: 20px;
}

.calendar-view {
  /* No padding needed, TimelineView handles its own layout */
}

/* Input row */
.input-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.input-container {
  flex: 1;
  position: relative;
}

.main-input {
  width: 100%;
  padding: 12px 16px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 8px;
  color: #c9d1d9;
  font-size: 15px;
  transition: all 0.15s;
}

.main-input:focus {
  outline: none;
  border-color: #02d35f;
  background: #161b22;
}

.main-input::placeholder {
  color: #6e7681;
}

/* Suggestions dropdown */
.suggestions-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  z-index: 100;
  max-height: 240px;
  overflow-y: auto;
}

.suggestion-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: none;
  border: none;
  color: #c9d1d9;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: background 0.1s;
}

.suggestion-item:hover,
.suggestion-item.highlighted {
  background: #21262d;
}

.suggestion-item.create-new {
  border-top: 1px solid #30363d;
  color: #02d35f;
}

.project-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.tag-icon {
  color: #8b949e;
  font-weight: 600;
}

.card-icon {
  color: #58a6ff;
  font-weight: 600;
}

.suggestion-project-name {
  color: #6e7681;
  font-size: 12px;
  margin-left: auto;
}

.create-icon {
  color: #02d35f;
  font-size: 18px;
  font-weight: 600;
}

/* Timer display */
.timer-display {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 28px;
  font-weight: 600;
  color: #c9d1d9;
  min-width: 140px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.timer-display.editable {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 4px 8px;
}

.timer-display.editable:focus-within {
  border-color: #02d35f;
}

.duration-digit {
  width: 36px;
  background: transparent;
  border: none;
  color: #c9d1d9;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 28px;
  font-weight: 600;
  text-align: center;
  font-variant-numeric: tabular-nums;
  -moz-appearance: textfield;
}

.duration-digit::-webkit-outer-spin-button,
.duration-digit::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.duration-digit:focus {
  outline: none;
  color: #02d35f;
}

.duration-separator {
  color: #6e7681;
  font-size: 28px;
  font-weight: 600;
}

/* Buttons */
.timer-actions {
  display: flex;
  gap: 8px;
}

.btn-start,
.btn-stop {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.15s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.btn-start {
  background: #02d35f;
  color: white;
}

.btn-start:disabled {
  background: #30363d;
  color: #6e7681;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-start:hover:not(:disabled) {
  background: #01b850;
  transform: scale(1.05);
}

.btn-stop {
  background: #f85149;
  color: white;
}

.btn-stop:hover {
  background: #da3633;
  transform: scale(1.05);
}

.btn-add {
  padding: 12px 24px;
  background: #02d35f;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.btn-add:disabled {
  background: #30363d;
  color: #6e7681;
  cursor: not-allowed;
}

.btn-add:hover:not(:disabled) {
  background: #01b850;
}

/* Manual controls */
.manual-controls {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  padding: 8px 12px;
}

.control-input {
  background: none;
  border: none;
  color: #c9d1d9;
  font-size: 14px;
}

.control-input:focus {
  outline: none;
}

.time-input {
  width: 70px;
}

.separator {
  color: #6e7681;
}

.control-group.duration {
  gap: 4px;
}

.duration-input {
  width: 32px;
  background: none;
  border: none;
  color: #c9d1d9;
  font-size: 14px;
  text-align: center;
}

.duration-input:focus {
  outline: none;
}

.unit {
  color: #6e7681;
  font-size: 13px;
}

/* Hide number input spinners */
input[type='number'] {
  -moz-appearance: textfield;
}

input[type='number']::-webkit-outer-spin-button,
input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Metadata row */
.metadata-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.autocomplete-field {
  flex: 1;
  min-width: 120px;
}

.field-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #8b949e;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.label-icon {
  font-weight: 700;
  color: #02d35f;
  width: 12px;
  text-align: center;
  display: inline-block;
}

.label-icon.card {
  color: #58a6ff;
}

.label-icon.tag {
  color: #8b949e;
}

.autocomplete-container {
  position: relative;
}

.input-with-clear {
  position: relative;
  display: flex;
  align-items: center;
}

.clear-btn {
  position: absolute;
  right: 8px;
  background: none;
  border: none;
  color: #6e7681;
  font-size: 16px;
  cursor: pointer;
  padding: 0;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.15s;
}

.clear-btn:hover {
  background: rgba(248, 81, 73, 0.2);
  color: #f85149;
}

.metadata-input {
  width: 100%;
  padding: 8px 12px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  color: #c9d1d9;
  font-size: 13px;
}

.metadata-input:focus {
  outline: none;
  border-color: #02d35f;
}

.metadata-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.metadata-input::placeholder {
  color: #6e7681;
}

.input-with-clear .metadata-input {
  padding-right: 28px;
}

.autocomplete-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 6px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
  margin-top: 4px;
}

.autocomplete-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  cursor: pointer;
  color: #c9d1d9;
  font-size: 13px;
  border-bottom: 1px solid #30363d;
}

.autocomplete-item:last-child {
  border-bottom: none;
}

.autocomplete-item:hover {
  background: rgba(2, 211, 95, 0.15);
  color: #02d35f;
}

.autocomplete-item .project-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* Tags input */
.tags-field {
  flex: 1.5;
}

.tags-input-container {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px 10px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  min-height: 36px;
  align-items: center;
}

.tags-input-container:focus-within {
  border-color: #02d35f;
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  background: rgba(2, 211, 95, 0.15);
  color: #02d35f;
  border-radius: 4px;
  font-size: 12px;
}

.tag-remove {
  background: none;
  border: none;
  color: #02d35f;
  cursor: pointer;
  padding: 0;
  font-size: 14px;
  line-height: 1;
  opacity: 0.7;
}

.tag-remove:hover {
  opacity: 1;
}

.tags-input {
  flex: 1;
  min-width: 80px;
  background: transparent;
  border: none;
  color: #c9d1d9;
  font-size: 13px;
  outline: none;
}

.tags-input::placeholder {
  color: #6e7681;
}

.dropdown-container {
  position: relative;
}

.dropdown-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  color: #c9d1d9;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s;
}

.dropdown-btn:hover {
  background: #161b22;
  border-color: #484f58;
}

.dropdown-btn .icon {
  color: #8b949e;
  font-size: 14px;
}

.dropdown-btn .chevron {
  color: #6e7681;
  font-size: 12px;
  margin-left: auto;
}

.dropdown-text {
  color: #c9d1d9;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  min-width: 200px;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  z-index: 100;
  max-height: 280px;
  overflow-y: auto;
}

.dropdown-search {
  padding: 8px;
  border-bottom: 1px solid #30363d;
}

.search-input {
  width: 100%;
  padding: 8px;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  color: #c9d1d9;
  font-size: 13px;
}

.search-input:focus {
  outline: none;
  border-color: #02d35f;
}

.search-input::placeholder {
  color: #6e7681;
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: none;
  border: none;
  color: #c9d1d9;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: background 0.1s;
}

.dropdown-item:hover {
  background: #21262d;
}

.dropdown-item.clear,
.dropdown-item.create {
  color: #02d35f;
}

.dropdown-item.no-results {
  color: #8b949e;
  cursor: default;
  font-style: italic;
}

.dropdown-item.no-results:hover {
  background: transparent;
}

.card-status {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  margin-left: auto;
}

.status-developing {
  background: rgba(255, 193, 7, 0.2);
  color: #ffc107;
}

.status-testing {
  background: rgba(13, 202, 240, 0.2);
  color: #0dcaf0;
}

.status-done {
  background: rgba(25, 135, 84, 0.2);
  color: #198754;
}

.status-todo {
  background: rgba(108, 117, 125, 0.2);
  color: #6c757d;
}

.dropdown-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Selected tags */
.selected-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tag-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 12px;
  color: #c9d1d9;
  font-size: 13px;
}
</style>
