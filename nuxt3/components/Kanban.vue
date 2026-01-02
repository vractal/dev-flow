<template>
  <div class="kanban-wrapper">
    <div class="kanban">
      <div
        v-for="(column, columnId) in columnsWithCards"
        :key="columnId"
        class="kanban-column"
      >
        <div class="column-header">
          <span class="column-name">{{ column.name }}</span>
          <span class="column-count">{{ column.cards?.length || 0 }}</span>
        </div>

        <draggable
          v-model="column.cards"
          :group="{ name: 'cards', pull: true, put: true }"
          item-key="_id"
          tag="div"
          class="cards-container"
          :animation="150"
          ghost-class="ghost-card"
          drag-class="dragging-card"
          @end="onDragEnd"
        >
          <template #item="{ element }">
            <KanbanCard
              :card="element"
              :multiple="multiple"
              @change="cardChanged"
            />
          </template>
          <template #footer>
            <div v-if="!column.cards?.length" class="empty-column-msg">
              <span>Nenhum card</span>
            </div>
          </template>
        </draggable>
      </div>
    </div>
  </div>
</template>

<script setup>
import draggable from 'vuedraggable'
import columns from '~/content/columns.json'

const props = defineProps({
  cards: {
    type: Array,
    default: () => [],
  },
  multiple: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['change'])
const { getAuthHeader } = useAuth()

// Initialize columns structure
function initColumns() {
  const cols = JSON.parse(JSON.stringify(columns))
  for (const cid of Object.keys(cols)) {
    cols[cid].id = cid
    cols[cid].cards = []
  }
  return cols
}

// Create reactive columns with cards - use ref instead of computed for vuedraggable
const columnsWithCards = ref(initColumns())

// Update columns when cards change
function updateColumns() {
  const cols = JSON.parse(JSON.stringify(columns))
  for (const cid of Object.keys(cols)) {
    cols[cid].id = cid
    cols[cid].cards = props.cards.filter(card =>
      cols[cid].status.find(status => status.id === card.status)
    )
  }
  columnsWithCards.value = cols
}

// Watch for card changes and update columns
watch(() => props.cards, () => {
  updateColumns()
}, { immediate: true, deep: true })

// Find status for a column
function getColumnDefaultStatus(columnId) {
  const col = columns[columnId]
  return col?.status?.[0]?.id || 'backlog'
}

// Find which column a card belongs to based on its new position
function findColumnByCard(cardId) {
  for (const [colId, col] of Object.entries(columnsWithCards.value)) {
    if (col.cards?.find(c => c._id === cardId)) {
      return colId
    }
  }
  return null
}

async function onDragEnd(evt) {
  // Get card ID from the DOM element or from the dragged data
  const cardEl = evt.item
  const cardId = cardEl?.id || cardEl?.getAttribute('id') || cardEl?.dataset?.id

  if (!cardId) {
    console.warn('Could not find card ID from drag event')
    return
  }

  const card = props.cards.find(c => c._id === cardId)

  if (!card) {
    console.warn('Card not found in props.cards:', cardId)
    return
  }

  // Find which column the card was dropped into
  const toColumnEl = evt.to?.closest('.kanban-column')
  if (!toColumnEl) return

  // Get column index to find the column
  const allColumns = document.querySelectorAll('.kanban-column')
  const columnIndex = Array.from(allColumns).indexOf(toColumnEl)
  const columnIds = Object.keys(columns)
  const newColumnId = columnIds[columnIndex]

  if (!newColumnId) return

  const newStatus = getColumnDefaultStatus(newColumnId)

  if (card.status === newStatus) return

  try {
    await $fetch(`/api/cards/${card._id}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: { status: newStatus },
    })
    emit('change', card)
  } catch (error) {
    console.error('Error updating card status:', error)
    emit('change', card) // Refresh to revert
  }
}

function cardChanged(card) {
  emit('change', card)
}
</script>

<style scoped>
.kanban-wrapper {
  width: 100%;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}

.kanban {
  display: flex;
  gap: 1rem;
  height: 100%;
  padding: 0;
  width: 100%;
}

.kanban-column {
  flex: 1;
  min-width: 250px;
  max-height: 100%;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  overflow-x: hidden;
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--app-border-color);
  flex-shrink: 0;
}

.column-name {
  color: var(--app-text-primary);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.column-count {
  background: var(--app-bg-tertiary);
  color: var(--app-text-muted);
  font-size: 0.75rem;
  padding: 0.25rem 0.625rem;
  border-radius: 10px;
}

.cards-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex: 1;
  min-height: 100px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-top: 12px;
}

.empty-column-msg {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  color: #484f58;
  font-size: 0.85rem;
}

/* Ensure hover styles work through draggable wrapper */
:deep(.kanban-card:hover) {
  border-color: var(--app-primary);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
}

/* Drag and drop styles */
.ghost-card {
  opacity: 0.5;
  background: var(--app-bg-tertiary);
  border: 2px dashed var(--app-primary);
  border-radius: 8px;
}

.dragging-card {
  opacity: 0.9;
  transform: rotate(2deg);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

/* Responsive */
@media (max-width: 1200px) {
  .kanban-column {
    min-width: 280px;
    flex: none;
  }
}
</style>
