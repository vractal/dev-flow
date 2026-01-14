<template>
  <div class="tree-item">
    <div
      :class="['tree-row', { selected: isSelected, 'is-folder': true, dragging: isDragging, 'drag-over': isDragOver }]"
      draggable="true"
      @click="handleClick"
      @dblclick="handleDoubleClick"
      @dragstart="onDragStart"
      @dragend="onDragEnd"
      @dragenter="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
    >
      <button
        class="expand-btn"
        :class="{ expanded: isExpanded, hidden: !hasChildren && !creatingSubfolder }"
        @click.stop="toggleExpand"
      >
        <i class="pi pi-chevron-right" />
      </button>
      <span class="folder-icon-wrapper" :style="iconStyle">
        <svg
          v-if="isExpanded"
          class="folder-svg"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <!-- Open folder -->
          <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V6h5.17l2 2H20v10z" opacity="0.3"/>
          <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V6h5.17l2 2H20v10z"/>
        </svg>
        <svg
          v-else
          class="folder-svg"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <!-- Closed folder -->
          <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" opacity="0.3"/>
          <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V6h5.17l2 2H20v10z"/>
        </svg>
      </span>
      <span v-if="!editing" class="item-name">{{ folder.name }}</span>
      <input
        v-else
        ref="nameInput"
        v-model="editName"
        class="name-input"
        @blur="finishEdit"
        @keydown.enter="finishEdit"
        @keydown.escape="cancelEdit"
        @click.stop
      />
      <div class="item-actions">
        <button class="action-btn" title="Nova nota" @click.stop="createNote">
          <i class="pi pi-file-plus" />
        </button>
        <button class="action-btn" title="Nova pasta" @click.stop="createSubfolder">
          <i class="pi pi-folder-plus" />
        </button>
        <button class="action-btn" title="Mais" @click.stop="showMenu">
          <i class="pi pi-ellipsis-h" />
        </button>
      </div>
    </div>

    <div v-if="isExpanded || creatingSubfolder" class="tree-children">
      <!-- Inline subfolder creation -->
      <div v-if="creatingSubfolder" class="inline-folder-create">
        <span class="folder-icon-wrapper">
          <svg class="folder-svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V6h5.17l2 2H20v10z" opacity="0.3"/>
            <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V6h5.17l2 2H20v10z"/>
          </svg>
        </span>
        <input
          ref="subfolderInput"
          v-model="subfolderName"
          type="text"
          class="inline-folder-input"
          placeholder="Nome da pasta..."
          @blur="confirmSubfolder"
          @keydown.enter="confirmSubfolder"
          @keydown.escape="cancelSubfolder"
        />
      </div>

      <FolderTreeItem
        v-for="child in childFolders"
        :key="child.id"
        :folder="child"
        :creating-subfolder="creatingFolderParentId === child.id"
        :creating-folder-parent-id="creatingFolderParentId"
        @create-note="$emit('create-note', $event)"
        @create-folder="$emit('create-folder', $event)"
        @confirm-subfolder="(name) => $emit('confirm-subfolder', name)"
        @cancel-subfolder="$emit('cancel-subfolder')"
      />
      <NoteTreeItem
        v-for="note in folderNotes"
        :key="note.id"
        :note="note"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useWikiStore, type IFolder } from '~/stores/wiki'

const props = defineProps<{
  folder: IFolder
  creatingSubfolder?: boolean
  creatingFolderParentId?: string | null
}>()

const emit = defineEmits<{
  'create-note': [folderId: string]
  'create-folder': [parentId: string]
  'confirm-subfolder': [name: string]
  'cancel-subfolder': []
}>()

const router = useRouter()
const wikiStore = useWikiStore()

const editing = ref(false)
const editName = ref('')
const nameInput = ref<HTMLInputElement>()
const subfolderInput = ref<HTMLInputElement>()
const subfolderName = ref('')
const isDragging = ref(false)
const isDragOver = ref(false)
const dragEnterCounter = ref(0) // Track nested drag events

// Focus subfolder input when creating
watch(() => props.creatingSubfolder, (creating) => {
  if (creating) {
    subfolderName.value = ''
    nextTick(() => {
      subfolderInput.value?.focus()
    })
  }
})

const isExpanded = computed(() => !!wikiStore.expandedFolders[props.folder.id])
const isSelected = computed(
  () => wikiStore.selectedItem?.type === 'folder' && wikiStore.selectedItem?.id === props.folder.id
)
// Merge HyperFolder children array with legacy parent field (handles partial migrations)
const childFolders = computed(() => {
  const childrenArray = props.folder.children || []
  const seenIds = new Set<string>()
  const result: typeof wikiStore.folders = []

  // First: get subfolders from HyperFolder children array (preserves order)
  const subfolderIds = childrenArray
    .filter(c => c.itemType === 'folder')
    .sort((a, b) => a.order - b.order)
    .map(c => c.item)

  for (const id of subfolderIds) {
    const folder = wikiStore.folders.find(f => f.id === id)
    if (folder && !seenIds.has(id)) {
      seenIds.add(id)
      result.push(folder)
    }
  }

  // Second: add any folders using legacy parent field (not already included)
  const legacyFolders = wikiStore.folders
    .filter(f => f.parent === props.folder.id && !seenIds.has(f.id))
    .sort((a, b) => a.order - b.order)

  for (const folder of legacyFolders) {
    result.push(folder)
  }

  return result
})

const folderNotes = computed(() => {
  const childrenArray = props.folder.children || []
  const seenIds = new Set<string>()
  const result: typeof wikiStore.notes = []

  // First: get notes from HyperFolder children array (preserves order)
  const noteIds = childrenArray
    .filter(c => c.itemType === 'note')
    .sort((a, b) => a.order - b.order)
    .map(c => c.item)

  for (const id of noteIds) {
    const note = wikiStore.notes.find(n => n.id === id)
    if (note && !seenIds.has(id)) {
      seenIds.add(id)
      result.push(note)
    }
  }

  // Second: add any notes using legacy folder field (not already included)
  const legacyNotes = wikiStore.notes
    .filter(n => n.folder === props.folder.id && !seenIds.has(n.id))

  for (const note of legacyNotes) {
    result.push(note)
  }

  return result
})

// Check both HyperFolder children array AND legacy parent/folder fields
const hasChildren = computed(() => {
  // Check HyperFolder children array
  if ((props.folder.children || []).length > 0) return true
  // Check for subfolders using legacy parent field
  if (wikiStore.folders.some(f => f.parent === props.folder.id)) return true
  // Check for notes using legacy folder field
  if (wikiStore.notes.some(n => n.folder === props.folder.id)) return true
  return false
})

const iconStyle = computed(() => {
  if (props.folder.color) {
    return { color: props.folder.color }
  }
  return {}
})

const folderIcon = computed(() => {
  if (props.folder.icon) return props.folder.icon
  return isExpanded.value ? 'pi pi-folder-open' : 'pi pi-folder'
})

function toggleExpand() {
  wikiStore.toggleFolder(props.folder.id)
}

function handleClick() {
  wikiStore.selectItem('folder', props.folder.id)
  if (!isExpanded.value && hasChildren.value) {
    wikiStore.toggleFolder(props.folder.id)
  }
}

function handleDoubleClick() {
  startEdit()
}

function startEdit() {
  editing.value = true
  editName.value = props.folder.name
  nextTick(() => {
    nameInput.value?.focus()
    nameInput.value?.select()
  })
}

async function finishEdit() {
  if (editing.value && editName.value.trim() && editName.value !== props.folder.name) {
    await wikiStore.updateFolder(props.folder.id, { name: editName.value.trim() })
  }
  editing.value = false
}

function cancelEdit() {
  editing.value = false
  editName.value = props.folder.name
}

function createNote() {
  emit('create-note', props.folder.id)
}

function createSubfolder() {
  emit('create-folder', props.folder.id)
}

function confirmSubfolder() {
  emit('confirm-subfolder', subfolderName.value)
}

function cancelSubfolder() {
  emit('cancel-subfolder')
}

function showMenu() {
  // TODO: Context menu for rename, delete, move, etc.
}

function onDragStart(event: DragEvent) {
  isDragging.value = true
  dragEnterCounter.value = 0
  event.dataTransfer?.setData('text/plain', JSON.stringify({
    type: 'folder',
    id: props.folder.id,
  }))
  event.dataTransfer!.effectAllowed = 'move'
}

function onDragEnd() {
  isDragging.value = false
  dragEnterCounter.value = 0
  isDragOver.value = false
}

function onDragEnter(event: DragEvent) {
  const data = event.dataTransfer?.types.includes('text/plain')
  if (data) {
    dragEnterCounter.value++
    isDragOver.value = true
  }
}

function onDragOver(event: DragEvent) {
  const data = event.dataTransfer?.types.includes('text/plain')
  if (data) {
    event.dataTransfer!.dropEffect = 'move'
  }
}

function onDragLeave() {
  dragEnterCounter.value--
  if (dragEnterCounter.value <= 0) {
    dragEnterCounter.value = 0
    isDragOver.value = false
  }
}

function onDrop(event: DragEvent) {
  // CRITICAL: Stop propagation to prevent WikiSidebar's root drop handler from also firing
  event.stopPropagation()

  isDragOver.value = false
  dragEnterCounter.value = 0
  const dataStr = event.dataTransfer?.getData('text/plain')

  if (!dataStr) return

  try {
    const data = JSON.parse(dataStr)

    // Don't drop on itself
    if (data.type === 'folder' && data.id === props.folder.id) {
      return
    }

    // Don't drop parent into child (would create circular reference)
    if (data.type === 'folder') {
      const isChild = wikiStore.isFolderDescendant(props.folder.id, data.id)
      if (isChild) return
    }

    // Expand folder to show dropped item
    if (!isExpanded.value) {
      wikiStore.toggleFolder(props.folder.id)
    }

    // Use new moveItem action (HyperFolder style)
    wikiStore.moveItem(data.id, data.type, props.folder.id)
  } catch (e) {
    console.error('Drop error:', e)
  }
}
</script>

<style scoped>
.tree-item {
  user-select: none;
}

.tree-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}

.tree-row:hover {
  background: var(--app-bg-tertiary);
}

.tree-row.selected {
  background: var(--app-primary-bg);
}

.tree-row.dragging {
  opacity: 0.5;
}

.tree-row.drag-over {
  background: var(--app-primary-bg);
  outline: 2px dashed var(--app-primary);
  outline-offset: -2px;
}

.expand-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  background: none;
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 6px;
  transition: transform 0.15s, background 0.15s;
}

.expand-btn:hover {
  background: var(--app-bg-tertiary);
}

.expand-btn.expanded {
  transform: rotate(90deg);
}

.expand-btn.hidden {
  visibility: hidden;
}

.expand-btn i {
  font-size: 12px;
}

.folder-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: var(--app-warning);
  flex-shrink: 0;
}

.folder-svg {
  width: 22px;
  height: 22px;
  transition: transform 0.15s ease;
}

.tree-row:hover .folder-svg {
  transform: scale(1.05);
}

.item-name {
  flex: 1;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--app-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: -0.01em;
}

.name-input {
  flex: 1;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 14px;
  color: var(--app-text-secondary);
  outline: none;
}

.name-input:focus {
  border-color: var(--app-primary);
}

.item-actions {
  display: none;
  gap: 4px;
}

.tree-row:hover .item-actions {
  display: flex;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  background: none;
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.15s, color 0.15s;
}

.action-btn:hover {
  background: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.action-btn i {
  font-size: 14px;
}

.tree-children {
  padding-left: 24px;
}

/* Inline folder creation */
.inline-folder-create {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  margin: 2px 4px;
  border-radius: 8px;
  background: var(--app-primary-bg);
  border: 1px solid var(--app-primary);
}

.inline-folder-create .folder-icon {
  font-size: 18px;
  color: var(--app-warning);
}

.inline-folder-input {
  flex: 1;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  padding: 5px 10px;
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
</style>
