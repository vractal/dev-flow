<template>
  <div class="block-editor" @click="handleEditorClick">
    <div
      v-for="(block, index) in modelValue"
      :key="block.id"
      :class="['block', `block-${block.type}`, { focused: focusedBlockId === block.id }]"
      @click.stop="focusBlock(block.id)"
    >
      <div class="block-handle" draggable="true" @dragstart="handleDragStart(index, $event)">
        <i class="pi pi-grip-vertical" />
      </div>

      <div class="block-content">
        <!-- Paragraph -->
        <div
          v-if="block.type === 'paragraph'"
          ref="blockRefs"
          :data-block-id="block.id"
          contenteditable
          class="editable-content paragraph"
          :placeholder="index === 0 && !block.content ? 'Start writing, or type / for commands...' : ''"
          @input="handleInput(block.id, $event)"
          @keydown="handleKeydown(block.id, index, $event)"
          @paste="handlePaste(block.id, $event)"
          v-text="block.content"
        />

        <!-- Headings -->
        <component
          :is="'h' + (block.properties?.level || 1)"
          v-else-if="block.type === 'heading'"
          ref="blockRefs"
          :data-block-id="block.id"
          contenteditable
          class="editable-content heading"
          placeholder="Heading"
          @input="handleInput(block.id, $event)"
          @keydown="handleKeydown(block.id, index, $event)"
          @paste="handlePaste(block.id, $event)"
          v-text="block.content"
        />

        <!-- Todo -->
        <div v-else-if="block.type === 'todo'" class="todo-block">
          <button
            :class="['todo-checkbox', { checked: block.properties?.checked }]"
            @click.stop="toggleTodo(block.id)"
          >
            <i v-if="block.properties?.checked" class="pi pi-check" />
          </button>
          <div
            ref="blockRefs"
            :data-block-id="block.id"
            contenteditable
            :class="['editable-content todo-content', { checked: block.properties?.checked }]"
            placeholder="To-do"
            @input="handleInput(block.id, $event)"
            @keydown="handleKeydown(block.id, index, $event)"
            @paste="handlePaste(block.id, $event)"
            v-text="block.content"
          />
        </div>

        <!-- List -->
        <div v-else-if="block.type === 'list'" class="list-block">
          <span class="list-marker">
            {{ block.properties?.ordered ? `${index + 1}.` : '-' }}
          </span>
          <div
            ref="blockRefs"
            :data-block-id="block.id"
            contenteditable
            class="editable-content list-content"
            placeholder="List item"
            @input="handleInput(block.id, $event)"
            @keydown="handleKeydown(block.id, index, $event)"
            @paste="handlePaste(block.id, $event)"
            v-text="block.content"
          />
        </div>

        <!-- Code -->
        <div v-else-if="block.type === 'code'" class="code-block">
          <div class="code-header">
            <span class="code-lang">{{ block.properties?.language || 'plain text' }}</span>
          </div>
          <pre
            ref="blockRefs"
            :data-block-id="block.id"
            contenteditable
            class="editable-content code-content"
            placeholder="Write code..."
            @input="handleInput(block.id, $event)"
            @keydown="handleKeydown(block.id, index, $event)"
            @paste="handlePaste(block.id, $event)"
            v-text="block.content"
          />
        </div>

        <!-- Quote -->
        <blockquote v-else-if="block.type === 'quote'" class="quote-block">
          <div
            ref="blockRefs"
            :data-block-id="block.id"
            contenteditable
            class="editable-content quote-content"
            placeholder="Quote"
            @input="handleInput(block.id, $event)"
            @keydown="handleKeydown(block.id, index, $event)"
            @paste="handlePaste(block.id, $event)"
            v-text="block.content"
          />
        </blockquote>

        <!-- Divider -->
        <hr v-else-if="block.type === 'divider'" class="divider-block" />
      </div>

      <div class="block-actions">
        <button class="block-action-btn" title="Add block" @click.stop="addBlockAfter(index)">
          <i class="pi pi-plus" />
        </button>
        <button class="block-action-btn" title="Delete block" @click.stop="deleteBlock(index)">
          <i class="pi pi-trash" />
        </button>
      </div>
    </div>

    <!-- Empty state / Add first block -->
    <div v-if="modelValue.length === 0" class="empty-editor" @click="addFirstBlock">
      <i class="pi pi-plus-circle" />
      <span>Click to add your first block</span>
    </div>

    <!-- Command menu -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showCommandMenu"
          class="command-menu"
          :style="commandMenuPosition"
        >
          <div class="command-search">
            <input
              ref="commandSearchRef"
              v-model="commandSearch"
              type="text"
              placeholder="Filter commands..."
              @keydown.escape="closeCommandMenu"
              @keydown.enter="selectCommand(filteredCommands[selectedCommandIndex])"
              @keydown.up.prevent="selectedCommandIndex = Math.max(0, selectedCommandIndex - 1)"
              @keydown.down.prevent="selectedCommandIndex = Math.min(filteredCommands.length - 1, selectedCommandIndex + 1)"
            />
          </div>
          <div class="command-list">
            <button
              v-for="(cmd, i) in filteredCommands"
              :key="cmd.type"
              :class="['command-item', { selected: i === selectedCommandIndex }]"
              @click="selectCommand(cmd)"
              @mouseenter="selectedCommandIndex = i"
            >
              <i :class="cmd.icon" />
              <div class="command-info">
                <span class="command-name">{{ cmd.name }}</span>
                <span class="command-desc">{{ cmd.description }}</span>
              </div>
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { IBlock } from '~/stores/wiki'

const props = defineProps<{
  modelValue: IBlock[]
}>()

const emit = defineEmits<{
  'update:modelValue': [blocks: IBlock[]]
}>()

const focusedBlockId = ref<string | null>(null)
const showCommandMenu = ref(false)
const commandSearch = ref('')
const selectedCommandIndex = ref(0)
const commandMenuPosition = ref({ top: '0px', left: '0px' })
const commandSearchRef = ref<HTMLInputElement>()
const pendingBlockIndex = ref<number | null>(null)

const commands = [
  { type: 'paragraph', name: 'Text', icon: 'pi pi-align-left', description: 'Plain text block' },
  { type: 'heading', name: 'Heading 1', icon: 'pi pi-heading', description: 'Large section heading', props: { level: 1 } },
  { type: 'heading', name: 'Heading 2', icon: 'pi pi-heading', description: 'Medium section heading', props: { level: 2 } },
  { type: 'heading', name: 'Heading 3', icon: 'pi pi-heading', description: 'Small section heading', props: { level: 3 } },
  { type: 'todo', name: 'To-do', icon: 'pi pi-check-square', description: 'Task with checkbox' },
  { type: 'list', name: 'Bullet list', icon: 'pi pi-list', description: 'Unordered list item', props: { ordered: false } },
  { type: 'list', name: 'Numbered list', icon: 'pi pi-sort-numeric-up', description: 'Ordered list item', props: { ordered: true } },
  { type: 'code', name: 'Code', icon: 'pi pi-code', description: 'Code block' },
  { type: 'quote', name: 'Quote', icon: 'pi pi-comment', description: 'Quotation block' },
  { type: 'divider', name: 'Divider', icon: 'pi pi-minus', description: 'Horizontal line' },
]

const filteredCommands = computed(() => {
  if (!commandSearch.value) return commands
  const query = commandSearch.value.toLowerCase()
  return commands.filter(cmd =>
    cmd.name.toLowerCase().includes(query) ||
    cmd.description.toLowerCase().includes(query)
  )
})

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

function createBlock(type: string, content = '', properties?: Record<string, any>): IBlock {
  return {
    id: generateId(),
    type: type as IBlock['type'],
    content,
    properties,
  }
}

function updateBlocks(newBlocks: IBlock[]) {
  emit('update:modelValue', newBlocks)
}

function focusBlock(id: string) {
  focusedBlockId.value = id
  nextTick(() => {
    const el = document.querySelector(`[data-block-id="${id}"]`) as HTMLElement
    if (el) {
      el.focus()
      // Place cursor at end
      const range = document.createRange()
      range.selectNodeContents(el)
      range.collapse(false)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
    }
  })
}

function handleInput(blockId: string, event: Event) {
  const target = event.target as HTMLElement
  const content = target.textContent || ''

  const newBlocks = props.modelValue.map(block =>
    block.id === blockId ? { ...block, content } : block
  )
  updateBlocks(newBlocks)
}

function handleKeydown(blockId: string, index: number, event: KeyboardEvent) {
  const target = event.target as HTMLElement
  const content = target.textContent || ''

  // Handle / command
  if (event.key === '/' && content === '') {
    event.preventDefault()
    pendingBlockIndex.value = index
    openCommandMenu(target)
    return
  }

  // Handle Enter to create new block
  if (event.key === 'Enter' && !event.shiftKey) {
    const block = props.modelValue[index]
    if (block.type !== 'code') {
      event.preventDefault()
      addBlockAfter(index)
      return
    }
  }

  // Handle Backspace at start of block
  if (event.key === 'Backspace') {
    const sel = window.getSelection()
    if (sel && sel.anchorOffset === 0 && sel.focusOffset === 0 && content === '') {
      event.preventDefault()
      if (props.modelValue.length > 1) {
        deleteBlock(index)
        if (index > 0) {
          focusBlock(props.modelValue[index - 1].id)
        }
      }
      return
    }
  }

  // Handle arrow navigation between blocks
  if (event.key === 'ArrowUp' && index > 0) {
    const sel = window.getSelection()
    if (sel && sel.anchorOffset === 0) {
      event.preventDefault()
      focusBlock(props.modelValue[index - 1].id)
    }
  }

  if (event.key === 'ArrowDown' && index < props.modelValue.length - 1) {
    const sel = window.getSelection()
    if (sel && sel.anchorOffset === content.length) {
      event.preventDefault()
      focusBlock(props.modelValue[index + 1].id)
    }
  }
}

function handlePaste(blockId: string, event: ClipboardEvent) {
  event.preventDefault()
  const text = event.clipboardData?.getData('text/plain') || ''
  document.execCommand('insertText', false, text)
}

function toggleTodo(blockId: string) {
  const newBlocks = props.modelValue.map(block => {
    if (block.id === blockId) {
      return {
        ...block,
        properties: {
          ...block.properties,
          checked: !block.properties?.checked,
        },
      }
    }
    return block
  })
  updateBlocks(newBlocks)
}

function addBlockAfter(index: number) {
  const newBlock = createBlock('paragraph')
  const newBlocks = [...props.modelValue]
  newBlocks.splice(index + 1, 0, newBlock)
  updateBlocks(newBlocks)
  nextTick(() => focusBlock(newBlock.id))
}

function deleteBlock(index: number) {
  if (props.modelValue.length <= 1) return
  const newBlocks = props.modelValue.filter((_, i) => i !== index)
  updateBlocks(newBlocks)
}

function addFirstBlock() {
  const newBlock = createBlock('paragraph')
  updateBlocks([newBlock])
  nextTick(() => focusBlock(newBlock.id))
}

function handleEditorClick() {
  if (props.modelValue.length === 0) {
    addFirstBlock()
  }
}

function handleDragStart(index: number, event: DragEvent) {
  event.dataTransfer?.setData('text/plain', index.toString())
}

function openCommandMenu(element: HTMLElement) {
  const rect = element.getBoundingClientRect()
  commandMenuPosition.value = {
    top: `${rect.bottom + 4}px`,
    left: `${rect.left}px`,
  }
  showCommandMenu.value = true
  commandSearch.value = ''
  selectedCommandIndex.value = 0
  nextTick(() => commandSearchRef.value?.focus())
}

function closeCommandMenu() {
  showCommandMenu.value = false
  pendingBlockIndex.value = null
}

function selectCommand(cmd: typeof commands[0]) {
  if (pendingBlockIndex.value === null) return

  const newBlock = createBlock(cmd.type, '', cmd.props)
  const newBlocks = [...props.modelValue]
  newBlocks[pendingBlockIndex.value] = newBlock
  updateBlocks(newBlocks)

  closeCommandMenu()
  nextTick(() => focusBlock(newBlock.id))
}

// Close command menu on click outside
onMounted(() => {
  document.addEventListener('click', (e) => {
    if (showCommandMenu.value && !(e.target as HTMLElement).closest('.command-menu')) {
      closeCommandMenu()
    }
  })
})
</script>

<style scoped>
.block-editor {
  min-height: 300px;
  padding: 16px 0;
}

.block {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 4px 0;
  border-radius: 4px;
  transition: background 0.15s;
}

.block:hover {
  background: rgba(255, 255, 255, 0.02);
}

.block.focused {
  background: rgba(255, 255, 255, 0.03);
}

.block-handle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-top: 2px;
  color: #6e7681;
  cursor: grab;
  opacity: 0;
  transition: opacity 0.15s;
}

.block:hover .block-handle {
  opacity: 1;
}

.block-handle:active {
  cursor: grabbing;
}

.block-content {
  flex: 1;
  min-width: 0;
}

.editable-content {
  outline: none;
  min-height: 1.5em;
  line-height: 1.5;
  color: var(--app-text-secondary);
}

.editable-content:empty::before {
  content: attr(placeholder);
  color: #6e7681;
  pointer-events: none;
}

.paragraph {
  font-size: 14px;
}

.heading {
  margin: 0;
  font-weight: 600;
}

h1.heading {
  font-size: 28px;
  margin-top: 24px;
}

h2.heading {
  font-size: 22px;
  margin-top: 20px;
}

h3.heading {
  font-size: 18px;
  margin-top: 16px;
}

.todo-block {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.todo-checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-top: 3px;
  padding: 0;
  background: transparent;
  border: 2px solid var(--app-border-color);
  border-radius: 4px;
  color: transparent;
  cursor: pointer;
  transition: all 0.15s;
}

.todo-checkbox:hover {
  border-color: var(--app-text-muted);
}

.todo-checkbox.checked {
  background: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
}

.todo-checkbox i {
  font-size: 10px;
}

.todo-content {
  flex: 1;
}

.todo-content.checked {
  text-decoration: line-through;
  color: #6e7681;
}

.list-block {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.list-marker {
  color: var(--app-text-muted);
  min-width: 16px;
}

.list-content {
  flex: 1;
}

.code-block {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  overflow: hidden;
}

.code-header {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background: var(--app-bg-tertiary);
  border-bottom: 1px solid var(--app-border-color);
}

.code-lang {
  font-size: 12px;
  color: var(--app-text-muted);
}

.code-content {
  padding: 12px;
  margin: 0;
  font-family: 'SF Mono', 'Consolas', monospace;
  font-size: 13px;
  white-space: pre-wrap;
  word-break: break-word;
}

.quote-block {
  margin: 0;
  padding-left: 16px;
  border-left: 4px solid var(--app-border-color);
}

.quote-content {
  color: var(--app-text-muted);
  font-style: italic;
}

.divider-block {
  margin: 16px 0;
  border: none;
  border-top: 1px solid var(--app-border-color);
}

.block-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.block:hover .block-actions {
  opacity: 1;
}

.block-action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  background: none;
  border: none;
  color: #6e7681;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.15s, color 0.15s;
}

.block-action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--app-text-secondary);
}

.empty-editor {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px;
  color: #6e7681;
  cursor: pointer;
  border: 2px dashed var(--app-border-color);
  border-radius: 8px;
  transition: border-color 0.15s, color 0.15s;
}

.empty-editor:hover {
  border-color: var(--app-text-muted);
  color: var(--app-text-muted);
}

.empty-editor i {
  font-size: 20px;
}

/* Command menu */
.command-menu {
  position: fixed;
  z-index: 1000;
  width: 280px;
  max-height: 300px;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

.command-search {
  padding: 8px;
  border-bottom: 1px solid var(--app-border-color);
}

.command-search input {
  width: 100%;
  padding: 8px 12px;
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 13px;
  outline: none;
}

.command-search input:focus {
  border-color: var(--app-primary);
}

.command-list {
  max-height: 240px;
  overflow-y: auto;
  padding: 4px;
}

.command-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  background: none;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}

.command-item:hover,
.command-item.selected {
  background: rgba(255, 255, 255, 0.05);
}

.command-item i {
  font-size: 16px;
  color: var(--app-text-muted);
  width: 24px;
  text-align: center;
}

.command-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.command-name {
  font-size: 13px;
  color: var(--app-text-secondary);
}

.command-desc {
  font-size: 11px;
  color: #6e7681;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s, transform 0.15s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
