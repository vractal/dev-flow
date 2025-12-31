<template>
  <div class="tree-item">
    <div
      :class="['tree-row', { selected: isSelected, 'is-folder': true, dragging: isDragging, 'drag-over': isDragOver }]"
      draggable="true"
      @click="handleClick"
      @dblclick="handleDoubleClick"
      @dragstart="onDragStart"
      @dragend="onDragEnd"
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
      <i :class="['item-icon', folder.icon || 'pi pi-folder-open']" :style="iconStyle" />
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
        <i class="pi pi-folder-open folder-icon" />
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

// Focus subfolder input when creating
watch(() => props.creatingSubfolder, (creating) => {
  if (creating) {
    subfolderName.value = ''
    nextTick(() => {
      subfolderInput.value?.focus()
    })
  }
})

const isExpanded = computed(() => wikiStore.expandedFolders.has(props.folder.id))
const isSelected = computed(
  () => wikiStore.selectedItem?.type === 'folder' && wikiStore.selectedItem?.id === props.folder.id
)
const childFolders = computed(() => wikiStore.getFolderChildren(props.folder.id))
const folderNotes = computed(() => wikiStore.getFolderNotes(props.folder.id))
const hasChildren = computed(() => childFolders.value.length > 0 || folderNotes.value.length > 0)

const iconStyle = computed(() => {
  if (props.folder.color) {
    return { color: props.folder.color }
  }
  return {}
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
  event.dataTransfer?.setData('text/plain', JSON.stringify({
    type: 'folder',
    id: props.folder.id,
  }))
  event.dataTransfer!.effectAllowed = 'move'
}

function onDragEnd() {
  isDragging.value = false
}

function onDragOver(event: DragEvent) {
  const data = event.dataTransfer?.types.includes('text/plain')
  if (data) {
    isDragOver.value = true
    event.dataTransfer!.dropEffect = 'move'
  }
}

function onDragLeave() {
  isDragOver.value = false
}

async function onDrop(event: DragEvent) {
  isDragOver.value = false
  const dataStr = event.dataTransfer?.getData('text/plain')
  if (!dataStr) return

  try {
    const data = JSON.parse(dataStr)

    // Don't drop on itself
    if (data.type === 'folder' && data.id === props.folder.id) return

    // Don't drop parent into child (would create circular reference)
    if (data.type === 'folder') {
      const isChild = wikiStore.isFolderDescendant(props.folder.id, data.id)
      if (isChild) return
    }

    if (data.type === 'note') {
      await wikiStore.updateNote(data.id, { folder: props.folder.id })
    } else if (data.type === 'folder') {
      await wikiStore.updateFolder(data.id, { parent: props.folder.id })
    }

    // Expand folder to show dropped item
    if (!isExpanded.value) {
      wikiStore.toggleFolder(props.folder.id)
    }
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
  background: rgba(255, 255, 255, 0.05);
}

.tree-row.selected {
  background: rgba(2, 211, 95, 0.1);
}

.tree-row.dragging {
  opacity: 0.5;
}

.tree-row.drag-over {
  background: rgba(2, 211, 95, 0.15);
  outline: 2px dashed #02d35f;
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
  color: #8b949e;
  cursor: pointer;
  border-radius: 6px;
  transition: transform 0.15s, background 0.15s;
}

.expand-btn:hover {
  background: rgba(255, 255, 255, 0.1);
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

.item-icon {
  font-size: 20px;
  color: #f0c14b;
  width: 24px;
  text-align: center;
}

.item-name {
  flex: 1;
  font-size: 0.95rem;
  font-weight: 600;
  color: #e6edf3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: 0.2px;
}

.name-input {
  flex: 1;
  background: #21262d;
  border: 1px solid #30363d;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 14px;
  color: #c9d1d9;
  outline: none;
}

.name-input:focus {
  border-color: #02d35f;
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
  color: #8b949e;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.15s, color 0.15s;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #c9d1d9;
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
  background: rgba(2, 211, 95, 0.05);
  border: 1px solid rgba(2, 211, 95, 0.2);
}

.inline-folder-create .folder-icon {
  font-size: 18px;
  color: #f0c14b;
}

.inline-folder-input {
  flex: 1;
  background: #0d1117;
  border: 1px solid #30363d;
  border-radius: 6px;
  padding: 5px 10px;
  font-size: 14px;
  font-weight: 500;
  color: #c9d1d9;
  outline: none;
}

.inline-folder-input:focus {
  border-color: #02d35f;
}

.inline-folder-input::placeholder {
  color: #6e7681;
  font-weight: 400;
}
</style>
