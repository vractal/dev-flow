<template>
  <div class="time-tracker-header">
    <!-- Smart Input with suggestions -->
    <!-- Input mode (not tracking) -->
    <div v-if="!isTracking" class="input-wrapper">
      <input
        ref="inputRef"
        v-model="inputValue"
        type="text"
        class="entry-input"
        placeholder="No que esta trabalhando? @projeto !card #tag"
        @input="handleInput"
        @keydown="handleKeydown"
        @focus="checkForSuggestions"
        @blur="handleBlur"
      />

      <!-- Suggestions dropdown -->
      <div
        v-if="showSuggestions && (filteredSuggestions.length > 0 || canCreateNewTag)"
        class="suggestions-dropdown"
      >
        <button
          v-for="(item, index) in filteredSuggestions"
          :key="item._id"
          :class="['suggestion-item', { highlighted: highlightedIndex === index }]"
          @mousedown.prevent="selectSuggestion(item)"
          @mouseenter="highlightedIndex = index"
        >
          <span
            v-if="suggestionType === 'project'"
            class="project-dot"
            :style="{ backgroundColor: item.color || '#02d35f' }"
          />
          <span v-else-if="suggestionType === 'card'" class="suggestion-icon">!</span>
          <span v-else class="suggestion-icon">#</span>
          <span class="suggestion-name">{{ item.name }}</span>
        </button>

        <!-- Create new tag option -->
        <button
          v-if="canCreateNewTag"
          :class="['suggestion-item create-new', { highlighted: highlightedIndex === filteredSuggestions.length }]"
          @mousedown.prevent="createNewTag"
          @mouseenter="highlightedIndex = filteredSuggestions.length"
        >
          <span class="create-icon">+</span>
          <span class="suggestion-name">Criar "{{ suggestionQuery }}"</span>
        </button>
      </div>
    </div>

    <!-- Description display (tracking) -->
    <button
      v-if="isTracking"
      class="tracking-description"
      title="Clique para editar"
      @click="openEditModal"
    >
      <span class="description-text">{{ description || 'Sem descricao' }}</span>
      <i class="pi pi-pencil edit-icon" />
    </button>

    <!-- Timer display (clickable to edit) -->
    <button
      v-if="isTracking"
      class="time-display"
      title="Clique para editar"
      @click="openEditModal"
    >
      {{ formattedElapsedTime }}
    </button>

    <!-- Start/Stop button -->
    <button
      :class="['track-btn', { tracking: isTracking }]"
      :disabled="!canStart && !isTracking"
      :title="isTracking ? 'Parar' : 'Iniciar'"
      @click="toggleTracking"
    >
      <i v-if="isTracking" class="pi pi-pause" />
      <i v-else class="pi pi-caret-right" />
    </button>

    <!-- Edit Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
          <div class="modal-content">
            <button class="modal-close" @click="closeEditModal">
              <i class="pi pi-times" />
            </button>
            <TimeEntryForm
              v-if="activeEntry"
              :entry="activeEntry"
              @saved="handleEntrySaved"
              @close="closeEditModal"
            />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { useTimeStore } from '~/stores/time'
import { useMainStore } from '~/stores/main'

const { user } = useAuth()
const timeStore = useTimeStore()
const mainStore = useMainStore()

const inputRef = ref(null)
const now = ref(Date.now())
const inputValue = ref('')
const showEditModal = ref(false)
const showSuggestions = ref(false)
const suggestionType = ref(null)
const suggestionQuery = ref('')
const highlightedIndex = ref(-1)

const selectedProjectId = ref(null)
const selectedCardId = ref(null)
const tagsArray = ref([])

const isUserEditing = ref(false)
let timer = null
let updateDebounceTimer = null

const activeEntry = computed(() => timeStore.activeEntry)
const isTracking = computed(() => timeStore.isTracking)
const allProjects = computed(() => mainStore.projects || [])
const allCards = computed(() => mainStore.cards || [])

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

const formattedElapsedTime = computed(() => {
  if (!isTracking.value || !activeEntry.value) return ''
  const start = new Date(activeEntry.value.startTime).getTime()
  const diff = Math.max(0, now.value - start)
  const totalSeconds = Math.floor(diff / 1000)
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
})

const description = computed(() => {
  return inputValue.value
    .replace(/@\S+/g, '')
    .replace(/!\S+/g, '')
    .replace(/#\S+/g, '')
    .trim()
})

const canStart = computed(() => description.value.length > 0)

const canCreateNewTag = computed(() => {
  if (suggestionType.value !== 'tag') return false
  const query = suggestionQuery.value.trim()
  if (!query) return false
  // Check if tag already exists (case insensitive)
  return !existingTags.value.some((t) => t.toLowerCase() === query.toLowerCase())
})

const filteredSuggestions = computed(() => {
  if (suggestionType.value === 'project') {
    const query = suggestionQuery.value.toLowerCase()
    return allProjects.value
      .filter((p) => !query || p.name.toLowerCase().includes(query))
      .map((p) => ({ ...p, name: p.name }))
      .slice(0, 5)
  } else if (suggestionType.value === 'card') {
    const query = suggestionQuery.value.toLowerCase()
    const cards = selectedProjectId.value
      ? allCards.value.filter((c) => {
          const cardProjectId = c.project?._id || c.project
          return cardProjectId === selectedProjectId.value
        })
      : allCards.value
    return cards
      .filter((c) => !query || c.title.toLowerCase().includes(query))
      .map((c) => ({ ...c, name: c.title }))
      .slice(0, 5)
  } else if (suggestionType.value === 'tag') {
    const query = suggestionQuery.value.toLowerCase()
    return existingTags.value
      .filter((t) => !query || t.toLowerCase().includes(query))
      .map((t) => ({ _id: t, name: t }))
      .slice(0, 5)
  }
  return []
})

// Populate form from active entry
function populateFromActiveEntry() {
  const entry = activeEntry.value
  if (!entry || entry.endTime || isUserEditing.value) return

  inputValue.value = entry.description || ''

  const projectId = entry.projectId?._id || entry.projectId
  selectedProjectId.value = projectId || null

  const cardId = entry.cardId?._id || entry.cardId
  selectedCardId.value = cardId || null

  tagsArray.value = entry.tags ? [...entry.tags] : []
}

// Debounced update for active entry
function updateActiveEntry() {
  if (!activeEntry.value || activeEntry.value.endTime) return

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

// Watch for active entry changes
watch(activeEntry, (newEntry, oldEntry) => {
  if (newEntry?._id !== oldEntry?._id) {
    isUserEditing.value = false
  }
  populateFromActiveEntry()
}, { immediate: true })

// Watch for user edits when tracking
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

function handleInput() {
  checkForSuggestions()
}

function checkForSuggestions() {
  const input = inputRef.value
  if (!input) return

  const text = inputValue.value
  const pos = input.selectionStart || 0

  // Find token at cursor
  let tokenStart = pos
  while (tokenStart > 0 && !/\s/.test(text[tokenStart - 1])) {
    tokenStart--
  }

  const token = text.slice(tokenStart, pos)

  if (token.startsWith('@')) {
    suggestionType.value = 'project'
    suggestionQuery.value = token.slice(1)
    showSuggestions.value = true
    highlightedIndex.value = 0
  } else if (token.startsWith('!')) {
    suggestionType.value = 'card'
    suggestionQuery.value = token.slice(1)
    showSuggestions.value = true
    highlightedIndex.value = 0
  } else if (token.startsWith('#')) {
    suggestionType.value = 'tag'
    suggestionQuery.value = token.slice(1)
    showSuggestions.value = true
    highlightedIndex.value = 0
  } else {
    showSuggestions.value = false
    suggestionType.value = null
    suggestionQuery.value = ''
  }
}

function handleKeydown(e) {
  const totalItems = filteredSuggestions.value.length + (canCreateNewTag.value ? 1 : 0)

  if (!showSuggestions.value || totalItems === 0) {
    if (e.key === 'Enter' && !isTracking.value && canStart.value) {
      e.preventDefault()
      startTracking()
    }
    return
  }

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    highlightedIndex.value = Math.min(highlightedIndex.value + 1, totalItems - 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0)
  } else if (e.key === 'Enter' || e.key === 'Tab') {
    e.preventDefault()
    if (highlightedIndex.value >= 0 && highlightedIndex.value < filteredSuggestions.value.length) {
      selectSuggestion(filteredSuggestions.value[highlightedIndex.value])
    } else if (canCreateNewTag.value && highlightedIndex.value === filteredSuggestions.value.length) {
      createNewTag()
    }
  } else if (e.key === 'Escape') {
    showSuggestions.value = false
  }
}

function handleBlur() {
  setTimeout(() => {
    showSuggestions.value = false
  }, 150)
}

function createNewTag() {
  const newTag = suggestionQuery.value.trim()
  if (!newTag) return

  // Add to tags array if not already there
  if (!tagsArray.value.includes(newTag)) {
    tagsArray.value.push(newTag)
  }

  // Replace token in input
  const input = inputRef.value
  if (!input) return

  const text = inputValue.value
  const pos = input.selectionStart || 0

  let tokenStart = pos
  while (tokenStart > 0 && !/\s/.test(text[tokenStart - 1])) {
    tokenStart--
  }

  const before = text.slice(0, tokenStart)
  const after = text.slice(pos)
  const replacement = `#${newTag.replace(/\s+/g, '-')} `

  inputValue.value = before + replacement + after.trimStart()
  showSuggestions.value = false

  nextTick(() => {
    const newPos = before.length + replacement.length
    input.focus()
    input.setSelectionRange(newPos, newPos)
  })
}

function selectSuggestion(item) {
  const input = inputRef.value
  if (!input) return

  const text = inputValue.value
  const pos = input.selectionStart || 0

  // Find token start
  let tokenStart = pos
  while (tokenStart > 0 && !/\s/.test(text[tokenStart - 1])) {
    tokenStart--
  }

  // Replace token with selection
  const before = text.slice(0, tokenStart)
  const after = text.slice(pos)
  let replacement = ''

  if (suggestionType.value === 'project') {
    replacement = `@${item.name.replace(/\s+/g, '-')} `
    selectedProjectId.value = item._id
    // Clear card if project changed
    selectedCardId.value = null
  } else if (suggestionType.value === 'card') {
    replacement = `!${item.name.replace(/\s+/g, '-')} `
    selectedCardId.value = item._id
    // Set project from card if not set
    if (!selectedProjectId.value && item.project) {
      selectedProjectId.value = item.project._id || item.project
    }
  } else if (suggestionType.value === 'tag') {
    replacement = `#${item.name.replace(/\s+/g, '-')} `
    if (!tagsArray.value.includes(item.name)) {
      tagsArray.value.push(item.name)
    }
  }

  inputValue.value = before + replacement + after.trimStart()
  showSuggestions.value = false

  nextTick(() => {
    const newPos = before.length + replacement.length
    input.focus()
    input.setSelectionRange(newPos, newPos)
  })
}

async function toggleTracking() {
  if (isTracking.value) {
    await stopTracking()
  } else {
    await startTracking()
  }
}

async function startTracking() {
  if (isTracking.value || !canStart.value) return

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
    console.error('Failed to start tracking:', e)
  }
}

async function stopTracking() {
  if (!isTracking.value) return

  try {
    if (updateDebounceTimer) {
      clearTimeout(updateDebounceTimer)
      updateDebounceTimer = null
    }

    await timeStore.stopTracking()

    // Clear form
    isUserEditing.value = false
    inputValue.value = ''
    selectedProjectId.value = null
    selectedCardId.value = null
    tagsArray.value = []
  } catch (e) {
    console.error('Failed to stop tracking:', e)
  }
}

function openEditModal() {
  if (activeEntry.value) {
    showEditModal.value = true
  }
}

function closeEditModal() {
  showEditModal.value = false
}

async function handleEntrySaved() {
  closeEditModal()
  const orgId = mainStore.organization?._id
  if (orgId) {
    await timeStore.fetchEntries({ organizationId: orgId })
  }
}

onMounted(async () => {
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)

  await mainStore.loadProjects()
  await mainStore.loadCards()
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
  if (updateDebounceTimer) {
    clearTimeout(updateDebounceTimer)
  }
})
</script>

<style scoped>
.time-tracker-header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-size: 0.875rem;
  color: var(--app-text-secondary);
  gap: 0.75rem;
  margin-left: auto;
}

.input-wrapper {
  position: relative;
}

.entry-input {
  width: 320px;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  outline: none;
  padding: 0.625rem 0.875rem;
  transition: all 0.15s;
}

.entry-input:focus {
  border-color: var(--app-primary);
  background: var(--app-bg-secondary);
}

.entry-input.tracking {
  border-color: var(--app-primary);
  background: var(--app-primary-bg);
}

.entry-input::placeholder {
  color: var(--app-text-muted);
  font-size: 0.8rem;
}

.suggestions-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  z-index: 9999;
  max-height: 200px;
  overflow-y: auto;
}

.suggestion-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: none;
  border: none;
  border-bottom: 1px solid var(--app-border-color);
  color: var(--app-text-secondary);
  font-size: 0.85rem;
  text-align: left;
  cursor: pointer;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item:hover,
.suggestion-item.highlighted {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.project-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.suggestion-icon {
  font-weight: 600;
  color: var(--app-text-muted);
  width: 12px;
  text-align: center;
}

.suggestion-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.suggestion-item.create-new {
  border-top: 1px solid var(--app-border-color);
  color: var(--app-primary);
}

.create-icon {
  font-weight: 700;
  font-size: 1rem;
  color: var(--app-primary);
  width: 12px;
  text-align: center;
}

.time-display {
  font-weight: 600;
  color: var(--app-primary);
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 0.9rem;
  letter-spacing: 0.02em;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  background: var(--app-primary-bg);
  border: 1px solid var(--app-primary);
  border-radius: 6px;
  padding: 0.375rem 0.625rem;
  cursor: pointer;
  transition: all 0.15s;
}

.time-display:hover {
  background: var(--app-primary-bg);
  filter: brightness(1.1);
  border-color: var(--app-primary);
}

/* Tracking description */
.tracking-description {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  max-width: 200px;
  padding: 0.375rem 0.625rem;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--app-text-muted);
  font-size: 0.85rem;
  text-align: right;
  cursor: pointer;
  transition: all 0.15s;
}

.tracking-description:hover {
  background: var(--app-bg-tertiary);
  border-color: var(--app-border-color);
}

.tracking-description:hover .edit-icon {
  opacity: 1;
}

.description-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.edit-icon {
  font-size: 0.75rem;
  color: var(--app-text-muted);
  opacity: 0;
  transition: opacity 0.15s;
  flex-shrink: 0;
}

/* Track button */
.track-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 2px solid var(--app-text-muted);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.track-btn i {
  color: var(--app-text-muted);
  font-size: 0.9rem;
  transition: all 0.15s;
}

/* Enabled state - bright green */
.track-btn:not(:disabled):not(.tracking) {
  border-color: var(--app-primary);
}

.track-btn:not(:disabled):not(.tracking) i {
  color: var(--app-primary);
}

.track-btn:hover:not(:disabled) {
  background: var(--app-primary-bg);
  transform: scale(1.05);
}

.track-btn:disabled {
  cursor: not-allowed;
}

.track-btn.tracking {
  background: transparent;
  border: 2px solid var(--app-danger);
}

.track-btn.tracking i {
  color: var(--app-danger);
  font-size: 0.85rem;
}

.track-btn.tracking:hover {
  background: var(--app-danger-bg);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-content {
  position: relative;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 16px;
  width: 100%;
  max-width: 480px;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--app-bg-tertiary);
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.15s;
  z-index: 1;
}

.modal-close:hover {
  background: var(--app-danger-bg);
  color: var(--app-danger);
}

/* Modal transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}

/* Responsive */
@media (max-width: 1100px) {
  .entry-input {
    width: 260px;
  }
}

@media (max-width: 992px) {
  .entry-input {
    width: 220px;
  }
}

@media (max-width: 768px) {
  .time-tracker-header {
    gap: 0.5rem;
  }

  .entry-input {
    width: 180px;
    font-size: 0.85rem;
    padding: 0.5rem 0.75rem;
  }

  .track-btn {
    width: 28px;
    height: 28px;
  }

  .track-btn i {
    font-size: 0.8rem;
  }

  .time-display {
    font-size: 0.8rem;
    padding: 0.25rem 0.5rem;
  }
}

@media (max-width: 576px) {
  .entry-input {
    display: none;
  }

  .input-wrapper {
    display: none;
  }
}
</style>
