<template>
  <div :class="['wiki-page', { docked: isWikiSidebarDocked }]">
    <WikiSidebar />
    <div class="wiki-content">
      <div v-if="initialLoading" class="loading-state">
        <i class="pi pi-spin pi-spinner" />
      </div>

      <div v-else-if="note" class="note-editor">
        <!-- Note header - compact layout -->
        <div class="note-header">
          <div class="note-title-row">
            <div class="title-left">
              <input
                v-model="noteTitle"
                type="text"
                class="title-input"
                placeholder="Sem titulo"
                @input="debouncedSave"
              />
              <div v-if="breadcrumb.length" class="note-meta">
                <NuxtLink to="/wiki" class="breadcrumb-link">
                  <i class="pi pi-home" />
                </NuxtLink>
                <template v-for="folder in breadcrumb" :key="folder.id">
                  <span class="meta-sep">/</span>
                  <span class="breadcrumb-folder">{{ folder.name }}</span>
                </template>
              </div>
            </div>
            <div class="title-actions">
              <!-- Note type indicator -->
              <span class="note-type-indicator">
                <i :class="note.type === 'page' ? 'pi pi-th-large' : 'pi pi-file-edit'" />
                {{ note.type === 'page' ? 'Pagina' : 'Markdown' }}
              </span>
              <!-- Edit/Done button for markdown notes -->
              <button
                v-if="note.type !== 'page'"
                :class="['mode-toggle-btn', { editing: isEditingMarkdown }]"
                @click="isEditingMarkdown ? finishEditingMarkdown() : startEditingMarkdown()"
              >
                <i :class="isEditingMarkdown ? 'pi pi-check' : 'pi pi-pencil'" />
                {{ isEditingMarkdown ? 'Concluir' : 'Editar' }}
              </button>
              <button class="options-btn" @click="toggleOptionsMenu">
                <i class="pi pi-ellipsis-v" />
              </button>
              <Menu ref="optionsMenu" :model="menuItems" :popup="true" />
            </div>
          </div>
        </div>

        <!-- Markdown view/editor -->
        <div v-if="note.type !== 'page'" class="markdown-section">
          <!-- View mode (default) -->
          <div
            v-if="!isEditingMarkdown"
            class="markdown-content"
            :class="{ empty: !noteContent }"
            @click="handleViewClick"
            v-html="renderedMarkdown || '<p class=\'empty-placeholder\'>Clique em Editar para comecar a escrever...</p>'"
          />

          <!-- Edit mode -->
          <div v-else class="markdown-editor">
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
                placeholder="Comece a escrever... Use @ para linkar paginas"
                @input="handleTextareaInput"
                @keydown="handleTextareaKeydown"
              />
              <div v-if="showPreview" class="markdown-preview" v-html="renderedMarkdown" />
            </div>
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

    <!-- Wiki mentions dropdown -->
    <WikiMentions
      :visible="showMentions"
      :position="mentionsPosition"
      :filter="mentionFilter"
      @close="closeMentions"
      @select="handleMentionSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { useWikiStore, type IBlock, type INote } from '~/stores/wiki'
import { useMainStore } from '~/stores/main'
import { marked } from 'marked'
import { useDebounceFn } from '@vueuse/core'

const route = useRoute()
const router = useRouter()
const wikiStore = useWikiStore()
const mainStore = useMainStore()
const { isWikiSidebarDocked } = useUserPreferences()

const initialLoading = ref(true)
const showPreview = ref(false)
const showDeleteDialog = ref(false)
const saveStatus = ref<'saving' | 'saved' | null>(null)
const textareaRef = ref<HTMLTextAreaElement>()
const optionsMenu = ref()
const isEditingMarkdown = ref(false) // Markdown notes start in view mode

// Mentions dropdown state
const showMentions = ref(false)
const mentionsPosition = ref({ top: '0px', left: '0px' })
const mentionStartPos = ref(0)
const mentionFilter = ref('')

const isHome = computed(() => wikiStore.homeNoteId === noteId.value)
const isDashboard = computed(() => wikiStore.dashboardNoteIds.includes(noteId.value))

const menuItems = computed(() => [
  {
    label: isHome.value ? 'Remover como inicial' : 'Definir como inicial',
    icon: 'pi pi-home',
    command: () => {
      if (isHome.value) {
        wikiStore.clearHomeNote()
      } else {
        wikiStore.setHomeNote(noteId.value)
      }
    },
  },
  {
    label: isDashboard.value ? 'Remover do dashboard' : 'Adicionar ao dashboard',
    icon: 'pi pi-chart-bar',
    command: () => {
      if (isDashboard.value) {
        wikiStore.removeDashboardNote(noteId.value)
      } else {
        wikiStore.addDashboardNote(noteId.value)
      }
    },
  },
  { separator: true },
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    class: 'text-danger',
    command: () => confirmDelete(),
  },
])

function toggleOptionsMenu(event: Event) {
  optionsMenu.value?.toggle(event)
}

const noteTitle = ref('')
const noteContent = ref('')
const noteBlocks = ref<IBlock[]>([])
const noteData = ref<any>(null)
const hasEverLoaded = ref(false) // Track if we've ever loaded data in this session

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
    let html = marked(noteContent.value) as string
    // Post-process to style internal wiki links
    // Match <a href="/wiki/...">text</a> and add wiki-link class
    html = html.replace(
      /<a href="(\/wiki\/[^"]+)"([^>]*)>([^<]+)<\/a>/g,
      '<a href="$1" class="wiki-link"$2>$3</a>'
    )
    return html
  } catch {
    return noteContent.value
  }
})

async function loadNote() {
  // Only show loading spinner on very first load with no cached data
  const showLoadingSpinner = !hasEverLoaded.value && wikiStore.notes.length === 0

  if (!noteId.value) {
    initialLoading.value = false
    return
  }

  // Immediately show cached version from store (no loading state)
  const cachedNote = wikiStore.notes.find(n => n.id === noteId.value)
  if (cachedNote) {
    noteData.value = cachedNote
    noteTitle.value = cachedNote.title || ''
    noteContent.value = cachedNote.content || ''
    noteBlocks.value = cachedNote.blocks || []
    wikiStore.selectItem('note', noteId.value)
    wikiStore.expandToNote(noteId.value)
    initialLoading.value = false
    hasEverLoaded.value = true
  }

  // Load wiki data only if not already loaded (do this after showing cached data)
  if (activeOrgId.value && wikiStore.notes.length === 0 && wikiStore.folders.length === 0) {
    if (showLoadingSpinner) {
      initialLoading.value = true
    }
    await wikiStore.loadAll(activeOrgId.value)

    // After loading, check for cached note again
    const freshCachedNote = wikiStore.notes.find(n => n.id === noteId.value)
    if (freshCachedNote && !cachedNote) {
      noteData.value = freshCachedNote
      noteTitle.value = freshCachedNote.title || ''
      noteContent.value = freshCachedNote.content || ''
      noteBlocks.value = freshCachedNote.blocks || []
      wikiStore.selectItem('note', noteId.value)
      wikiStore.expandToNote(noteId.value)
    }
    initialLoading.value = false
    hasEverLoaded.value = true
  }

  // Fetch fresh data in background (silently, no loading indicator)
  const { getAuthHeader } = useAuth()
  try {
    const fetchedNote = await $fetch(`/api/notes/${noteId.value}`, {
      headers: getAuthHeader(),
    })
    if (fetchedNote) {
      // Only update if data actually changed (compare by stringified value)
      const currentData = JSON.stringify({
        title: noteTitle.value,
        content: noteContent.value,
        blocks: noteBlocks.value,
      })
      const newData = JSON.stringify({
        title: fetchedNote.title || '',
        content: fetchedNote.content || '',
        blocks: fetchedNote.blocks || [],
      })

      if (currentData !== newData) {
        noteData.value = fetchedNote
        noteTitle.value = fetchedNote.title || ''
        noteContent.value = fetchedNote.content || ''
        noteBlocks.value = fetchedNote.blocks || []
      }

      // Update store silently
      const existingIndex = wikiStore.notes.findIndex(n => n.id === fetchedNote.id)
      if (existingIndex === -1) {
        wikiStore.notes.push(fetchedNote as any)
      } else if (JSON.stringify(wikiStore.notes[existingIndex]) !== JSON.stringify(fetchedNote)) {
        wikiStore.notes[existingIndex] = fetchedNote as any
      }

      // Update selection and expansion (both functions now check for changes internally)
      wikiStore.selectItem('note', noteId.value)
      wikiStore.expandToNote(noteId.value)

      // Record page view for mentions sorting
      recordPageView(noteId.value)
    }
  } catch (error) {
    console.error('Failed to fetch note:', error)
  }

  initialLoading.value = false
  hasEverLoaded.value = true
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

// Markdown view/edit mode functions
function startEditingMarkdown() {
  isEditingMarkdown.value = true
  nextTick(() => {
    textareaRef.value?.focus()
  })
}

function finishEditingMarkdown() {
  isEditingMarkdown.value = false
  showPreview.value = false
}

function handleViewClick(event: MouseEvent) {
  const target = event.target as HTMLElement

  // Handle wiki link clicks - navigate instead of editing
  if (target.classList.contains('wiki-link') || target.closest('.wiki-link')) {
    event.preventDefault()
    const link = target.classList.contains('wiki-link') ? target : target.closest('.wiki-link') as HTMLElement
    const href = link?.getAttribute('href')
    if (href) {
      navigateTo(href)
    }
    return
  }
}

// Record page view in localStorage
function recordPageView(noteId: string) {
  if (!import.meta.client) return
  try {
    const history = localStorage.getItem('wiki_view_history')
    let viewHistory: string[] = history ? JSON.parse(history) : []

    // Remove if exists, then add to front
    viewHistory = viewHistory.filter(id => id !== noteId)
    viewHistory.unshift(noteId)

    // Keep only last 50
    viewHistory = viewHistory.slice(0, 50)

    localStorage.setItem('wiki_view_history', JSON.stringify(viewHistory))
  } catch (e) {
    console.error('Failed to record page view:', e)
  }
}

// Handle @ mentions in textarea
function handleTextareaKeydown(event: KeyboardEvent) {
  const textarea = textareaRef.value
  if (!textarea) return

  if (event.key === '@' && !showMentions.value) {
    mentionStartPos.value = textarea.selectionStart
    mentionFilter.value = ''

    // Calculate cursor position
    const rect = textarea.getBoundingClientRect()
    const style = window.getComputedStyle(textarea)
    const lineHeight = parseInt(style.lineHeight) || 24
    const paddingTop = parseInt(style.paddingTop) || 16
    const paddingLeft = parseInt(style.paddingLeft) || 16
    const fontSize = parseInt(style.fontSize) || 14

    const textBefore = noteContent.value.substring(0, textarea.selectionStart)
    const lines = textBefore.split('\n')
    const currentLine = lines.length - 1
    const currentLineText = lines[currentLine] || ''

    // Estimate horizontal position (approximate char width)
    const charWidth = fontSize * 0.6
    const cursorX = paddingLeft + (currentLineText.length * charWidth)
    const cursorY = paddingTop + (currentLine * lineHeight) - textarea.scrollTop

    mentionsPosition.value = {
      top: `${rect.top + cursorY + lineHeight + 4}px`,
      left: `${rect.left + Math.min(cursorX, rect.width - 200)}px`,
    }

    nextTick(() => {
      showMentions.value = true
    })
  }

  // Close mentions on escape or space
  if (showMentions.value) {
    if (event.key === 'Escape' || event.key === ' ') {
      showMentions.value = false
      if (event.key === 'Escape') event.preventDefault()
    } else if (event.key === 'Backspace') {
      // Update filter on backspace
      if (mentionFilter.value.length > 0) {
        mentionFilter.value = mentionFilter.value.slice(0, -1)
      } else {
        // Backspace on @ itself, close
        showMentions.value = false
      }
    }
  }
}

// Handle input to update filter when mentions is open
function handleTextareaInput() {
  if (showMentions.value && textareaRef.value) {
    const currentPos = textareaRef.value.selectionStart
    const textAfterAt = noteContent.value.substring(mentionStartPos.value + 1, currentPos)
    // Only update filter if no spaces (single word)
    if (!textAfterAt.includes(' ') && !textAfterAt.includes('\n')) {
      mentionFilter.value = textAfterAt
    } else {
      showMentions.value = false
    }
  }
  debouncedSave()
}

// Handle page selection from mentions
function handleMentionSelect(_page: INote, link: string) {
  const textarea = textareaRef.value
  if (!textarea) return

  // Replace @+filter with the link
  const before = noteContent.value.substring(0, mentionStartPos.value)
  const afterAtAndFilter = noteContent.value.substring(mentionStartPos.value + 1 + mentionFilter.value.length)

  noteContent.value = before + link + afterAtAndFilter
  showMentions.value = false
  mentionFilter.value = ''

  // Focus and move cursor after link
  nextTick(() => {
    const newPos = mentionStartPos.value + link.length
    textarea.focus()
    textarea.setSelectionRange(newPos, newPos)
  })

  debouncedSave()
}

function closeMentions() {
  showMentions.value = false
  mentionFilter.value = ''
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
  // Reset editing state when navigating to a different note
  isEditingMarkdown.value = false
  showPreview.value = false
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
  grid-template-columns: 320px 1fr;
  gap: 1.5rem;
  height: 100%;
  padding: 1rem 1.5rem 0.5rem;
  overflow: hidden;
}

.wiki-page.docked {
  grid-template-columns: 340px 1fr;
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
  color: var(--app-text-muted);
  font-size: 24px;
}

.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--app-text-muted);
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
  color: var(--app-text-secondary);
}

.not-found a {
  color: var(--app-primary);
  text-decoration: none;
}

.note-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 1100px;
  padding: 16px 1.5rem 16px 3rem;
}

.wiki-page.docked .note-editor {
  padding: 16px 2rem 16px 3rem;
}

.note-header {
  margin-bottom: 16px;
}

.note-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-left {
  flex: 1;
  min-width: 0;
}

.title-input {
  width: 100%;
  background: none;
  border: none;
  font-size: 28px;
  font-weight: 600;
  color: var(--app-text-secondary);
  outline: none;
  padding: 0;
  margin-bottom: 4px;
}

.title-input::placeholder {
  color: #6e7681;
}

.note-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--app-text-muted);
  flex-wrap: wrap;
}

.meta-sep {
  opacity: 0.4;
}

.breadcrumb-link {
  color: var(--app-text-muted);
  text-decoration: none;
}

.breadcrumb-link:hover {
  color: var(--app-text-secondary);
}

.breadcrumb-link i {
  font-size: 10px;
}

.breadcrumb-folder {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  color: var(--app-text-muted);
}

.note-type-indicator i {
  font-size: 12px;
}

.mode-toggle-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-muted);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s;
}

.mode-toggle-btn:hover {
  background: var(--app-primary-bg);
  border-color: var(--app-primary);
  color: var(--app-primary);
}

.mode-toggle-btn.editing {
  background: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
}

.mode-toggle-btn.editing:hover {
  background: var(--app-primary-hover);
}

.mode-toggle-btn i {
  font-size: 12px;
}

.options-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: none;
  color: var(--app-text-muted);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
}

.options-btn:hover {
  background: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.markdown-section {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.markdown-content {
  flex: 1;
  padding: 8px 0;
  color: var(--app-text-secondary);
  font-size: 16px;
  line-height: 1.75;
  overflow-y: auto;
}

.markdown-content.empty {
  color: var(--app-text-muted);
}

.markdown-content :deep(.empty-placeholder) {
  color: var(--app-text-muted);
  font-style: italic;
}

.markdown-content :deep(h1),
.markdown-content :deep(h2),
.markdown-content :deep(h3) {
  margin-top: 24px;
  margin-bottom: 16px;
  color: var(--app-text-secondary);
}

.markdown-content :deep(h1:first-child),
.markdown-content :deep(h2:first-child),
.markdown-content :deep(h3:first-child) {
  margin-top: 0;
}

.markdown-content :deep(h1) {
  font-size: 28px;
  font-weight: 600;
}

.markdown-content :deep(h2) {
  font-size: 24px;
  font-weight: 600;
}

.markdown-content :deep(h3) {
  font-size: 20px;
  font-weight: 600;
}

.markdown-content :deep(p) {
  margin-bottom: 16px;
}

.markdown-content :deep(code) {
  padding: 2px 6px;
  background: var(--app-bg-tertiary);
  border-radius: 4px;
  font-family: 'SF Mono', 'Consolas', monospace;
  font-size: 13px;
}

.markdown-content :deep(pre) {
  padding: 16px;
  background: var(--app-bg-tertiary);
  border-radius: 8px;
  overflow-x: auto;
  margin-bottom: 16px;
}

.markdown-content :deep(pre code) {
  padding: 0;
  background: none;
}

.markdown-content :deep(blockquote) {
  margin: 0 0 16px 0;
  padding-left: 16px;
  border-left: 4px solid var(--app-border-color);
  color: var(--app-text-muted);
}

.markdown-content :deep(ul),
.markdown-content :deep(ol) {
  margin-bottom: 16px;
  padding-left: 24px;
}

.markdown-content :deep(a) {
  color: var(--app-primary);
  text-decoration: none;
}

.markdown-content :deep(a:hover) {
  text-decoration: underline;
}

/* Wiki link pill style - matching BlockEditor */
.markdown-content :deep(.wiki-link) {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  margin: 0 2px;
  background: rgba(2, 211, 95, 0.1);
  border-radius: 4px;
  color: var(--app-primary);
  text-decoration: none !important;
  font-size: inherit;
  cursor: pointer;
  transition: background 0.15s;
}

.markdown-content :deep(.wiki-link:hover) {
  background: rgba(2, 211, 95, 0.2);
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
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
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
  color: var(--app-text-muted);
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.15s, color 0.15s;
}

.toolbar-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--app-text-secondary);
}

.toolbar-btn.active {
  background: rgba(2, 211, 95, 0.1);
  color: var(--app-primary);
}

.toolbar-sep {
  width: 1px;
  height: 20px;
  margin: 0 8px;
  background: var(--app-bg-tertiary);
}

.toolbar-spacer {
  flex: 1;
}

.editor-container {
  display: flex;
  flex: 1;
  min-height: 300px;
  border: 1px solid var(--app-border-color);
  border-radius: 0 0 8px 8px;
  overflow: hidden;
}

.markdown-textarea {
  flex: 1;
  padding: 16px;
  background: var(--app-bg-primary);
  border: none;
  color: var(--app-text-secondary);
  font-family: 'SF Mono', 'Consolas', monospace;
  font-size: 15px;
  line-height: 1.7;
  resize: none;
  outline: none;
}

.markdown-textarea::placeholder {
  color: #6e7681;
}

.markdown-preview {
  flex: 1;
  padding: 16px;
  background: var(--app-bg-secondary);
  border-left: 1px solid var(--app-border-color);
  overflow-y: auto;
  color: var(--app-text-secondary);
  font-size: 16px;
  line-height: 1.75;
}

.markdown-preview :deep(h1),
.markdown-preview :deep(h2),
.markdown-preview :deep(h3) {
  margin-top: 24px;
  margin-bottom: 16px;
  color: var(--app-text-secondary);
}

.markdown-preview :deep(h1) {
  font-size: 28px;
  border-bottom: 1px solid var(--app-border-color);
  padding-bottom: 8px;
}

.markdown-preview :deep(h2) {
  font-size: 24px;
}

.markdown-preview :deep(h3) {
  font-size: 20px;
}

.markdown-preview :deep(p) {
  margin-bottom: 16px;
}

.markdown-preview :deep(code) {
  padding: 2px 6px;
  background: var(--app-bg-tertiary);
  border-radius: 4px;
  font-family: 'SF Mono', 'Consolas', monospace;
  font-size: 13px;
}

.markdown-preview :deep(pre) {
  padding: 16px;
  background: var(--app-bg-tertiary);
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
  border-left: 4px solid var(--app-border-color);
  color: var(--app-text-muted);
}

.markdown-preview :deep(ul),
.markdown-preview :deep(ol) {
  margin-bottom: 16px;
  padding-left: 24px;
}

.markdown-preview :deep(a) {
  color: var(--app-primary);
}

/* Wiki link pill style in preview */
.markdown-preview :deep(.wiki-link) {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  margin: 0 2px;
  background: rgba(2, 211, 95, 0.1);
  border-radius: 4px;
  color: var(--app-primary);
  text-decoration: none !important;
  cursor: pointer;
  transition: background 0.15s;
}

.markdown-preview :deep(.wiki-link:hover) {
  background: rgba(2, 211, 95, 0.2);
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
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  font-size: 12px;
  color: var(--app-text-muted);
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
