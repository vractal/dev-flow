<template>
  <div class="card-form-wrapper">
    <form ref="formRef" @submit.prevent="save" class="card-form">
    <!-- Project selection (autocomplete style) -->
    <div v-if="!project && !selectedProject" class="project-selector">
      <label class="selector-label">
        <span class="label-icon">@</span>
        <span>Projeto</span>
      </label>
      <div class="autocomplete-container">
        <input
          ref="projectInput"
          v-model="projectSearchQuery"
          type="text"
          class="autocomplete-input"
          placeholder="Selecionar projeto..."
          @focus="showProjectDropdown = true"
          @blur="handleProjectBlur"
        />
        <div
          v-if="showProjectDropdown && filteredProjects.length"
          class="autocomplete-dropdown"
        >
          <div
            v-for="p in filteredProjects"
            :key="p._id"
            class="autocomplete-item"
            @mousedown.prevent="selectProject(p)"
          >
            <span
              class="project-dot"
              :style="{ backgroundColor: p.color || '#02d35f' }"
            />
            {{ p.name }}
          </div>
        </div>
      </div>
    </div>

    <template v-if="form.project || project">
      <div class="form-layout">
        <!-- Left Panel -->
        <div class="panel-left">
          <input
            ref="titleInput"
            v-model="form.title"
            type="text"
            class="title-input"
            placeholder="Titulo do card"
            required
          />

          <div class="field">
            <div class="field-header">
              <label>Descricao</label>
              <div v-if="form.note && form.note !== '__LARGE_NOTE__'" class="field-actions">
                <button
                  type="button"
                  class="preview-toggle"
                  @click="showNotePreview = !showNotePreview"
                >
                  <i :class="showNotePreview ? 'pi pi-code' : 'pi pi-pencil'" />
                  {{ showNotePreview ? 'Original' : 'Editar' }}
                </button>
              </div>
            </div>
            <div v-if="form.note === '__LARGE_NOTE__'" class="large-note-warning">
              <i class="pi pi-exclamation-triangle" />
              Conteudo muito grande para exibir. Edite no app antigo ou limpe o campo.
            </div>
            <textarea
              v-else-if="!showNotePreview"
              ref="noteTextarea"
              v-model="form.note"
              rows="4"
              placeholder="Adicione uma descricao... (suporta Markdown)"
              @blur="form.note ? showNotePreview = true : null"
            />
            <div
              v-else-if="form.note"
              class="markdown-preview clickable"
              v-html="renderedNote"
              @click="showNotePreview = false; $nextTick(() => $refs.noteTextarea?.focus())"
            />
            <div
              v-else
              class="markdown-preview empty clickable"
              @click="showNotePreview = false; $nextTick(() => $refs.noteTextarea?.focus())"
            >
              <span class="placeholder">Clique para adicionar descricao...</span>
            </div>
          </div>

          <div v-if="form.status !== 'backlog'" class="field">
            <div class="field-header">
              <label>Instrucoes de Teste</label>
              <div v-if="form.test_instructions && form.test_instructions !== '__LARGE_NOTE__'" class="field-actions">
                <button
                  type="button"
                  class="preview-toggle"
                  @click="showTestPreview = !showTestPreview"
                >
                  <i :class="showTestPreview ? 'pi pi-code' : 'pi pi-pencil'" />
                  {{ showTestPreview ? 'Original' : 'Editar' }}
                </button>
              </div>
            </div>
            <div v-if="form.test_instructions === '__LARGE_NOTE__'" class="large-note-warning">
              <i class="pi pi-exclamation-triangle" />
              Conteudo muito grande para exibir.
            </div>
            <textarea
              v-else-if="!showTestPreview"
              ref="testTextarea"
              v-model="form.test_instructions"
              rows="3"
              placeholder="Como testar... (suporta Markdown)"
              @blur="form.test_instructions ? showTestPreview = true : null"
            />
            <div
              v-else-if="form.test_instructions"
              class="markdown-preview clickable"
              v-html="renderedTestInstructions"
              @click="showTestPreview = false; $nextTick(() => $refs.testTextarea?.focus())"
            />
            <div
              v-else
              class="markdown-preview empty clickable"
              @click="showTestPreview = false; $nextTick(() => $refs.testTextarea?.focus())"
            >
              <span class="placeholder">Clique para adicionar instrucoes...</span>
            </div>
          </div>

          <div class="field">
            <label>Anexos</label>
            <div class="attachments">
              <Upload
                v-model="form.documents"
                type="documents"
                :edit-title="true"
                :multiple="true"
              />
              <Upload v-model="form.images" type="images" :multiple="true" />
            </div>
          </div>

          <div class="meta-field">
            <label>Membros</label>
            <div class="members">
              <div
                v-for="member in members"
                :key="member._id"
                class="member"
                :class="{ active: form.members.includes(member._id) }"
                @click="toggleMember(member._id)"
              >
                <AppAvatar
                  :name="member.name"
                  :src="member.avatarUrl"
                  size="26px"
                />
                <span>{{ member.name?.split(' ')[0] }}</span>
              </div>
            </div>
          </div>

          <div v-if="edit?.timeEntries?.length" class="field">
            <TimeEntriesPanel :card-id="edit._id" :entries="edit.timeEntries" />
          </div>
        </div>

        <!-- Right Panel -->
        <div class="panel-right">
          <div class="meta-field">
            <label>Status</label>
            <select v-model="form.status">
              <option v-for="s in statusList" :key="s.id" :value="s.id">
                {{ s.name }}
              </option>
            </select>
          </div>

          <div class="meta-field">
            <label>Datas</label>
            <div class="dates-row">
              <div class="date-item">
                <span>Prevista</span>
                <input v-model="form.due_date" type="date" />
              </div>
              <div class="date-item">
                <span>Inicio</span>
                <input v-model="form.start_date" type="date" />
              </div>
              <div class="date-item">
                <span>Producao</span>
                <input v-model="form.end_date" type="date" />
              </div>
            </div>
          </div>

          <div class="meta-field">
            <label>Tempo</label>
            <div class="time-cards">
              <div class="time-card">
                <div class="time-card-icon estimate">
                  <i class="pi pi-clock" />
                </div>
                <div class="time-card-content">
                  <span class="time-card-label">Estimado</span>
                  <div class="time-card-value">
                    <input v-model="form.time_estimate" type="number" step="0.5" placeholder="0" />
                    <span class="time-unit">h</span>
                  </div>
                </div>
              </div>
              <div class="time-card">
                <div class="time-card-icon spent">
                  <i class="pi pi-stopwatch" />
                </div>
                <div class="time-card-content">
                  <span class="time-card-label">Gasto</span>
                  <div class="time-card-value">
                    <input v-model="form.time_spent" type="number" step="0.5" placeholder="0" />
                    <span class="time-unit">h</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="combinedTags.length" class="meta-field">
            <label>Tags</label>
            <div class="tags">
              <span
                v-for="tag in combinedTags"
                :key="tag"
                class="tag"
                :class="{ active: form.tags.includes(tag) }"
                @click="toggleTag(tag)"
              >{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="form-footer">
        <div class="footer-left">
          <div class="toggle-field">
            <span>Timeline</span>
            <button
              type="button"
              class="toggle"
              :class="{ active: form.timeline }"
              @click="form.timeline = !form.timeline"
            >
              <i :class="form.timeline ? 'pi pi-check' : 'pi pi-circle'" />
              {{ form.timeline ? 'Sim' : 'Nao' }}
            </button>
          </div>
          <div v-if="form.status === 'backlog'" class="toggle-field">
            <span>Revisado</span>
            <button
              type="button"
              class="toggle"
              :class="{ active: form.reviewed }"
              @click="form.reviewed = !form.reviewed"
            >
              <i :class="form.reviewed ? 'pi pi-check' : 'pi pi-circle'" />
              {{ form.reviewed ? 'Sim' : 'Nao' }}
            </button>
          </div>
        </div>
        <div class="footer-right">
          <button v-if="edit" type="button" class="btn-archive" title="Arquivar" @click="archiveCard">
            <i class="pi pi-inbox" />
          </button>
          <button
            v-if="hasChanges"
            type="button"
            class="btn-back"
            title="Fechar sem salvar"
            @click="$emit('cancel')"
          >
            <i class="pi pi-arrow-left" />
          </button>
          <button type="submit" class="btn-save">Salvar</button>
        </div>
      </div>
    </template>
    </form>
  </div>
</template>

<script setup lang="ts">
import { useMainStore } from '~/stores/main'
import columns from '~/content/columns.json'
import { marked } from 'marked'

// Configure marked to render markdown + HTML
marked.setOptions({
  breaks: true,    // Convert \n to <br>
  gfm: true,       // GitHub Flavored Markdown
  async: false,    // Sync rendering
})

const props = defineProps({
  project: { type: Object, default: null },
  edit: { type: Object, default: null },
})

const emit = defineEmits(['change', 'cancel'])
const { user, getAuthHeader } = useAuth()
const mainStore = useMainStore()
const formRef = ref(null)
const titleInput = ref(null)
const projectInput = ref(null)
const noteTextarea = ref(null)
const testTextarea = ref(null)
const showProjectDropdown = ref(false)
const projectSearchQuery = ref('')
const hasChanges = ref(false)
const initialFormState = ref(null)
const showNotePreview = ref(true)
const showTestPreview = ref(true)

const form = ref({
  project: props.project?._id || null,
  title: '',
  note: '',
  test_instructions: '',
  status: 'backlog',
  reviewed: false,
  members: [],
  due_date: null,
  start_date: null,
  end_date: null,
  time_estimate: null,
  time_spent: null,
  tags: [],
  timeline: false,
  documents: [],
  images: [],
})

const projects = computed(() => mainStore.projects || [])
const members = computed(() => mainStore.organization?.members || [])

const filteredProjects = computed(() => {
  const query = projectSearchQuery.value.toLowerCase().trim()
  return projects.value
    .filter((p) => !query || p.name.toLowerCase().includes(query))
    .slice(0, 10)
})

const selectedProject = computed(() => {
  if (props.project) return props.project
  if (!form.value.project) return null
  return projects.value.find((p) => p._id === form.value.project)
})
const statusList = computed(() => {
  const list = []
  Object.keys(columns).forEach((cid) => {
    columns[cid].status.forEach((s) => list.push(s))
  })
  return list
})
const combinedTags = computed(() => {
  const projectTags = props.project?.tags || []
  return [...new Set([...projectTags, ...form.value.tags])]
})

// Render markdown + HTML to final HTML
const renderedNote = computed(() => {
  if (!form.value.note || form.value.note === '__LARGE_NOTE__') return ''
  try {
    return marked.parse(form.value.note) as string
  } catch {
    return form.value.note
  }
})

const renderedTestInstructions = computed(() => {
  if (!form.value.test_instructions || form.value.test_instructions === '__LARGE_NOTE__') return ''
  try {
    return marked.parse(form.value.test_instructions) as string
  } catch {
    return form.value.test_instructions
  }
})

function toggleMember(id) {
  const idx = form.value.members.indexOf(id)
  if (idx === -1) form.value.members.push(id)
  else form.value.members.splice(idx, 1)
}

function toggleTag(tag) {
  const idx = form.value.tags.indexOf(tag)
  if (idx === -1) form.value.tags.push(tag)
  else form.value.tags.splice(idx, 1)
}

function handleProjectBlur() {
  setTimeout(() => {
    showProjectDropdown.value = false
  }, 150)
}

function selectProject(p) {
  form.value.project = p._id
  projectSearchQuery.value = ''
  showProjectDropdown.value = false
}

function clearProject() {
  form.value.project = null
  projectSearchQuery.value = ''
}

function autoResize(e) {
  e.target.style.height = 'auto'
  e.target.style.height = e.target.scrollHeight + 'px'
}

async function save() {
  if (form.value.status === 'developing' && !form.value.start_date) {
    form.value.start_date = new Date().toISOString().split('T')[0]
  }
  if (form.value.status === 'published' && !form.value.end_date) {
    form.value.end_date = new Date().toISOString().split('T')[0]
  }

  const body = { ...form.value, organization: mainStore.organization?._id }

  try {
    const url = props.edit ? `/api/cards/${props.edit._id}` : '/api/cards'
    const method = props.edit ? 'PUT' : 'POST'
    const card = await $fetch(url, { method, headers: getAuthHeader(), body })
    emit('change', card)
  } catch (e) {
    console.error('Error saving:', e)
  }
}

async function archiveCard() {
  if (!confirm('Arquivar este cartao?')) return
  try {
    await $fetch(`/api/cards/${props.edit._id}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: { archived: true },
    })
    emit('change', null)
  } catch (e) {
    console.error('Error archiving:', e)
  }
}

// Watch for form changes
watch(form, () => {
  if (initialFormState.value) {
    hasChanges.value = JSON.stringify(form.value) !== JSON.stringify(initialFormState.value)
  }
}, { deep: true })

onMounted(() => {
  if (props.edit) {
    form.value = {
      project:
        props.edit.project?._id || props.edit.project || props.project?._id,
      title: props.edit.title || '',
      note: props.edit.note || '',
      test_instructions: props.edit.test_instructions || '',
      status: props.edit.status || 'backlog',
      reviewed: props.edit.reviewed || false,
      members: (props.edit.members || []).map((m) => m._id || m),
      due_date: props.edit.due_date?.split('T')[0] || null,
      start_date: props.edit.start_date?.split('T')[0] || null,
      end_date: props.edit.end_date?.split('T')[0] || null,
      time_estimate: props.edit.time_estimate || null,
      time_spent: props.edit.time_spent || null,
      tags: props.edit.tags || [],
      timeline: props.edit.timeline || false,
      documents: props.edit.documents || [],
      images: props.edit.images || [],
    }
  } else if (user.value) {
    form.value.members = [user.value._id]
  }
  // Store initial state for change detection
  nextTick(() => {
    initialFormState.value = JSON.parse(JSON.stringify(form.value))
    titleInput.value?.focus()
  })
})

// Expose methods and state for parent components
defineExpose({
  save,
  hasChanges,
  selectedProject,
  clearProject,
})
</script>

<style scoped>
/* Wrapper to position the floating badge */
.card-form-wrapper {
  position: relative;
}

.card-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  position: relative;
}

/* Project selector (autocomplete style) */
.project-selector {
  max-width: 280px;
}

.selector-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--app-text-muted);
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.selector-label .label-icon {
  font-weight: 700;
  color: var(--app-primary);
  width: 12px;
  text-align: center;
}

.autocomplete-container {
  position: relative;
}

.autocomplete-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  transition: border-color 0.15s;
}

.autocomplete-input:focus {
  outline: none;
  border-color: var(--app-primary);
}

.autocomplete-input::placeholder {
  color: #6e7681;
}

.autocomplete-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
  margin-top: 4px;
}

.autocomplete-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  cursor: pointer;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  border-bottom: 1px solid var(--app-border-color);
  transition: background 0.1s;
}

.autocomplete-item:last-child {
  border-bottom: none;
}

.autocomplete-item:hover {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.project-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* Layout */
.form-layout {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 2.5rem;
}

/* Left Panel */
.panel-left {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.title-input {
  width: 100%;
  padding: 0 0 0.5rem 0;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  border-radius: 0;
  color: var(--app-text-primary);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.4;
  box-shadow: none;
  transition: border-color 0.15s;
}

.title-input:hover,
.title-input:focus {
  outline: none;
  box-shadow: none;
  border-bottom-color: var(--app-primary);
}
.title-input::placeholder {
  color: #484f58;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.field-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.field-header > label {
  color: var(--app-text-muted);
  font-size: 0.8rem;
  font-weight: 500;
}

.field > label {
  color: var(--app-text-muted);
  font-size: 0.8rem;
  font-weight: 500;
}

.field-actions {
  display: flex;
  gap: 0.5rem;
}

.preview-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.5rem;
  background: transparent;
  border: 1px solid var(--app-border-color);
  border-radius: 4px;
  color: var(--app-text-muted);
  font-size: 0.7rem;
  cursor: pointer;
  transition: all 0.15s;
}

.preview-toggle:hover:not(:disabled) {
  border-color: var(--app-primary);
  color: var(--app-primary);
}

.preview-toggle.active {
  background: var(--app-primary-bg);
  border-color: var(--app-primary);
  color: var(--app-primary);
}

.preview-toggle:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.preview-toggle i {
  font-size: 0.7rem;
}

.large-note-warning {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: rgba(227, 179, 65, 0.1);
  border: 1px solid var(--app-warning);
  border-radius: 8px;
  color: var(--app-warning);
  font-size: 0.85rem;
}

.large-note-warning i {
  font-size: 1rem;
}

.markdown-preview {
  min-height: 100px;
  padding: 0.875rem 1rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  line-height: 1.6;
  overflow-y: auto;
  max-height: 300px;
}

.markdown-preview :deep(h1),
.markdown-preview :deep(h2),
.markdown-preview :deep(h3),
.markdown-preview :deep(h4) {
  color: var(--app-text-primary);
  margin: 0.5em 0;
}

.markdown-preview :deep(h1) { font-size: 1.4em; }
.markdown-preview :deep(h2) { font-size: 1.2em; }
.markdown-preview :deep(h3) { font-size: 1.1em; }

.markdown-preview :deep(p) {
  margin: 0.5em 0;
}

.markdown-preview :deep(ul),
.markdown-preview :deep(ol) {
  margin: 0.5em 0;
  padding-left: 1.5em;
}

.markdown-preview :deep(li) {
  margin: 0.25em 0;
}

.markdown-preview :deep(code) {
  background: var(--app-bg-tertiary);
  padding: 0.15em 0.4em;
  border-radius: 4px;
  font-size: 0.9em;
  font-family: monospace;
}

.markdown-preview :deep(pre) {
  background: var(--app-bg-tertiary);
  padding: 0.75em 1em;
  border-radius: 6px;
  overflow-x: auto;
  margin: 0.5em 0;
}

.markdown-preview :deep(pre code) {
  background: transparent;
  padding: 0;
}

.markdown-preview :deep(blockquote) {
  border-left: 3px solid var(--app-primary);
  margin: 0.5em 0;
  padding-left: 1em;
  color: var(--app-text-muted);
}

.markdown-preview :deep(a) {
  color: var(--app-primary);
  text-decoration: none;
}

.markdown-preview :deep(a:hover) {
  text-decoration: underline;
}

.markdown-preview :deep(strong) {
  color: var(--app-text-primary);
}

.markdown-preview :deep(hr) {
  border: none;
  border-top: 1px solid var(--app-border-color);
  margin: 1em 0;
}

.markdown-preview :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 0.5em 0;
}

.markdown-preview :deep(th),
.markdown-preview :deep(td) {
  border: 1px solid var(--app-border-color);
  padding: 0.5em;
  text-align: left;
}

.markdown-preview :deep(th) {
  background: var(--app-bg-tertiary);
}

.markdown-preview :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
}

.markdown-preview.clickable {
  cursor: text;
  transition: border-color 0.15s, background 0.15s;
}

.markdown-preview.clickable:hover {
  border-color: var(--app-primary);
  background: var(--app-bg-secondary);
}

.markdown-preview.empty {
  min-height: 60px;
  display: flex;
  align-items: center;
}

.markdown-preview .placeholder {
  color: #484f58;
  font-style: italic;
}

.field textarea {
  width: 100%;
  padding: 0.875rem 1rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  line-height: 1.6;
  resize: vertical;
}

.field textarea:focus {
  outline: none;
  border-color: var(--app-primary);
}

.field textarea::placeholder {
  color: #484f58;
}

.attachments {
  display: flex;
  gap: 1rem;
}

.attachments > * {
  flex: 1;
}

/* Right Panel */
.panel-right {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.meta-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.meta-field > label {
  color: #6e7681;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.meta-field select,
.meta-field input[type='date'] {
  width: 100%;
  padding: 0.5rem 0.75rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.85rem;
}

.meta-field select:focus,
.meta-field input:focus {
  outline: none;
  border-color: var(--app-primary);
}

/* Toggle */
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-muted);
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.15s;
  width: fit-content;
}

.toggle:hover {
  border-color: #484f58;
  color: var(--app-text-secondary);
}

.toggle.active {
  background: var(--app-primary-bg);
  border-color: var(--app-primary);
  color: var(--app-primary);
}

.toggle i {
  font-size: 0.8rem;
}

/* Members */
.members {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.member {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.6rem 0.3rem 0.3rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 20px;
  color: var(--app-text-muted);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.15s;
}

.member:hover {
  border-color: #484f58;
  color: var(--app-text-secondary);
}

.member.active {
  background: var(--app-primary-bg);
  border-color: var(--app-primary);
  color: var(--app-primary);
}

/* Dates Row */
.dates-row {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.date-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.date-item span {
  width: 60px;
  color: #6e7681;
  font-size: 0.75rem;
  flex-shrink: 0;
}

.date-item input {
  flex: 1;
  padding: 0.4rem 0.5rem;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 4px;
  color: var(--app-text-secondary);
  font-size: 0.8rem;
}

.date-item input:focus {
  outline: none;
  border-color: var(--app-primary);
}

/* Time Cards */
.time-cards {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.time-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  transition: border-color 0.15s;
}

.time-card:hover {
  border-color: #484f58;
}

.time-card-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  flex-shrink: 0;
}

.time-card-icon.estimate {
  background: rgba(56, 139, 253, 0.15);
  color: #388bfd;
}

.time-card-icon.spent {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.time-card-icon i {
  font-size: 0.9rem;
}

.time-card-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.time-card-label {
  color: var(--app-text-muted);
  font-size: 0.8rem;
}

.time-card-value {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.time-card-value input {
  width: 56px;
  padding: 0.375rem 0.5rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-primary);
  font-size: 0.9rem;
  font-weight: 500;
  text-align: center;
}

.time-card-value input:focus {
  outline: none;
  border-color: var(--app-primary);
}

.time-card-value input::placeholder {
  color: #484f58;
}

/* Hide number input arrows */
.time-card-value input[type='number'] {
  -moz-appearance: textfield;
}

.time-card-value input[type='number']::-webkit-outer-spin-button,
.time-card-value input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.time-unit {
  color: #6e7681;
  font-size: 0.8rem;
  font-weight: 500;
}

/* Tags */
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.tag {
  padding: 0.3rem 0.6rem;
  background: var(--app-bg-tertiary);
  border-radius: 4px;
  color: var(--app-text-muted);
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.15s;
}

.tag:hover {
  background: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.tag.active {
  background: var(--app-primary);
  color: var(--app-text-inverse);
}

/* Footer */
.form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--app-border-color);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.toggle-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toggle-field > span {
  color: #6e7681;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.btn-archive {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-muted);
  cursor: pointer;
  transition: all 0.15s;
}

.btn-archive:hover {
  border-color: var(--app-warning);
  color: var(--app-warning);
  background: rgba(227, 179, 65, 0.1);
}

.btn-back {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-muted);
  cursor: pointer;
  transition: all 0.15s;
}

.btn-back:hover {
  border-color: #484f58;
  color: var(--app-text-secondary);
}

.btn-save {
  padding: 0.65rem 1.75rem;
  background: var(--app-primary);
  border: none;
  border-radius: 8px;
  color: var(--app-text-inverse);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-save:hover {
  background: var(--app-primary-hover);
}

/* Responsive */
@media (max-width: 768px) {
  .form-layout {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .panel-right {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }

  .attachments {
    flex-direction: column;
  }
}

@media (max-width: 500px) {
  .panel-right {
    grid-template-columns: 1fr;
  }

  .form-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .footer-left {
    justify-content: flex-start;
  }

  .footer-right {
    justify-content: flex-end;
  }
}
</style>
