<template>
  <div :class="['wiki-page', { docked: isWikiSidebarDocked }]">
    <WikiSidebar />
    <div class="wiki-content">
      <div v-if="loading" class="loading-state">
        <i class="pi pi-spin pi-spinner" />
      </div>

      <div v-else-if="note" class="note-editor">
        <!-- Note header -->
        <div class="note-header">
          <div class="breadcrumb" v-if="breadcrumb.length">
            <NuxtLink to="/wiki" class="breadcrumb-item">
              <i class="pi pi-home" />
            </NuxtLink>
            <template v-for="folder in breadcrumb" :key="folder.id">
              <i class="pi pi-chevron-right breadcrumb-sep" />
              <span class="breadcrumb-item">{{ folder.name }}</span>
            </template>
          </div>

          <div class="note-title-row">
            <button class="icon-btn" @click="showIconPicker = true">
              <i :class="note.icon || 'pi pi-file'" />
            </button>
            <input
              v-model="noteTitle"
              type="text"
              class="title-input"
              placeholder="Sem titulo"
              @input="debouncedSave"
            />
            <div class="title-actions">
              <span class="note-type-indicator">
                <i :class="note.type === 'page' ? 'pi pi-th-large' : 'pi pi-file-edit'" />
                {{ note.type === 'page' ? 'Pagina' : 'Markdown' }}
              </span>
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                @click="confirmDelete"
              />
            </div>
          </div>
        </div>

        <!-- Markdown editor -->
        <div v-if="note.type !== 'page'" class="markdown-editor">
          <div class="editor-toolbar">
            <button class="toolbar-btn" title="Negrito" @click="insertFormat('**', '**')">
              <i class="pi pi-bold" />
            </button>
            <button class="toolbar-btn" title="Italico" @click="insertFormat('*', '*')">
              <i class="pi pi-italic" />
            </button>
            <button class="toolbar-btn" title="Codigo" @click="insertFormat('`', '`')">
              <i class="pi pi-code" />
            </button>
            <span class="toolbar-sep" />
            <button class="toolbar-btn" title="Titulo 1" @click="insertLine('# ')">
              H1
            </button>
            <button class="toolbar-btn" title="Titulo 2" @click="insertLine('## ')">
              H2
            </button>
            <button class="toolbar-btn" title="Titulo 3" @click="insertLine('### ')">
              H3
            </button>
            <span class="toolbar-sep" />
            <button class="toolbar-btn" title="Lista" @click="insertLine('- ')">
              <i class="pi pi-list" />
            </button>
            <button class="toolbar-btn" title="Lista numerada" @click="insertLine('1. ')">
              <i class="pi pi-sort-numeric-up" />
            </button>
            <button class="toolbar-btn" title="Citacao" @click="insertLine('> ')">
              <i class="pi pi-comment" />
            </button>
            <span class="toolbar-sep" />
            <button class="toolbar-btn" title="Link" @click="insertLink">
              <i class="pi pi-link" />
            </button>
            <span class="toolbar-spacer" />
            <button
              :class="['toolbar-btn', { active: showPreview }]"
              title="Visualizar"
              @click="showPreview = !showPreview"
            >
              <i class="pi pi-eye" />
            </button>
          </div>

          <div class="editor-container">
            <textarea
              ref="textareaRef"
              v-model="noteContent"
              class="markdown-textarea"
              placeholder="Comece a escrever..."
              @input="debouncedSave"
            />
            <div v-if="showPreview" class="markdown-preview" v-html="renderedMarkdown" />
          </div>
        </div>

        <!-- Block editor -->
        <div v-else-if="note.type === 'page'" class="block-editor">
          <BlockEditor
            v-model="noteBlocks"
            @update:model-value="debouncedSave"
          />
        </div>

        <!-- Save status -->
        <div class="save-status" :class="{ visible: saveStatus }">
          <i :class="saveStatus === 'saving' ? 'pi pi-spin pi-spinner' : 'pi pi-check'" />
          {{ saveStatus === 'saving' ? 'Salvando...' : 'Salvo' }}
        </div>
      </div>

      <div v-else class="not-found">
        <i class="pi pi-exclamation-circle" />
        <h3>Nota nao encontrada</h3>
        <NuxtLink to="/wiki">Voltar ao Wiki</NuxtLink>
      </div>
    </div>

    <!-- Delete confirmation -->
    <Dialog
      v-model:visible="showDeleteDialog"
      modal
      header="Excluir Nota"
      :style="{ width: '400px' }"
      class="dark-dialog"
    >
      <p>Tem certeza que deseja excluir esta nota? Esta acao nao pode ser desfeita.</p>
      <template #footer>
        <Button label="Cancelar" text @click="showDeleteDialog = false" />
        <Button label="Excluir" severity="danger" @click="deleteNote" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { useWikiStore, type IBlock } from '~/stores/wiki'
import { useMainStore } from '~/stores/main'
import { marked } from 'marked'
import { useDebounceFn } from '@vueuse/core'

const route = useRoute()
const router = useRouter()
const wikiStore = useWikiStore()
const mainStore = useMainStore()
const { isWikiSidebarDocked } = useUserPreferences()

const loading = ref(true)
const showPreview = ref(false)
const showDeleteDialog = ref(false)
const showIconPicker = ref(false)
const saveStatus = ref<'saving' | 'saved' | null>(null)
const textareaRef = ref<HTMLTextAreaElement>()

const noteTitle = ref('')
const noteContent = ref('')
const noteBlocks = ref<IBlock[]>([])
const noteData = ref<any>(null)

const noteId = computed(() => route.params.id as string)
const activeOrgId = computed(() => mainStore.organization?._id)

// Use local noteData instead of store for more reliable reactivity
const note = computed(() => noteData.value)

const breadcrumb = computed(() => {
  if (!note.value?.folder) return []
  return wikiStore.folderPath(note.value.folder)
})

const renderedMarkdown = computed(() => {
  if (!noteContent.value) return ''
  try {
    return marked(noteContent.value)
  } catch {
    return noteContent.value
  }
})

async function loadNote() {
  loading.value = true
  noteData.value = null

  // Always try to load wiki data if we have an org
  if (activeOrgId.value && wikiStore.notes.length === 0) {
    await wikiStore.loadAll(activeOrgId.value)
  }

  // Always fetch note from API for reliability
  if (noteId.value) {
    const { getAuthHeader } = useAuth()
    try {
      const fetchedNote = await $fetch(`/api/notes/${noteId.value}`, {
        headers: getAuthHeader(),
      })
      if (fetchedNote) {
        noteData.value = fetchedNote
        noteTitle.value = fetchedNote.title || ''
        noteContent.value = fetchedNote.content || ''
        noteBlocks.value = fetchedNote.blocks || []

        // Update store too
        const existingIndex = wikiStore.notes.findIndex(n => n.id === fetchedNote.id)
        if (existingIndex === -1) {
          wikiStore.notes.push(fetchedNote as any)
        } else {
          wikiStore.notes[existingIndex] = fetchedNote as any
        }

        wikiStore.expandToNote(noteId.value)
        wikiStore.selectItem('note', noteId.value)
      }
    } catch (error) {
      console.error('Failed to fetch note:', error)
    }
  }

  loading.value = false
}

async function saveNote() {
  if (!note.value) return

  saveStatus.value = 'saving'

  try {
    const updatedNote = await wikiStore.updateNote(noteId.value, {
      title: noteTitle.value,
      content: note.value.type !== 'page' ? noteContent.value : undefined,
      blocks: note.value.type === 'page' ? noteBlocks.value : undefined,
    })
    // Update local note data
    if (updatedNote) {
      noteData.value = updatedNote
    }
    saveStatus.value = 'saved'
    setTimeout(() => {
      saveStatus.value = null
    }, 2000)
  } catch (error) {
    console.error('Failed to save note:', error)
    saveStatus.value = null
  }
}

const debouncedSave = useDebounceFn(saveNote, 500)

function insertFormat(before: string, after: string) {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selected = noteContent.value.substring(start, end)

  noteContent.value =
    noteContent.value.substring(0, start) +
    before + selected + after +
    noteContent.value.substring(end)

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + before.length, end + before.length)
  })

  debouncedSave()
}

function insertLine(prefix: string) {
  const textarea = textareaRef.value
  if (!textarea) return

  const start = textarea.selectionStart
  const lineStart = noteContent.value.lastIndexOf('\n', start - 1) + 1

  noteContent.value =
    noteContent.value.substring(0, lineStart) +
    prefix +
    noteContent.value.substring(lineStart)

  nextTick(() => {
    textarea.focus()
    textarea.setSelectionRange(start + prefix.length, start + prefix.length)
  })

  debouncedSave()
}

function insertLink() {
  insertFormat('[', '](url)')
}

function confirmDelete() {
  showDeleteDialog.value = true
}

async function deleteNote() {
  try {
    await wikiStore.deleteNote(noteId.value)
    showDeleteDialog.value = false
    router.push('/wiki')
  } catch (error) {
    console.error('Failed to delete note:', error)
  }
}

watch(noteId, () => {
  loadNote()
}, { immediate: true })

watch(activeOrgId, () => {
  if (activeOrgId.value) {
    loadNote()
  }
})
</script>

<style scoped>
.wiki-page {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 1.5rem;
  height: calc(100vh - 64px);
  padding: 1rem 1.5rem 1.5rem;
  overflow: hidden;
}

.wiki-page.docked {
  grid-template-columns: 320px 1fr;
  gap: 0;
  padding: 0;
  align-items: stretch;
}

.wiki-page :deep(.wiki-sidebar) {
  height: 100%;
  overflow: hidden;
}

.wiki-content {
  flex: 1;
  overflow-y: auto;
}

.wiki-page.docked .wiki-content {
  padding: 0;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #8b949e;
  font-size: 24px;
}

.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #8b949e;
  text-align: center;
}

.not-found i {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.not-found h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #c9d1d9;
}

.not-found a {
  color: #02d35f;
  text-decoration: none;
}

.note-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 900px;
  padding: 24px 1.5rem 24px 3rem;
}

.wiki-page.docked .note-editor {
  padding: 24px 2rem 24px 3rem;
}

.note-header {
  margin-bottom: 24px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 12px;
  color: #8b949e;
}

.breadcrumb-item {
  color: #8b949e;
  text-decoration: none;
}

.breadcrumb-item:hover {
  color: #c9d1d9;
}

.breadcrumb-sep {
  font-size: 10px;
  opacity: 0.5;
}

.note-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: none;
  border: none;
  color: #8b949e;
  font-size: 24px;
  cursor: pointer;
  border-radius: 8px;
  transition: background 0.15s;
}

.icon-btn:hover {
  background: rgba(255, 255, 255, 0.05);
}

.title-input {
  flex: 1;
  background: none;
  border: none;
  font-size: 32px;
  font-weight: 600;
  color: #c9d1d9;
  outline: none;
}

.title-input::placeholder {
  color: #6e7681;
}

.title-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.note-type-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  font-size: 12px;
  color: #8b949e;
}

.note-type-indicator i {
  font-size: 12px;
}

.markdown-editor {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: #161b22;
  border: 1px solid #30363d;
  border-bottom: none;
  border-radius: 8px 8px 0 0;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: none;
  border: none;
  color: #8b949e;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.15s, color 0.15s;
}

.toolbar-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #c9d1d9;
}

.toolbar-btn.active {
  background: rgba(2, 211, 95, 0.1);
  color: #02d35f;
}

.toolbar-sep {
  width: 1px;
  height: 20px;
  margin: 0 8px;
  background: #30363d;
}

.toolbar-spacer {
  flex: 1;
}

.editor-container {
  display: flex;
  flex: 1;
  min-height: 300px;
  border: 1px solid #30363d;
  border-radius: 0 0 8px 8px;
  overflow: hidden;
}

.markdown-textarea {
  flex: 1;
  padding: 16px;
  background: #0d1117;
  border: none;
  color: #c9d1d9;
  font-family: 'SF Mono', 'Consolas', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  outline: none;
}

.markdown-textarea::placeholder {
  color: #6e7681;
}

.markdown-preview {
  flex: 1;
  padding: 16px;
  background: #161b22;
  border-left: 1px solid #30363d;
  overflow-y: auto;
  color: #c9d1d9;
  font-size: 14px;
  line-height: 1.6;
}

.markdown-preview :deep(h1),
.markdown-preview :deep(h2),
.markdown-preview :deep(h3) {
  margin-top: 24px;
  margin-bottom: 16px;
  color: #c9d1d9;
}

.markdown-preview :deep(h1) {
  font-size: 24px;
  border-bottom: 1px solid #30363d;
  padding-bottom: 8px;
}

.markdown-preview :deep(h2) {
  font-size: 20px;
}

.markdown-preview :deep(h3) {
  font-size: 16px;
}

.markdown-preview :deep(p) {
  margin-bottom: 16px;
}

.markdown-preview :deep(code) {
  padding: 2px 6px;
  background: #21262d;
  border-radius: 4px;
  font-family: 'SF Mono', 'Consolas', monospace;
  font-size: 13px;
}

.markdown-preview :deep(pre) {
  padding: 16px;
  background: #21262d;
  border-radius: 8px;
  overflow-x: auto;
}

.markdown-preview :deep(pre code) {
  padding: 0;
  background: none;
}

.markdown-preview :deep(blockquote) {
  margin: 0 0 16px 0;
  padding-left: 16px;
  border-left: 4px solid #30363d;
  color: #8b949e;
}

.markdown-preview :deep(ul),
.markdown-preview :deep(ol) {
  margin-bottom: 16px;
  padding-left: 24px;
}

.markdown-preview :deep(a) {
  color: #02d35f;
}

.block-editor {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.save-status {
  position: fixed;
  bottom: 24px;
  right: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  font-size: 12px;
  color: #8b949e;
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.2s, transform 0.2s;
  pointer-events: none;
}

.save-status.visible {
  opacity: 1;
  transform: translateY(0);
}
</style>
