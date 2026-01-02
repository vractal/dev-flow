<template>
  <div :class="['wiki-sidebar', { docked: isWikiSidebarDocked }]">
    <div class="sidebar-header">
      <h3 class="sidebar-title">Wiki</h3>
      <div class="header-actions">
        <button class="header-btn" title="Buscar" @click="toggleSearch">
          <i class="pi pi-search" />
        </button>
        <button class="header-btn" title="Nova nota" @click="createRootNote">
          <i class="pi pi-file-plus" />
        </button>
        <button class="header-btn" title="Nova pasta" @click="createRootFolder">
          <i class="pi pi-folder-plus" />
        </button>
      </div>
    </div>

    <Transition name="search-slide">
      <div v-if="showSearch" class="sidebar-search">
        <i class="pi pi-search search-icon" />
        <input
          ref="searchInput"
          v-model="searchQuery"
          type="text"
          placeholder="Buscar notas..."
          class="search-input"
          @keydown.escape="closeSearch"
        />
        <button class="search-close" @click="closeSearch">
          <i class="pi pi-times" />
        </button>
      </div>
    </Transition>

    <div
      class="sidebar-content"
      :class="{ 'drag-over-root': isDragOverRoot }"
      @dragover.prevent="onRootDragOver"
      @dragleave="onRootDragLeave"
      @drop.prevent="onRootDrop"
    >
      <!-- Only show full loading spinner on initial load with no data -->
      <div v-if="loading && !hasData" class="loading-state">
        <i class="pi pi-spin pi-spinner" />
      </div>

      <template v-else-if="searchQuery">
        <div class="search-results">
          <FolderTreeItem
            v-for="folder in filteredFolders"
            :key="folder.id"
            :folder="folder"
            @create-note="handleCreateNote"
            @create-folder="handleCreateFolder"
            @confirm-subfolder="confirmSubfolderFromChild"
            @cancel-subfolder="cancelInlineFolder"
          />
          <NoteTreeItem
            v-for="note in filteredNotes"
            :key="note.id"
            :note="note"
          />
          <div v-if="!filteredFolders.length && !filteredNotes.length" class="empty-state">
            Nenhum resultado encontrado
          </div>
        </div>
      </template>

      <template v-else>
        <div class="tree-container">
          <!-- Inline new folder creation -->
          <div v-if="creatingFolder && !creatingFolderParent" class="inline-folder-create">
            <i class="pi pi-folder-open folder-icon" />
            <input
              ref="newFolderInput"
              v-model="newFolderName"
              type="text"
              class="inline-folder-input"
              placeholder="Nome da pasta..."
              @blur="confirmInlineFolder"
              @keydown.enter="confirmInlineFolder"
              @keydown.escape="cancelInlineFolder"
            />
          </div>

          <FolderTreeItem
            v-for="folder in rootFolders"
            :key="folder.id"
            :folder="folder"
            :creating-subfolder="creatingFolder && creatingFolderParent === folder.id"
            :creating-folder-parent-id="creatingFolder ? creatingFolderParent : null"
            @create-note="handleCreateNote"
            @create-folder="handleCreateFolder"
            @confirm-subfolder="confirmSubfolderFromChild"
            @cancel-subfolder="cancelInlineFolder"
          />
          <NoteTreeItem
            v-for="note in rootNotes"
            :key="note.id"
            :note="note"
          />
        </div>

        <div v-if="!rootFolders.length && !rootNotes.length && !creatingFolder" class="empty-state">
          <i class="pi pi-inbox empty-icon" />
          <p>Nenhuma nota ainda</p>
          <p class="empty-hint">Crie uma nota ou pasta para comecar</p>
        </div>
      </template>
    </div>

    <!-- New note dialog -->
    <Dialog
      v-model:visible="showNewNoteDialog"
      modal
      header="Novo Item"
      :style="{ width: '400px' }"
      class="dark-dialog"
    >
      <div class="dialog-content">
        <label class="form-label">Tipo</label>
        <div class="type-options">
          <button
            :class="['type-option', { active: newNoteType === 'markdown' }]"
            @click="newNoteType = 'markdown'"
          >
            <i class="pi pi-file-edit" />
            <div class="type-option-info">
              <span class="type-option-title">Nota</span>
              <span class="type-option-desc">Texto simples com Markdown</span>
            </div>
          </button>
          <button
            :class="['type-option', { active: newNoteType === 'page' }]"
            @click="newNoteType = 'page'"
          >
            <i class="pi pi-th-large" />
            <div class="type-option-info">
              <span class="type-option-title">Pagina</span>
              <span class="type-option-desc">Blocos de conteudo rico</span>
            </div>
          </button>
        </div>

        <button
          class="other-options-toggle"
          @click="showOtherOptions = !showOtherOptions"
        >
          <i :class="showOtherOptions ? 'pi pi-chevron-down' : 'pi pi-chevron-right'" />
          <span>Outras opcoes</span>
        </button>
        <div v-if="showOtherOptions" class="other-options-content">
          <p class="other-options-empty">Nenhuma opcao adicional disponivel</p>
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" text @click="showNewNoteDialog = false" />
        <Button label="Criar" @click="confirmCreateNote" />
      </template>
    </Dialog>


    <!-- Welcome Dialog - only render on client after checking localStorage -->
    <ClientOnly>
      <Dialog
        v-if="shouldShowWelcomeDialog"
        v-model:visible="showWelcome"
        modal
        :closable="true"
        :style="{ width: '500px' }"
        class="dark-dialog"
      >
        <template #header>
          <div class="welcome-header">
            <i class="pi pi-book" />
            <span>Bem-vindo ao Wiki</span>
          </div>
        </template>

        <div class="welcome-content">
          <p>
            Crie notas, organize em pastas e construa sua base de conhecimento.
          </p>

          <div class="note-types">
            <div class="note-type">
              <i class="pi pi-file-edit" />
              <div class="note-type-info">
                <h4>Notas Markdown</h4>
                <p>Notas simples com formatacao markdown</p>
              </div>
            </div>
            <div class="note-type">
              <i class="pi pi-th-large" />
              <div class="note-type-info">
                <h4>Paginas em Blocos</h4>
                <p>Conteudo rico com blocos como titulos, listas, codigo e mais</p>
              </div>
            </div>
          </div>

          <div class="welcome-tips">
            <h4>Dicas rapidas:</h4>
            <ul>
              <li>Clique com botao direito em uma nota para definir como pagina inicial</li>
              <li>Arraste arquivos para organizar em pastas</li>
              <li>Use <kbd>/</kbd> no editor de paginas para inserir blocos</li>
            </ul>
          </div>
        </div>

        <template #footer>
          <div class="welcome-footer">
            <label class="dont-show-again">
              <Checkbox v-model="dontShowAgain" :binary="true" />
              <span>Nao mostrar novamente</span>
            </label>
            <Button label="Comecar" @click="closeWelcome" />
          </div>
        </template>
      </Dialog>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { useWikiStore } from '~/stores/wiki'
import { useMainStore } from '~/stores/main'

const emit = defineEmits<{
  'create-note': [folderId: string | null, type: 'markdown' | 'page']
}>()

const wikiStore = useWikiStore()
const mainStore = useMainStore()
const router = useRouter()
const { isWikiSidebarDocked } = useUserPreferences()

const searchQuery = ref('')
const showSearch = ref(false)
const searchInput = ref<HTMLInputElement>()
const showNewNoteDialog = ref(false)
const newFolderName = ref('')
const newFolderInput = ref<HTMLInputElement>()
const creatingFolder = ref(false)
const creatingFolderParent = ref<string | null>(null)
const newNoteParent = ref<string | null>(null)
const newNoteType = ref<'markdown' | 'page'>('markdown')
const showOtherOptions = ref(false)
const dontShowAgain = ref(false)
const isDragOverRoot = ref(false)

// Welcome dialog state - only render after we've checked localStorage on client
const welcomeChecked = ref(false)
const welcomeDismissed = ref(true)
const showWelcome = ref(false)

// Computed: only allow dialog to render after we've confirmed it should show
const shouldShowWelcomeDialog = computed(() => {
  return welcomeChecked.value && !welcomeDismissed.value
})

const loading = computed(() => wikiStore.loading)
const rootFolders = computed(() => wikiStore.rootFolders)
const rootNotes = computed(() => wikiStore.rootNotes)
const hasData = computed(() => wikiStore.notes.length > 0 || wikiStore.folders.length > 0)

const filteredFolders = computed(() => {
  if (!searchQuery.value) return []
  const query = searchQuery.value.toLowerCase()
  return wikiStore.folders.filter(folder =>
    folder.name.toLowerCase().includes(query)
  )
})

const filteredNotes = computed(() => {
  if (!searchQuery.value) return []
  const query = searchQuery.value.toLowerCase()
  return wikiStore.notes.filter(note =>
    note.title.toLowerCase().includes(query) ||
    note.content?.toLowerCase().includes(query)
  )
})

const activeOrgId = computed(() => mainStore.organization?._id)

// Load data when org becomes available - only if not already loaded
watch(activeOrgId, async (orgId) => {
  if (orgId && wikiStore.notes.length === 0 && wikiStore.folders.length === 0) {
    await wikiStore.loadAll(orgId)
    wikiStore.loadHomeNote(orgId)
  }
}, { immediate: true })

// Also try loading on mount if org is already set
onMounted(async () => {
  if (activeOrgId.value && wikiStore.notes.length === 0 && wikiStore.folders.length === 0) {
    await wikiStore.loadAll(activeOrgId.value)
    wikiStore.loadHomeNote(activeOrgId.value)
  } else if (activeOrgId.value) {
    wikiStore.loadHomeNote(activeOrgId.value)
  }

  // Check localStorage and show welcome popup if not dismissed
  if (import.meta.client) {
    const dismissed = localStorage.getItem('wiki_welcome_dismissed') === 'true'
    welcomeDismissed.value = dismissed
    welcomeChecked.value = true

    if (!dismissed) {
      showWelcome.value = true
    }
  }
})

function createRootNote() {
  openNewNoteDialog(null)
}

function createRootFolder() {
  creatingFolder.value = true
  creatingFolderParent.value = null
  newFolderName.value = ''
  nextTick(() => {
    newFolderInput.value?.focus()
  })
}

function toggleSearch() {
  showSearch.value = !showSearch.value
  if (showSearch.value) {
    nextTick(() => {
      searchInput.value?.focus()
    })
  } else {
    searchQuery.value = ''
  }
}

function closeSearch() {
  showSearch.value = false
  searchQuery.value = ''
}

function openNewNoteDialog(folderId: string | null) {
  newNoteParent.value = folderId
  newNoteType.value = 'markdown'
  showOtherOptions.value = false
  showNewNoteDialog.value = true
}

async function confirmCreateNote() {
  if (!activeOrgId.value) return

  try {
    const note = await wikiStore.createNote({
      organization: activeOrgId.value,
      folder: newNoteParent.value,
      title: '',
      type: newNoteType.value,
      content: newNoteType.value === 'markdown' ? '' : undefined,
      blocks: newNoteType.value === 'page' ? [] : undefined,
    })
    showNewNoteDialog.value = false
    router.push(`/wiki/${note.id}`)
  } catch (error) {
    console.error('Failed to create note:', error)
  }
}

function handleCreateNote(folderId: string | null) {
  openNewNoteDialog(folderId)
}

function handleCreateFolder(parentId: string | null) {
  creatingFolder.value = true
  creatingFolderParent.value = parentId
  newFolderName.value = ''
  // Focus will be handled by the FolderTreeItem component for subfolders
}

async function confirmInlineFolder() {
  if (!newFolderName.value.trim() || !activeOrgId.value) {
    cancelInlineFolder()
    return
  }

  try {
    await wikiStore.createFolder({
      organization: activeOrgId.value,
      parent: creatingFolderParent.value,
      name: newFolderName.value.trim(),
      order: 0,
    })
    creatingFolder.value = false
    creatingFolderParent.value = null
    newFolderName.value = ''
  } catch (error) {
    console.error('Failed to create folder:', error)
    cancelInlineFolder()
  }
}

async function confirmSubfolderFromChild(name: string) {
  if (!name.trim() || !activeOrgId.value) {
    cancelInlineFolder()
    return
  }

  try {
    await wikiStore.createFolder({
      organization: activeOrgId.value,
      parent: creatingFolderParent.value,
      name: name.trim(),
      order: 0,
    })
    // Expand parent folder
    if (creatingFolderParent.value) {
      wikiStore.expandedFolders.add(creatingFolderParent.value)
    }
    creatingFolder.value = false
    creatingFolderParent.value = null
  } catch (error) {
    console.error('Failed to create folder:', error)
    cancelInlineFolder()
  }
}

function cancelInlineFolder() {
  creatingFolder.value = false
  creatingFolderParent.value = null
  newFolderName.value = ''
}

function closeWelcome() {
  showWelcome.value = false
  if (dontShowAgain.value && import.meta.client) {
    localStorage.setItem('wiki_welcome_dismissed', 'true')
    welcomeDismissed.value = true
  }
}

// Root-level drop handlers
function onRootDragOver(event: DragEvent) {
  // Only show drop zone if dragging over the empty space, not over items
  const target = event.target as HTMLElement
  if (target.classList.contains('sidebar-content') || target.classList.contains('tree-container')) {
    isDragOverRoot.value = true
    event.dataTransfer!.dropEffect = 'move'
  }
}

function onRootDragLeave(event: DragEvent) {
  const target = event.target as HTMLElement
  if (target.classList.contains('sidebar-content')) {
    isDragOverRoot.value = false
  }
}

async function onRootDrop(event: DragEvent) {
  isDragOverRoot.value = false
  const dataStr = event.dataTransfer?.getData('text/plain')
  if (!dataStr) return

  try {
    const data = JSON.parse(dataStr)

    if (data.type === 'note') {
      await wikiStore.updateNote(data.id, { folder: null })
    } else if (data.type === 'folder') {
      await wikiStore.updateFolder(data.id, { parent: null })
    }
  } catch (e) {
    console.error('Root drop error:', e)
  }
}
</script>

<style scoped>
.wiki-sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  overflow: hidden;
}

.wiki-sidebar.docked {
  border-radius: 0;
  border-top: none;
  border-bottom: none;
  border-left: none;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--app-border-color);
}

.sidebar-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--app-text-secondary);
}

.header-actions {
  display: flex;
  gap: 4px;
}

.header-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: none;
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.15s, color 0.15s;
}

.header-btn:hover {
  background: var(--app-primary-bg);
  color: var(--app-text-secondary);
}

.sidebar-search {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 12px 12px 12px;
  padding: 8px 12px;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
}

.search-icon {
  font-size: 12px;
  color: var(--app-text-muted);
}

.search-input {
  flex: 1;
  background: none;
  border: none;
  color: var(--app-text-secondary);
  font-size: 13px;
  outline: none;
}

.search-input::placeholder {
  color: var(--app-text-muted);
}

.search-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  background: none;
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 4px;
  transition: color 0.15s;
}

.search-close:hover {
  color: var(--app-text-secondary);
}

.search-close i {
  font-size: 10px;
}

/* Search transition */
.search-slide-enter-active,
.search-slide-leave-active {
  transition: all 0.2s ease;
}

.search-slide-enter-from,
.search-slide-leave-to {
  opacity: 0;
  margin-top: -44px;
}

/* Inline folder creation */
.inline-folder-create {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin: 0 4px;
  border-radius: 8px;
  background: var(--app-primary-bg);
  border: 1px solid var(--app-primary);
  border-opacity: 0.3;
}

.inline-folder-create .folder-icon {
  font-size: 20px;
  color: var(--app-warning);
}

.inline-folder-input {
  flex: 1;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--app-text-secondary);
  outline: none;
}

.inline-folder-input:focus {
  border-color: var(--app-primary);
}

.inline-folder-input::placeholder {
  color: var(--app-text-muted);
  font-weight: 400;
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
  transition: background 0.15s;
}

.sidebar-content.drag-over-root {
  background: var(--app-primary-bg);
}

.tree-container {
  display: flex;
  flex-direction: column;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: var(--app-text-muted);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  color: var(--app-text-muted);
}

.empty-icon {
  font-size: 32px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.empty-state p {
  margin: 0;
  font-size: 13px;
}

.empty-hint {
  margin-top: 4px !important;
  font-size: 12px !important;
  opacity: 0.7;
}

.dialog-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 13px;
  color: var(--app-text-muted);
  margin-bottom: 8px;
  display: block;
}

/* Type options */
.type-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.type-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
  text-align: left;
  width: 100%;
}

.type-option:hover {
  border-color: var(--app-border-hover);
}

.type-option.active {
  border-color: var(--app-primary);
  background: var(--app-primary-bg);
}

.type-option > i {
  font-size: 20px;
  color: var(--app-text-muted);
  width: 24px;
  text-align: center;
}

.type-option.active > i {
  color: var(--app-primary);
}

.type-option-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.type-option-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--app-text-secondary);
}

.type-option-desc {
  font-size: 12px;
  color: var(--app-text-muted);
}

/* Other options */
.other-options-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  background: none;
  border: none;
  color: var(--app-text-muted);
  font-size: 12px;
  cursor: pointer;
  transition: color 0.15s;
}

.other-options-toggle:hover {
  color: var(--app-text-secondary);
}

.other-options-toggle i {
  font-size: 10px;
}

.other-options-content {
  padding: 12px;
  background: var(--app-bg-tertiary);
  border-radius: 6px;
  margin-top: 4px;
}

.other-options-empty {
  margin: 0;
  font-size: 12px;
  color: var(--app-text-muted);
  text-align: center;
}

/* Welcome Dialog */
.welcome-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 600;
  color: var(--app-text-secondary);
}

.welcome-header i {
  font-size: 24px;
  color: var(--app-primary);
}

.welcome-content {
  color: var(--app-text-secondary);
}

.welcome-content > p {
  margin: 0 0 24px 0;
  font-size: 14px;
  color: var(--app-text-muted);
  line-height: 1.5;
}

.note-types {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.note-type {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background: var(--app-bg-tertiary);
  border-radius: 8px;
}

.note-type > i {
  font-size: 20px;
  color: var(--app-text-muted);
  margin-top: 2px;
}

.note-type-info h4 {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--app-text-secondary);
}

.note-type-info p {
  margin: 0;
  font-size: 13px;
  color: var(--app-text-muted);
}

.welcome-tips {
  padding: 16px;
  background: var(--app-primary-bg);
  border: 1px solid var(--app-primary);
  border-radius: 8px;
}

.welcome-tips h4 {
  margin: 0 0 12px 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--app-primary);
}

.welcome-tips ul {
  margin: 0;
  padding-left: 20px;
}

.welcome-tips li {
  font-size: 13px;
  color: var(--app-text-muted);
  margin-bottom: 8px;
}

.welcome-tips li:last-child {
  margin-bottom: 0;
}

.welcome-tips kbd {
  display: inline-block;
  padding: 2px 6px;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
  color: var(--app-text-secondary);
}

.welcome-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.dont-show-again {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--app-text-muted);
  cursor: pointer;
}
</style>
