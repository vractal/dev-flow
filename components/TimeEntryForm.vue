<template>
  <div class="entry-form">
    <!-- Header with editable duration display -->
    <div class="form-header">
      <div class="duration-display" :class="{ editing: isEditingDuration }">
        <input
          v-if="isEditingDuration"
          ref="durationInputRef"
          v-model="durationInput"
          type="text"
          class="duration-input"
          placeholder="0h 0m"
          @blur="applyDuration"
          @keydown.enter="applyDuration"
          @keydown.escape="cancelDurationEdit"
        />
        <span v-else class="duration-value" @click="startEditDuration">{{
          formattedDuration
        }}</span>
        <span class="duration-label">duracao</span>
      </div>
    </div>

    <!-- Description with suggestions -->
    <div class="field description-field">
      <input
        ref="descriptionInput"
        v-model="form.description"
        type="text"
        class="description-input"
        placeholder="O que voce fez? (@projeto, #tag)"
        autofocus
        @input="onDescriptionInput"
        @keydown="handleDescriptionKeydown"
        @blur="hideSuggestionsDelayed"
      />
      <!-- Suggestions dropdown -->
      <div
        v-if="showSuggestions && filteredSuggestions.length"
        class="suggestions-dropdown"
      >
        <button
          v-for="(item, index) in filteredSuggestions"
          :key="item._id || item.name"
          :class="[
            'suggestion-item',
            { highlighted: index === highlightedIndex },
          ]"
          @mousedown.prevent="selectSuggestion(item)"
        >
          <span
            v-if="currentToken?.type === 'project'"
            class="project-dot"
            :style="{ background: item.color || '#02d35f' }"
          />
          <span v-else-if="currentToken?.type === 'card'" class="card-icon"
            >!</span
          >
          <span v-else class="tag-hash">#</span>
          <span class="suggestion-name">{{ item.name }}</span>
          <span v-if="item.projectName" class="suggestion-project-name"
            >({{ item.projectName }})</span
          >
        </button>
      </div>
    </div>

    <!-- Date and Time row -->
    <div class="time-row">
      <div class="time-field">
        <label>Data</label>
        <input v-model="dateValue" type="date" />
      </div>
      <div class="time-field">
        <label>Inicio</label>
        <input v-model="startTimeValue" type="time" />
      </div>
      <div class="time-field">
        <label>Fim</label>
        <input v-model="endTimeValue" type="time" />
      </div>
    </div>

    <!-- Project selector -->
    <div class="field">
      <label class="field-label">
        <span class="label-prefix">@</span> Projeto
      </label>
      <div class="select-container">
        <input
          v-model="projectSearch"
          type="text"
          class="select-input"
          placeholder="Selecionar projeto..."
          @focus="showProjectDropdown = true"
          @blur="handleProjectBlur"
        />
        <button
          v-if="form.projectId"
          class="clear-btn"
          type="button"
          @mousedown.prevent="clearProject"
        >
          <i class="pi pi-times" />
        </button>
        <div
          v-if="showProjectDropdown && filteredProjects.length"
          class="dropdown"
        >
          <button
            v-for="project in filteredProjects"
            :key="project._id"
            class="dropdown-item"
            @mousedown.prevent="selectProject(project)"
          >
            <span
              class="project-dot"
              :style="{ background: project.color || '#02d35f' }"
            />
            {{ project.name }}
          </button>
        </div>
      </div>
    </div>

    <!-- Card selector -->
    <div class="field">
      <label class="field-label">
        <span class="label-prefix card">!</span> Card
      </label>
      <div class="select-container">
        <input
          v-model="cardSearch"
          type="text"
          class="select-input"
          :placeholder="
            form.projectId
              ? 'Vincular card...'
              : 'Selecione um projeto primeiro'
          "
          :disabled="!form.projectId"
          @focus="showCardDropdown = true"
          @blur="handleCardBlur"
        />
        <button
          v-if="form.cardId"
          class="clear-btn"
          type="button"
          @mousedown.prevent="clearCard"
        >
          <i class="pi pi-times" />
        </button>
        <div v-if="showCardDropdown && filteredCards.length" class="dropdown">
          <button
            v-for="card in filteredCards"
            :key="card._id"
            class="dropdown-item"
            @mousedown.prevent="selectCard(card)"
          >
            {{ card.title }}
          </button>
        </div>
      </div>
    </div>

    <!-- Tags -->
    <div class="field">
      <label class="field-label">
        <span class="label-prefix tag">#</span> Tags
      </label>
      <div class="tags-container">
        <span v-for="(tag, i) in tagsArray" :key="i" class="tag-chip">
          {{ tag }}
          <button type="button" @click="removeTag(i)">
            <i class="pi pi-times" />
          </button>
        </span>
        <input
          v-model="tagInput"
          type="text"
          class="tag-input"
          placeholder="Adicionar tag..."
          @keydown.enter.prevent="addTag"
          @keydown.tab.prevent="addTag"
          @keydown.backspace="handleTagBackspace"
        />
      </div>
    </div>

    <!-- Actions -->
    <div class="form-actions">
      <button
        v-if="isEdit"
        type="button"
        class="btn-delete"
        @click="deleteEntry"
      >
        <i class="pi pi-trash" />
        Excluir
      </button>
      <button
        type="button"
        class="btn-save"
        :disabled="!isValid"
        @click="saveEntry"
      >
        <i class="pi pi-check" />
        Salvar
      </button>
    </div>
  </div>
</template>

<script setup>
import { useTimeStore } from '~/stores/time'
import { useMainStore } from '~/stores/main'

const props = defineProps({
  entry: { type: Object, default: null },
})

const emit = defineEmits(['saved', 'close'])

const { user } = useAuth()
const timeStore = useTimeStore()
const mainStore = useMainStore()

const form = ref({
  description: '',
  startTime: '',
  endTime: '',
  projectId: '',
  cardId: '',
  userId: '',
  _id: null,
})

const dateValue = ref('')
const startTimeValue = ref('')
const endTimeValue = ref('')
const projectSearch = ref('')
const cardSearch = ref('')
const tagInput = ref('')
const tagsArray = ref([])
const showProjectDropdown = ref(false)
const showCardDropdown = ref(false)
const isEditingDuration = ref(false)
const durationInput = ref('')
const durationInputRef = ref(null)
const descriptionInput = ref(null)
const showSuggestions = ref(false)
const highlightedIndex = ref(0)

const isEdit = computed(() => !!props.entry)

const projectsList = computed(() => mainStore.projects || [])
const cardsList = computed(() => {
  if (!form.value.projectId) return []
  return mainStore.cardsByProject(form.value.projectId)
})

const filteredProjects = computed(() => {
  const q = projectSearch.value.toLowerCase()
  return projectsList.value
    .filter((p) => p.name.toLowerCase().includes(q))
    .slice(0, 8)
})

const filteredCards = computed(() => {
  const q = cardSearch.value.toLowerCase()
  return cardsList.value
    .filter((c) => c.title.toLowerCase().includes(q))
    .slice(0, 8)
})

const isValid = computed(() => dateValue.value && startTimeValue.value)

// Token detection for suggestions
const currentToken = computed(() => {
  const input = descriptionInput.value
  if (!input) return null
  const pos = input.selectionStart || 0
  const text = form.value.description.slice(0, pos)

  // Find last @, # or ! before cursor
  const atIndex = text.lastIndexOf('@')
  const hashIndex = text.lastIndexOf('#')
  const exclaimIndex = text.lastIndexOf('!')

  const lastTrigger = Math.max(atIndex, hashIndex, exclaimIndex)

  if (lastTrigger === -1) return null

  const query = text.slice(lastTrigger + 1)
  if (query.includes(' ')) return null

  if (lastTrigger === atIndex) {
    return { type: 'project', query, startIndex: atIndex }
  } else if (lastTrigger === exclaimIndex) {
    return { type: 'card', query, startIndex: exclaimIndex }
  } else if (lastTrigger === hashIndex) {
    return { type: 'tag', query, startIndex: hashIndex }
  }
  return null
})

const allTags = computed(() => {
  const tags = new Set()
  const entries = timeStore.entries || []
  entries.forEach((e) => {
    if (e.tags) e.tags.forEach((t) => tags.add(t))
  })
  return Array.from(tags).map((name) => ({ name, _id: name }))
})

const filteredSuggestions = computed(() => {
  if (!currentToken.value) return []
  const q = currentToken.value.query.toLowerCase()

  if (currentToken.value.type === 'project') {
    return projectsList.value
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 6)
  } else if (currentToken.value.type === 'card') {
    // Filter cards, prefer cards from selected project if any
    const cards = form.value.projectId ? cardsList.value : mainStore.cards || []
    return cards
      .filter((c) => c.title.toLowerCase().includes(q))
      .map((c) => {
        let projectName = null
        if (!form.value.projectId && c.project) {
          const projectId = c.project._id || c.project
          const project = projectsList.value.find((p) => p._id === projectId)
          projectName = project ? project.name : null
        }
        return { ...c, name: c.title, projectName }
      })
      .slice(0, 6)
  } else {
    return allTags.value
      .filter((t) => t.name.toLowerCase().includes(q))
      .slice(0, 6)
  }
})

const formattedDuration = computed(() => {
  if (!startTimeValue.value || !endTimeValue.value) return '0h 0m'
  const [sh, sm] = startTimeValue.value.split(':').map(Number)
  const [eh, em] = endTimeValue.value.split(':').map(Number)
  let mins = eh * 60 + em - (sh * 60 + sm)
  if (mins < 0) mins += 24 * 60
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${h}h ${m}m`
})

watch(
  () => props.entry,
  (val) => {
    if (val) {
      form.value = {
        description: val.description || '',
        projectId: val.projectId?._id || val.projectId || '',
        cardId: val.cardId?._id || val.cardId || '',
        userId: val.userId?._id || val.userId || '',
        _id: val._id || null,
      }
      tagsArray.value = val.tags ? [...val.tags] : []

      if (val.startTime) {
        const start = new Date(val.startTime)
        dateValue.value = start.toISOString().split('T')[0]
        startTimeValue.value = start.toTimeString().slice(0, 5)
      }
      if (val.endTime) {
        const end = new Date(val.endTime)
        endTimeValue.value = end.toTimeString().slice(0, 5)
      }

      const proj = projectsList.value.find(
        (p) => p._id === form.value.projectId,
      )
      if (proj) projectSearch.value = proj.name

      const card = cardsList.value.find((c) => c._id === form.value.cardId)
      if (card) cardSearch.value = card.title
    }
  },
  { immediate: true },
)

function onDescriptionInput() {
  if (currentToken.value && filteredSuggestions.value.length) {
    showSuggestions.value = true
    highlightedIndex.value = 0
  } else {
    showSuggestions.value = false
  }
}

function handleDescriptionKeydown(e) {
  if (!showSuggestions.value || !filteredSuggestions.value.length) return

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    highlightedIndex.value =
      (highlightedIndex.value + 1) % filteredSuggestions.value.length
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    highlightedIndex.value =
      highlightedIndex.value > 0
        ? highlightedIndex.value - 1
        : filteredSuggestions.value.length - 1
  } else if (e.key === 'Enter' || e.key === 'Tab') {
    if (filteredSuggestions.value[highlightedIndex.value]) {
      e.preventDefault()
      selectSuggestion(filteredSuggestions.value[highlightedIndex.value])
    }
  } else if (e.key === 'Escape') {
    showSuggestions.value = false
  }
}

function selectSuggestion(item) {
  if (!currentToken.value) return

  const desc = form.value.description
  const before = desc.slice(0, currentToken.value.startIndex)
  const after = desc.slice(
    descriptionInput.value?.selectionStart || desc.length,
  )

  if (currentToken.value.type === 'project') {
    form.value.description = before + '@' + item.name + ' ' + after.trimStart()
    form.value.projectId = item._id
    projectSearch.value = item.name
    // Clear card when project changes
    form.value.cardId = ''
    cardSearch.value = ''
  } else if (currentToken.value.type === 'card') {
    form.value.description = before + '!' + item.name + ' ' + after.trimStart()
    form.value.cardId = item._id
    cardSearch.value = item.title || item.name
    // Auto-select project if card has one and no project selected
    const cardProjectId = item.project?._id || item.project
    if (cardProjectId && !form.value.projectId) {
      form.value.projectId = cardProjectId
      const project = projectsList.value.find((p) => p._id === cardProjectId)
      if (project) {
        projectSearch.value = project.name
      }
    }
  } else {
    form.value.description = before + '#' + item.name + ' ' + after.trimStart()
    if (!tagsArray.value.includes(item.name)) {
      tagsArray.value.push(item.name)
    }
  }

  showSuggestions.value = false
  nextTick(() => {
    descriptionInput.value?.focus()
  })
}

function hideSuggestionsDelayed() {
  setTimeout(() => {
    showSuggestions.value = false
  }, 150)
}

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

function selectProject(project) {
  form.value.projectId = project._id
  projectSearch.value = project.name
  showProjectDropdown.value = false
  form.value.cardId = ''
  cardSearch.value = ''
}

function clearProject() {
  form.value.projectId = ''
  projectSearch.value = ''
  form.value.cardId = ''
  cardSearch.value = ''
}

function selectCard(card) {
  form.value.cardId = card._id
  cardSearch.value = card.title
  showCardDropdown.value = false
}

function clearCard() {
  form.value.cardId = ''
  cardSearch.value = ''
}

function addTag() {
  const tag = tagInput.value.trim()
  if (tag && !tagsArray.value.includes(tag)) {
    tagsArray.value.push(tag)
  }
  tagInput.value = ''
}

function removeTag(index) {
  tagsArray.value.splice(index, 1)
}

function handleTagBackspace() {
  if (!tagInput.value && tagsArray.value.length) {
    tagsArray.value.pop()
  }
}

// Duration editing functions
function startEditDuration() {
  isEditingDuration.value = true
  durationInput.value = formattedDuration.value
  nextTick(() => {
    durationInputRef.value?.focus()
    durationInputRef.value?.select()
  })
}

function cancelDurationEdit() {
  isEditingDuration.value = false
  durationInput.value = ''
}

function applyDuration() {
  if (!durationInput.value.trim()) {
    cancelDurationEdit()
    return
  }

  // Parse duration input (supports formats: "2h 30m", "2h30m", "2:30", "150m", "2.5h")
  const input = durationInput.value.trim().toLowerCase()
  let totalMinutes = 0

  // Try "Xh Ym" or "XhYm" format
  const hhmm = input.match(/(\d+)\s*h\s*(\d*)\s*m?/)
  if (hhmm) {
    totalMinutes = parseInt(hhmm[1]) * 60 + (parseInt(hhmm[2]) || 0)
  } else {
    // Try "X:Y" format
    const colon = input.match(/(\d+):(\d+)/)
    if (colon) {
      totalMinutes = parseInt(colon[1]) * 60 + parseInt(colon[2])
    } else {
      // Try "Xm" format
      const mins = input.match(/(\d+)\s*m/)
      if (mins) {
        totalMinutes = parseInt(mins[1])
      } else {
        // Try "Xh" or "X.Yh" format
        const hours = input.match(/(\d+\.?\d*)\s*h/)
        if (hours) {
          totalMinutes = Math.round(parseFloat(hours[1]) * 60)
        } else {
          // Try just a number (assume minutes)
          const num = parseInt(input)
          if (!isNaN(num)) {
            totalMinutes = num
          }
        }
      }
    }
  }

  if (totalMinutes > 0 && startTimeValue.value) {
    // Keep start time locked, update end time
    const [sh, sm] = startTimeValue.value.split(':').map(Number)
    const newEndMinutes = sh * 60 + sm + totalMinutes
    const endHours = Math.floor(newEndMinutes / 60) % 24
    const endMins = newEndMinutes % 60
    endTimeValue.value = `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`
  }

  isEditingDuration.value = false
  durationInput.value = ''
}

async function saveEntry() {
  if (!isValid.value) return

  const startDateTime = new Date(`${dateValue.value}T${startTimeValue.value}`)
  const endDateTime = endTimeValue.value
    ? new Date(`${dateValue.value}T${endTimeValue.value}`)
    : null

  const payload = {
    description: form.value.description,
    tags: [...tagsArray.value],
    startTime: startDateTime.toISOString(),
    endTime: endDateTime ? endDateTime.toISOString() : null,
    projectId: form.value.projectId || null,
    cardId: form.value.cardId || null,
    organizationId: mainStore.organization?._id || null,
    userId: form.value.userId || user.value?._id || null,
  }

  if (form.value._id) {
    await timeStore.updateEntry({ ...payload, _id: form.value._id })
  } else {
    await timeStore.createEntry(payload)
  }

  const orgId = mainStore.organization?._id
  if (orgId) {
    await timeStore.fetchEntries({ organizationId: orgId })
  }
  emit('saved')
}

async function deleteEntry() {
  if (!form.value._id) return
  if (!confirm('Excluir esta entrada?')) return
  await timeStore.deleteEntry(form.value._id)
  const orgId = mainStore.organization?._id
  if (orgId) {
    await timeStore.fetchEntries({ organizationId: orgId })
  }
  emit('close')
}

onMounted(async () => {
  await mainStore.loadProjects()
  await mainStore.loadCards()
})
</script>

<style scoped>
.entry-form {
  padding: 24px;
}

.form-header {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--app-border-color);
}

.duration-display {
  text-align: center;
  position: relative;
}

.duration-display::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 60%;
  height: 2px;
  background: var(--app-primary-bg);
  border-radius: 1px;
  transition: all 0.2s;
}

.duration-display:hover::after {
  width: 80%;
  background: var(--app-primary);
}

.duration-display.editing::after {
  width: 90%;
  background: var(--app-primary);
}

.duration-value {
  display: block;
  font-size: 2.5rem;
  font-weight: 600;
  font-family: 'Monaco', monospace;
  color: var(--app-primary);
  letter-spacing: -1px;
  cursor: pointer;
  transition: opacity 0.15s;
}

.duration-value:hover {
  opacity: 0.8;
}

.duration-input {
  display: block;
  width: 100%;
  font-size: 2.5rem;
  font-weight: 600;
  font-family: 'Monaco', monospace;
  color: var(--app-primary);
  letter-spacing: -1px;
  text-align: center;
  background: transparent;
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  padding: 0;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}

.duration-input:focus {
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
}

.duration-input::placeholder {
  color: var(--app-primary);
}

.duration-label {
  display: block;
  font-size: 0.7rem;
  color: #6e7681;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 4px;
}

.field {
  margin-bottom: 16px;
}

.description-input {
  width: 100%;
  padding: 14px 16px;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 10px;
  color: var(--app-text-secondary);
  font-size: 1rem;
  transition: border-color 0.15s;
}

.description-input:focus {
  outline: none;
  border-color: var(--app-primary);
}

.description-input::placeholder {
  color: #6e7681;
}

.description-field {
  position: relative;
}

.suggestions-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  margin-top: 4px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  z-index: 100;
  overflow: hidden;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 14px;
  background: transparent;
  border: none;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
  transition: background 0.1s;
}

.suggestion-item:hover,
.suggestion-item.highlighted {
  background: var(--app-bg-tertiary);
}

.suggestion-item .project-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.suggestion-item .tag-hash {
  color: var(--app-primary);
  font-weight: 600;
}

.suggestion-item .card-icon {
  color: var(--app-info);
  font-weight: 600;
}

.suggestion-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.suggestion-project-name {
  color: var(--app-text-muted);
  font-size: 0.8rem;
  margin-left: auto;
  flex-shrink: 0;
}

.time-row {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
}

.time-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.time-field label {
  font-size: 0.7rem;
  color: var(--app-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.time-field input {
  padding: 10px 12px;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
}

.time-field input:focus {
  outline: none;
  border-color: var(--app-primary);
}

.field-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--app-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.label-prefix {
  font-weight: 700;
  color: var(--app-primary);
}

.label-prefix.card {
  color: var(--app-info);
}

.label-prefix.tag {
  color: var(--app-text-muted);
}

.select-container {
  position: relative;
}

.select-input {
  width: 100%;
  padding: 10px 36px 10px 12px;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
}

.select-input:focus {
  outline: none;
  border-color: var(--app-primary);
}

.select-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.select-input::placeholder {
  color: #6e7681;
}

.clear-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: #6e7681;
  cursor: pointer;
  border-radius: 4px;
}

.clear-btn:hover {
  color: var(--app-danger);
  background: rgba(248, 81, 73, 0.1);
}

.dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: none;
  border: none;
  border-bottom: 1px solid var(--app-border-color);
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
}

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown-item:hover {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.project-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 12px;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  min-height: 42px;
  align-items: center;
}

.tags-container:focus-within {
  border-color: var(--app-primary);
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: var(--app-primary-bg);
  color: var(--app-primary);
  border-radius: 4px;
  font-size: 0.8rem;
}

.tag-chip button {
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 0;
  opacity: 0.7;
}

.tag-chip button:hover {
  opacity: 1;
}

.tag-input {
  flex: 1;
  min-width: 80px;
  background: none;
  border: none;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  outline: none;
}

.tag-input::placeholder {
  color: #6e7681;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--app-border-color);
}

.btn-save,
.btn-delete {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-save {
  background: var(--app-primary);
  color: var(--app-text-inverse);
}

.btn-save:hover:not(:disabled) {
  background: var(--app-primary-hover);
}

.btn-save:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-delete {
  background: none;
  border: 1px solid var(--app-border-color);
  color: var(--app-text-muted);
}

.btn-delete:hover {
  border-color: var(--app-danger);
  color: var(--app-danger);
  background: rgba(248, 81, 73, 0.1);
}

/* Scrollbar */
.dropdown::-webkit-scrollbar {
  width: 6px;
}

.dropdown::-webkit-scrollbar-track {
  background: transparent;
}

.dropdown::-webkit-scrollbar-thumb {
  background: var(--app-bg-tertiary);
  border-radius: 3px;
}

@media (max-width: 480px) {
  .entry-form {
    padding: 16px;
  }

  .time-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .duration-value {
    font-size: 2rem;
  }
}
</style>
