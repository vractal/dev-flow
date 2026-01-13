<template>
  <div class="compact-timer-card">
    <!-- Mode tabs -->
    <div class="mode-tabs">
      <button
        :class="['mode-tab', { active: mode === 'timer' }]"
        @click="mode = 'timer'"
      >
        <i class="pi pi-clock" />
        <span>Timer</span>
      </button>
      <button
        :class="['mode-tab', { active: mode === 'manual' }]"
        @click="mode = 'manual'"
      >
        <i class="pi pi-pencil" />
        <span>Manual</span>
      </button>
      <button
        :class="['mode-tab', { active: mode === 'calendar' }]"
        @click="mode = 'calendar'"
      >
        <i class="pi pi-calendar" />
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
        <div class="input-container">
          <input
            ref="inputRef"
            v-model="inputValue"
            type="text"
            :class="['main-input', { tracking: isTracking && mode === 'timer' }]"
            :placeholder="
              mode === 'timer'
                ? 'No que voce esta trabalhando? Use @projeto !card #tag'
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
            v-if="showSuggestions && (filteredSuggestions.length > 0 || canCreateNew)"
            class="suggestions-dropdown"
          >
            <button
              v-for="(item, index) in filteredSuggestions"
              :key="item.id || item._id"
              :class="['suggestion-item', { highlighted: highlightedIndex === index }]"
              @mousedown.prevent="selectSuggestion(item)"
              @mouseenter="highlightedIndex = index"
            >
              <span
                v-if="suggestionType === 'project'"
                class="project-dot"
                :style="{ backgroundColor: item.color || '#02d35f' }"
              />
              <span v-else-if="suggestionType === 'card'" class="card-icon">!</span>
              <span v-else class="tag-icon">#</span>
              <span>{{ item.name }}</span>
              <span v-if="item.projectName" class="suggestion-project-name">
                ({{ item.projectName }})
              </span>
            </button>

            <button
              v-if="canCreateNew && suggestionType === 'tag'"
              :class="['suggestion-item create-new', { highlighted: highlightedIndex === filteredSuggestions.length }]"
              @mousedown.prevent="createNewTag"
            >
              <span class="create-icon">+</span>
              <span>Criar "{{ suggestionQuery }}"</span>
            </button>
          </div>
        </div>

        <!-- Timer display and controls -->
        <template v-if="mode === 'timer'">
          <div :class="['timer-display', { active: isTracking }]">{{ formattedTime }}</div>
          <div class="timer-actions">
            <button
              v-if="!isTracking"
              class="btn-start"
              :disabled="!canStart"
              @click="startTimer"
            >
              <i class="pi pi-play" />
            </button>
            <button v-else class="btn-stop" @click="stopTimer">
              <i class="pi pi-stop" />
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
            /><span class="duration-separator">:</span><input
              ref="minutesInput"
              v-model="minutesDisplay"
              type="text"
              maxlength="2"
              class="duration-digit"
              @focus="$event.target.select()"
              @keydown="onDurationKeydown($event, 'minutes')"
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
        <!-- Project input -->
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
                x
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
                />
                {{ project.name }}
              </div>
            </div>
          </div>
        </div>

        <!-- Card input -->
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
                x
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
                <button class="tag-remove" @click="removeTagByIndex(index)">x</button>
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

<script setup>
import { useTimeStore } from '~/stores/time'
import { useMainStore } from '~/stores/main'

const emit = defineEmits(['create-tag'])

const { user } = useAuth()
const timeStore = useTimeStore()
const mainStore = useMainStore()

const inputRef = ref(null)
const hoursInput = ref(null)
const minutesInput = ref(null)

const mode = ref('timer')
const inputValue = ref('')
const showSuggestions = ref(false)
const suggestionType = ref(null)
const suggestionQuery = ref('')
const highlightedIndex = ref(-1)
const cursorPosition = ref(0)

const showProjectDropdown = ref(false)
const showCardDropdown = ref(false)
const showTagDropdown = ref(false)
const projectSearchQuery = ref('')
const cardSearchQuery = ref('')
const selectedProjectId = ref(null)
const selectedCardId = ref(null)
const tagsArray = ref([])
const currentTagInput = ref('')

const now = ref(Date.now())
let timerInterval = null

const manualDate = ref(new Date().toISOString().split('T')[0])
const manualStartTime = ref('08:00')
const manualEndTime = ref('')

// Calculate first available time slot after 8am
function calculateNextAvailableSlot() {
  const today = new Date().toISOString().split('T')[0]
  const entries = timeStore.entries || []

  // Get today's entries with valid times
  const todayEntries = entries
    .filter(e => {
      if (!e.startTime || !e.endTime) return false
      const entryDate = new Date(e.startTime).toISOString().split('T')[0]
      return entryDate === today
    })
    .map(e => ({
      start: new Date(e.startTime),
      end: new Date(e.endTime)
    }))
    .sort((a, b) => a.start.getTime() - b.start.getTime())

  // Start at 8am
  const baseDate = new Date(today + 'T08:00:00')
  let candidateTime = baseDate.getTime()
  const now = Date.now()

  // If it's already past 8am, we could start from current time,
  // but user wants to fill gaps, so we start from 8am

  // Check each entry and find the first gap
  for (const entry of todayEntries) {
    const entryStart = entry.start.getTime()
    const entryEnd = entry.end.getTime()

    if (candidateTime < entryStart) {
      // There's a gap before this entry
      break
    } else if (candidateTime >= entryStart && candidateTime < entryEnd) {
      // Candidate overlaps with this entry, move to end of entry
      candidateTime = entryEnd
    }
  }

  // Convert to time string
  const resultDate = new Date(candidateTime)
  const hours = String(resultDate.getHours()).padStart(2, '0')
  const minutes = String(resultDate.getMinutes()).padStart(2, '0')

  return `${hours}:${minutes}`
}

// Watch for mode changes to set smart defaults
watch(mode, (newMode) => {
  if (newMode === 'manual') {
    manualDate.value = new Date().toISOString().split('T')[0]
    manualStartTime.value = calculateNextAvailableSlot()
    manualEndTime.value = ''
    manualDurationHours.value = 0
    manualDurationMinutes.value = 0
    hoursDisplay.value = '00'
    minutesDisplay.value = '00'
  }
})
const manualDurationHours = ref(0)
const manualDurationMinutes = ref(0)
const hoursDisplay = ref('00')
const minutesDisplay = ref('00')
const saving = ref(false)

const allProjects = computed(() => mainStore.projects || [])
const allCards = computed(() => mainStore.cards || [])

const cardsForSelectedProject = computed(() => {
  if (!selectedProjectId.value) return []
  return allCards.value.filter((c) => {
    const cardProjectId = c.project?._id || c.project
    return cardProjectId === selectedProjectId.value
  })
})

const filteredProjectsForDropdown = computed(() => {
  const query = projectSearchQuery.value.toLowerCase().trim()
  return allProjects.value
    .filter((p) => !query || p.name.toLowerCase().includes(query))
    .slice(0, 10)
})

const filteredCardsForDropdown = computed(() => {
  const query = cardSearchQuery.value.toLowerCase().trim()
  const cards = selectedProjectId.value ? cardsForSelectedProject.value : allCards.value
  return cards
    .filter((c) => !query || c.title.toLowerCase().includes(query))
    .slice(0, 8)
})

const existingTags = computed(() => {
  const entries = timeStore.entries || []
  const tagSet = new Set()
  entries.forEach((e) => {
    if (e.tags && Array.isArray(e.tags)) {
      e.tags.forEach((t) => tagSet.add(t))
    }
  })
  return Array.from(tagSet)
})

const filteredTagSuggestions = computed(() => {
  const query = currentTagInput.value.toLowerCase().trim()
  if (!query) return existingTags.value.slice(0, 6)
  return existingTags.value
    .filter((t) => t.toLowerCase().includes(query) && !tagsArray.value.includes(t))
    .slice(0, 6)
})

const isTracking = computed(() => timeStore.isTracking)
const activeEntry = computed(() => timeStore.activeEntry)

// Calculate elapsed seconds directly from activeEntry.startTime
const elapsedSeconds = computed(() => {
  if (!activeEntry.value?.startTime) return 0
  const start = new Date(activeEntry.value.startTime).getTime()
  // Reference now.value to make this reactive to timer updates
  const elapsed = Math.floor((now.value - start) / 1000)
  return Math.max(0, elapsed)
})

const formattedTime = computed(() => {
  const total = elapsedSeconds.value
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

// Flag to prevent re-populating while user is editing
const isUserEditing = ref(false)
let updateDebounceTimer = null

// Function to populate form from active entry
function populateFromActiveEntry() {
  const entry = activeEntry.value
  if (!entry || entry.endTime || isUserEditing.value) return

  // Populate form with active entry data
  inputValue.value = entry.description || ''

  // Set project
  const projectId = entry.projectId?._id || entry.projectId
  if (projectId) {
    selectedProjectId.value = projectId
    const project = allProjects.value.find((p) => p._id === projectId)
    if (project) {
      projectSearchQuery.value = project.name
    }
  } else {
    selectedProjectId.value = null
    projectSearchQuery.value = ''
  }

  // Set card
  const cardId = entry.cardId?._id || entry.cardId
  if (cardId) {
    selectedCardId.value = cardId
    const card = allCards.value.find((c) => c._id === cardId)
    if (card) {
      cardSearchQuery.value = card.title
    }
  } else {
    selectedCardId.value = null
    cardSearchQuery.value = ''
  }

  // Set tags
  tagsArray.value = entry.tags ? [...entry.tags] : []
}

// Debounced function to update active entry (1 second debounce, single request for multiple changes)
function updateActiveEntry() {
  if (!activeEntry.value || activeEntry.value.endTime) return

  // Clear any existing timer - this ensures only one request is made
  // even if multiple fields change in quick succession
  if (updateDebounceTimer) {
    clearTimeout(updateDebounceTimer)
    updateDebounceTimer = null
  }

  updateDebounceTimer = setTimeout(async () => {
    if (!activeEntry.value) return

    try {
      await timeStore.updateEntry({
        _id: activeEntry.value._id,
        description: description.value,
        projectId: selectedProjectId.value || null,
        cardId: selectedCardId.value || null,
        tags: [...tagsArray.value],
      })
    } catch (e) {
      console.error('Failed to update active entry:', e)
    } finally {
      updateDebounceTimer = null
    }
  }, 1000)
}

// Watch for active entry changes and populate form
watch(activeEntry, (newEntry, oldEntry) => {
  // Only populate if it's a different entry or we're not editing
  if (newEntry?._id !== oldEntry?._id) {
    isUserEditing.value = false
  }
  populateFromActiveEntry()
}, { immediate: true })

// Also re-populate when projects/cards are loaded (in case they weren't available initially)
watch([allProjects, allCards], () => {
  if (activeEntry.value && !activeEntry.value.endTime && !isUserEditing.value) {
    populateFromActiveEntry()
  }
})

// Watch for user edits and update active entry
watch(inputValue, () => {
  if (isTracking.value) {
    isUserEditing.value = true
    updateActiveEntry()
  }
})

watch(selectedProjectId, () => {
  if (isTracking.value) {
    isUserEditing.value = true
    updateActiveEntry()
  }
})

watch(selectedCardId, () => {
  if (isTracking.value) {
    isUserEditing.value = true
    updateActiveEntry()
  }
})

watch(tagsArray, () => {
  if (isTracking.value) {
    isUserEditing.value = true
    updateActiveEntry()
  }
}, { deep: true })

const description = computed(() => {
  return inputValue.value
    .replace(/@\S+/g, '')
    .replace(/!\S+/g, '')
    .replace(/#\S+/g, '')
    .trim()
})

const filteredSuggestions = computed(() => {
  if (suggestionType.value === 'project') {
    const query = suggestionQuery.value.toLowerCase()
    return allProjects.value
      .filter((p) => !query || p.name.toLowerCase().includes(query))
      .slice(0, 6)
  } else if (suggestionType.value === 'card') {
    const query = suggestionQuery.value.toLowerCase()
    const cards = selectedProjectId.value ? cardsForSelectedProject.value : allCards.value
    return cards
      .filter((c) => !query || c.title.toLowerCase().includes(query))
      .map((c) => {
        let projectName = null
        if (!selectedProjectId.value && c.project) {
          const projectId = c.project._id || c.project
          const project = allProjects.value.find((p) => p._id === projectId)
          projectName = project ? project.name : null
        }
        return { ...c, name: c.title, projectName }
      })
      .slice(0, 6)
  } else if (suggestionType.value === 'tag') {
    const query = suggestionQuery.value.toLowerCase()
    return existingTags.value
      .filter((t) => !query || t.toLowerCase().includes(query))
      .map((t) => ({ name: t, _id: t }))
      .slice(0, 6)
  }
  return []
})

const canCreateNew = computed(() => {
  if (suggestionType.value !== 'tag') return false
  const query = suggestionQuery.value.trim().toLowerCase()
  if (!query) return false
  return !existingTags.value.some((t) => t.toLowerCase() === query)
})

const canStart = computed(() => description.value.length > 0 || isTracking.value)

const isManualValid = computed(() =>
  description.value.trim().length > 0 &&
  manualDate.value &&
  manualStartTime.value &&
  manualEndTime.value
)

// Watchers
watch(manualStartTime, () => updateDurationFromTimes())
watch(manualEndTime, () => updateDurationFromTimes())
watch(manualDurationHours, (val) => {
  hoursDisplay.value = String(val || 0).padStart(2, '0')
})
watch(manualDurationMinutes, (val) => {
  minutesDisplay.value = String(val || 0).padStart(2, '0')
})
watch(hoursDisplay, (val) => {
  const num = parseInt(val.replace(/\D/g, ''), 10) || 0
  if (manualDurationHours.value !== num) {
    manualDurationHours.value = num
    updateEndTimeFromDuration()
  }
  if (val.replace(/\D/g, '').length >= 2) {
    nextTick(() => {
      minutesInput.value?.focus()
      minutesInput.value?.select()
    })
  }
})
watch(minutesDisplay, (val) => {
  let num = parseInt(val.replace(/\D/g, ''), 10) || 0
  if (num > 59) num = 59
  if (manualDurationMinutes.value !== num) {
    manualDurationMinutes.value = num
    updateEndTimeFromDuration()
  }
})

function handleProjectBlur() {
  setTimeout(() => {
    showProjectDropdown.value = false
  }, 150)
}

function handleCardBlur() {
  setTimeout(() => {
    showCardDropdown.value = false
  }, 150)
}

function handleTagBlur() {
  setTimeout(() => {
    showTagDropdown.value = false
  }, 150)
}

function handleProjectInput() {
  showProjectDropdown.value = true
  if (!projectSearchQuery.value.trim()) {
    selectedProjectId.value = null
    selectedCardId.value = null
    cardSearchQuery.value = ''
  }
}

function handleCardInput() {
  showCardDropdown.value = true
  if (!cardSearchQuery.value.trim()) {
    selectedCardId.value = null
  }
}

function clearProject() {
  selectedProjectId.value = null
  projectSearchQuery.value = ''
  selectedCardId.value = null
  cardSearchQuery.value = ''
}

function clearCard() {
  selectedCardId.value = null
  cardSearchQuery.value = ''
}

function selectProject(project) {
  selectedProjectId.value = project._id
  projectSearchQuery.value = project.name
  showProjectDropdown.value = false
  selectedCardId.value = null
  cardSearchQuery.value = ''
}

function selectCard(card) {
  selectedCardId.value = card._id
  cardSearchQuery.value = card.title
  showCardDropdown.value = false
  const cardProjectId = card.project?._id || card.project
  if (cardProjectId && !selectedProjectId.value) {
    selectedProjectId.value = cardProjectId
    const project = allProjects.value.find((p) => p._id === cardProjectId)
    if (project) {
      projectSearchQuery.value = project.name
    }
  }
}

function addCurrentTag() {
  const tag = currentTagInput.value.trim()
  if (tag && !tagsArray.value.includes(tag)) {
    tagsArray.value.push(tag)
  }
  currentTagInput.value = ''
}

function removeTagByIndex(index) {
  tagsArray.value.splice(index, 1)
}

function handleTagBackspace() {
  if (!currentTagInput.value && tagsArray.value.length > 0) {
    tagsArray.value.pop()
  }
}

function selectTagSuggestion(tag) {
  if (!tagsArray.value.includes(tag)) {
    tagsArray.value.push(tag)
  }
  currentTagInput.value = ''
  showTagDropdown.value = false
}

function handleInput(e) {
  cursorPosition.value = e.target.selectionStart || 0
  checkForSuggestions()
}

function handleKeydown(e) {
  const currentSuggestions = filteredSuggestions.value

  if (showSuggestions.value && (currentSuggestions.length > 0 || canCreateNew.value)) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const max = currentSuggestions.length + (canCreateNew.value ? 0 : -1)
      highlightedIndex.value = Math.min(highlightedIndex.value + 1, max)
      return
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0)
      return
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault()
      if (highlightedIndex.value === currentSuggestions.length && canCreateNew.value) {
        createNewTag()
      } else if (highlightedIndex.value >= 0 && highlightedIndex.value < currentSuggestions.length) {
        selectSuggestion(currentSuggestions[highlightedIndex.value])
      }
      return
    } else if (e.key === 'Escape') {
      e.preventDefault()
      showSuggestions.value = false
      return
    }
  }

  if (e.key === 'Enter' && !showSuggestions.value) {
    e.preventDefault()
    if (mode.value === 'timer') {
      if (!isTracking.value) {
        startTimer()
      }
    } else {
      saveManualEntry()
    }
  }
}

function handleClick() {
  const target = inputRef.value
  if (target) {
    cursorPosition.value = target.selectionStart || 0
    checkForSuggestions()
  }
}

function handleBlur() {
  setTimeout(() => {
    showSuggestions.value = false
  }, 150)
}

function checkForSuggestions() {
  const pos = cursorPosition.value
  const text = inputValue.value.substring(0, pos)

  const lastAt = text.lastIndexOf('@')
  const lastHash = text.lastIndexOf('#')
  const lastExclaim = text.lastIndexOf('!')

  const lastTrigger = Math.max(lastAt, lastHash, lastExclaim)

  if (lastTrigger === -1) {
    showSuggestions.value = false
    suggestionType.value = null
    suggestionQuery.value = ''
    return
  }

  const query = text.substring(lastTrigger + 1)
  if (query.includes(' ')) {
    showSuggestions.value = false
    suggestionType.value = null
    suggestionQuery.value = ''
    return
  }

  if (lastTrigger === lastAt) {
    suggestionType.value = 'project'
  } else if (lastTrigger === lastExclaim) {
    suggestionType.value = 'card'
  } else {
    suggestionType.value = 'tag'
  }

  suggestionQuery.value = query
  showSuggestions.value = true
  highlightedIndex.value = 0
}

function selectSuggestion(item) {
  const pos = cursorPosition.value
  const text = inputValue.value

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

    inputValue.value = before + item.name + ' ' + after.trimStart()

    if (suggestionType.value === 'project') {
      selectedProjectId.value = item._id
      projectSearchQuery.value = item.name
      selectedCardId.value = null
      cardSearchQuery.value = ''
    } else if (suggestionType.value === 'card') {
      selectedCardId.value = item._id
      cardSearchQuery.value = item.title || item.name
      const cardProjectId = item.project?._id || item.project
      if (cardProjectId && !selectedProjectId.value) {
        selectedProjectId.value = cardProjectId
        const project = allProjects.value.find((p) => p._id === cardProjectId)
        if (project) {
          projectSearchQuery.value = project.name
        }
      }
    } else if (suggestionType.value === 'tag') {
      if (!tagsArray.value.includes(item.name)) {
        tagsArray.value.push(item.name)
      }
    }

    nextTick(() => {
      const newPos = before.length + item.name.length + 1
      inputRef.value?.setSelectionRange(newPos, newPos)
      cursorPosition.value = newPos
      inputRef.value?.focus()
    })
  }

  showSuggestions.value = false
  highlightedIndex.value = -1
}

function createNewTag() {
  const name = suggestionQuery.value.trim()
  if (!name) return
  emit('create-tag', name)
  const tag = { name, _id: Date.now().toString() }
  selectSuggestion(tag)
}

function updateDurationFromTimes() {
  if (!manualStartTime.value || !manualEndTime.value) return
  const [startHours, startMinutes] = manualStartTime.value.split(':').map(Number)
  const [endHours, endMinutes] = manualEndTime.value.split(':').map(Number)
  const startTotalMinutes = startHours * 60 + startMinutes
  const endTotalMinutes = endHours * 60 + endMinutes
  let durationMinutes = endTotalMinutes - startTotalMinutes
  if (durationMinutes < 0) durationMinutes += 24 * 60
  manualDurationHours.value = Math.floor(durationMinutes / 60)
  manualDurationMinutes.value = durationMinutes % 60
}

function updateEndTimeFromDuration() {
  const [hours, minutes] = manualStartTime.value.split(':').map(Number)
  const startMinutes = hours * 60 + minutes
  const endTotalMinutes =
    startMinutes +
    (manualDurationHours.value || 0) * 60 +
    (manualDurationMinutes.value || 0)
  const endHours = Math.floor(endTotalMinutes / 60) % 24
  const endMins = endTotalMinutes % 60
  manualEndTime.value = `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`
}

function onDurationKeydown(e, field) {
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (field === 'hours') {
      manualDurationHours.value = (manualDurationHours.value || 0) + 1
    } else if (field === 'minutes') {
      manualDurationMinutes.value = ((manualDurationMinutes.value || 0) + 1) % 60
    }
    updateEndTimeFromDuration()
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (field === 'hours') {
      manualDurationHours.value = Math.max(0, (manualDurationHours.value || 0) - 1)
    } else if (field === 'minutes') {
      manualDurationMinutes.value =
        (manualDurationMinutes.value || 0) > 0 ? manualDurationMinutes.value - 1 : 59
    }
    updateEndTimeFromDuration()
  } else if (e.key === ':' || e.key === 'Tab') {
    if (field === 'hours') {
      e.preventDefault()
      minutesInput.value?.focus()
      minutesInput.value?.select()
    }
  } else if (e.key === 'Backspace' && e.target.value === '') {
    if (field === 'minutes') {
      hoursInput.value?.focus()
    }
  }
}

async function startTimer() {
  if (!canStart.value) return
  try {
    await timeStore.startTracking({
      description: description.value,
      projectId: selectedProjectId.value || null,
      cardId: selectedCardId.value || null,
      organizationId: mainStore.organization?._id || null,
      tags: [...tagsArray.value],
      userId: user.value?._id,
    })
  } catch (e) {
    console.error('Failed to start timer:', e)
  }
}

async function stopTimer() {
  try {
    // Cancel any pending updates
    if (updateDebounceTimer) {
      clearTimeout(updateDebounceTimer)
      updateDebounceTimer = null
    }

    await timeStore.stopTracking()

    // Reset editing flag and clear form
    isUserEditing.value = false
    inputValue.value = ''
    selectedProjectId.value = null
    selectedCardId.value = null
    projectSearchQuery.value = ''
    cardSearchQuery.value = ''
    tagsArray.value = []
    currentTagInput.value = ''
  } catch (e) {
    console.error('Failed to stop timer:', e)
  }
}

async function saveManualEntry() {
  if (!isManualValid.value || saving.value) return
  saving.value = true
  try {
    const startDateTime = new Date(`${manualDate.value}T${manualStartTime.value}`)
    const endDateTime = new Date(`${manualDate.value}T${manualEndTime.value}`)
    const orgId = mainStore.organization?._id
    await timeStore.createEntry({
      startTime: startDateTime,
      endTime: endDateTime,
      description: description.value,
      projectId: selectedProjectId.value || null,
      cardId: selectedCardId.value || null,
      organizationId: orgId || null,
      userId: user.value?._id || null,
      tags: [...tagsArray.value],
    })

    // Refetch entries to include the new one
    if (orgId) {
      await timeStore.fetchEntries({ organizationId: orgId })
    }

    // Reset form but keep project/card for quick successive entries
    inputValue.value = ''
    tagsArray.value = []
    currentTagInput.value = ''
    manualDate.value = new Date().toISOString().split('T')[0]
    // Recalculate start time for next entry (starts after the one we just saved)
    manualStartTime.value = calculateNextAvailableSlot()
    manualEndTime.value = ''
    manualDurationHours.value = 0
    manualDurationMinutes.value = 0
    hoursDisplay.value = '00'
    minutesDisplay.value = '00'
  } catch (e) {
    console.error('Failed to save manual entry:', e)
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  timerInterval = setInterval(() => {
    now.value = Date.now()
  }, 1000)
  await mainStore.loadProjects()
  await mainStore.loadCards()
  // Note: entries are fetched by the parent page with organizationId filter
})

onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
  if (updateDebounceTimer) {
    clearTimeout(updateDebounceTimer)
  }
})
</script>

<style scoped>
.compact-timer-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  box-shadow: var(--app-shadow-sm);
  overflow: visible;
}

.mode-tabs {
  display: flex;
  background: var(--app-bg-primary);
  border-bottom: 1px solid var(--app-border-color);
  border-radius: 12px 12px 0 0;
  overflow: hidden;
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
  color: var(--app-text-muted);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.mode-tab:hover {
  background: var(--app-bg-secondary);
  color: var(--app-text-secondary);
}

.mode-tab.active {
  background: var(--app-bg-secondary);
  color: var(--app-primary);
  border-bottom: 2px solid var(--app-primary);
}

.timer-content {
  padding: 20px;
}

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
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 15px;
  transition: all 0.15s;
}

.main-input:focus {
  outline: none;
  border-color: var(--app-primary);
  background: var(--app-bg-secondary);
}

.main-input.tracking {
  border-color: var(--app-primary);
  background: var(--app-primary-bg);
}

.main-input::placeholder {
  color: var(--app-text-muted);
}

.suggestions-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  box-shadow: var(--app-shadow-lg);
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
  color: var(--app-text-secondary);
  font-size: 14px;
  text-align: left;
  cursor: pointer;
  transition: background 0.1s;
}

.suggestion-item:hover,
.suggestion-item.highlighted {
  background: var(--app-bg-tertiary);
}

.suggestion-item.create-new {
  border-top: 1px solid var(--app-border-color);
  color: var(--app-primary);
}

.project-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.tag-icon {
  color: var(--app-text-muted);
  font-weight: 600;
}

.card-icon {
  color: var(--app-info);
  font-weight: 600;
}

.suggestion-project-name {
  color: var(--app-text-muted);
  font-size: 12px;
  margin-left: auto;
}

.create-icon {
  color: var(--app-primary);
  font-size: 18px;
  font-weight: 600;
}

.timer-display {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 24px;
  font-weight: 600;
  color: var(--app-text-muted);
  min-width: 140px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  transition: color 0.2s;
}

.timer-display.active {
  color: var(--app-primary);
}

.timer-display.editable {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  padding: 8px 12px;
  min-width: 160px;
}

.timer-display.editable:focus-within {
  border-color: var(--app-primary);
}

.duration-digit {
  width: 32px;
  background: transparent;
  border: none;
  color: var(--app-text-secondary);
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 24px;
  font-weight: 600;
  text-align: center;
  font-variant-numeric: tabular-nums;
  -moz-appearance: textfield;
  padding: 0;
}

.duration-digit::-webkit-outer-spin-button,
.duration-digit::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.duration-digit:focus {
  outline: none;
  color: var(--app-primary);
}

.duration-separator {
  color: var(--app-text-muted);
  font-size: 24px;
  font-weight: 600;
  padding: 0 2px;
}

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
  box-shadow: var(--app-shadow-sm);
}

.btn-start {
  background: var(--app-primary);
  color: var(--app-text-inverse);
}

.btn-start:disabled {
  background: var(--app-bg-tertiary);
  color: var(--app-text-muted);
  cursor: not-allowed;
  box-shadow: none;
}

.btn-start:hover:not(:disabled) {
  background: var(--app-primary-hover);
  transform: scale(1.05);
}

.btn-stop {
  background: var(--app-danger);
  color: white;
}

.btn-stop:hover {
  filter: brightness(1.1);
  transform: scale(1.05);
}

.btn-add {
  padding: 12px 24px;
  background: var(--app-primary);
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
  background: var(--app-bg-tertiary);
  color: var(--app-text-muted);
  cursor: not-allowed;
}

.btn-add:hover:not(:disabled) {
  background: var(--app-primary-hover);
}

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
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  padding: 8px 12px;
}

.control-input {
  background: none;
  border: none;
  color: var(--app-text-secondary);
  font-size: 14px;
}

.control-input:focus {
  outline: none;
}

.time-input {
  width: 70px;
}

.separator {
  color: var(--app-text-muted);
}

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
  color: var(--app-text-muted);
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.label-icon {
  font-weight: 700;
  color: var(--app-primary);
  width: 12px;
  text-align: center;
  display: inline-block;
}

.label-icon.card {
  color: var(--app-info);
}

.label-icon.tag {
  color: var(--app-text-muted);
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
  color: var(--app-text-muted);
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
  background: var(--app-danger-bg);
  color: var(--app-danger);
}

.metadata-input {
  width: 100%;
  padding: 8px 12px;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 13px;
}

.metadata-input:focus {
  outline: none;
  border-color: var(--app-primary);
}

.metadata-input::placeholder {
  color: var(--app-text-muted);
}

.input-with-clear .metadata-input {
  padding-right: 28px;
}

.autocomplete-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  box-shadow: var(--app-shadow-lg);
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
  color: var(--app-text-secondary);
  font-size: 13px;
  border-bottom: 1px solid var(--app-border-color);
}

.autocomplete-item:last-child {
  border-bottom: none;
}

.autocomplete-item:hover {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.tags-field {
  flex: 1.5;
}

.tags-input-container {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px 10px;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  min-height: 36px;
  align-items: center;
}

.tags-input-container:focus-within {
  border-color: var(--app-primary);
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  background: var(--app-primary-bg);
  color: var(--app-primary);
  border-radius: 4px;
  font-size: 12px;
}

.tag-remove {
  background: none;
  border: none;
  color: var(--app-primary);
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
  color: var(--app-text-secondary);
  font-size: 13px;
  outline: none;
}

.tags-input::placeholder {
  color: var(--app-text-muted);
}
</style>
