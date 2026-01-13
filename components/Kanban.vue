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
          <span class="column-count">
            <i v-if="loading" class="pi pi-spin pi-spinner count-loader" />
            <template v-else>{{ column.cards?.length || 0 }}</template>
          </span>
        </div>

        <div class="cards-container">
          <!-- Loading skeleton when no cards yet -->
          <template v-if="loading && !column.cards?.length">
            <div v-for="i in 2" :key="i" class="card-skeleton" />
          </template>

          <!-- Cards container -->
          <div v-else class="virtual-scroll-container">
            <draggable
              v-model="column.cards"
              :group="{ name: 'cards', pull: true, put: true }"
              item-key="_id"
              tag="div"
              class="draggable-container"
              :class="{ 'is-empty': !column.cards?.length }"
              :animation="150"
              ghost-class="ghost-card"
              drag-class="dragging-card"
              @end="onDragEnd"
            >
              <template #item="{ element }">
                <div class="card-wrapper" :data-card-id="element._id">
                  <KanbanCard
                    :card="element"
                    :multiple="multiple"
                    @change="cardChanged"
                  />
                </div>
              </template>
            </draggable>

            <div v-if="!loading && !column.cards?.length" class="empty-column-msg">
              <span>Nenhum card</span>
            </div>
          </div>
        </div>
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
  loading: {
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
  console.time('[PERF] Kanban updateColumns')
  const cols = JSON.parse(JSON.stringify(columns))
  for (const cid of Object.keys(cols)) {
    cols[cid].id = cid
    cols[cid].cards = props.cards.filter(card =>
      cols[cid].status.find(status => status.id === card.status)
    )
  }
  columnsWithCards.value = cols
  console.timeEnd('[PERF] Kanban updateColumns')
  console.log(`[PERF] Kanban received ${props.cards.length} cards`)
}

// Watch for card changes and update columns
// Use cards.length as trigger to avoid deep watching entire array
watch(() => [props.cards, props.cards.length], () => {
  updateColumns()
}, { immediate: true })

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
  // Get card ID from the wrapper's data attribute
  const cardEl = evt.item
  const cardId = cardEl?.dataset?.cardId || cardEl?.querySelector('[id]')?.id

  if (!cardId) {
    console.warn('Could not find card ID from drag event', cardEl)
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
  const statusChanged = card.status !== newStatus

  // Build updates for all cards in the target column with new order
  const targetColumn = columnsWithCards.value[newColumnId]
  const updates = targetColumn.cards.map((c, index) => ({
    _id: c._id,
    order: index,
    // Only include status for the moved card if it changed columns
    ...(c._id === cardId && statusChanged ? { status: newStatus } : {})
  }))

  try {
    await $fetch('/api/cards/reorder', {
      method: 'POST',
      headers: getAuthHeader(),
      body: { updates },
    })
    emit('change', card)
  } catch (error) {
    console.error('Error reordering cards:', error)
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
  min-width: 28px;
  text-align: center;
}

.count-loader {
  font-size: 0.7rem;
}

.cards-container {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 100px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-top: 8px;
  padding-left: 2px;
  padding-right: 2px;
}

.virtual-scroll-container {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  position: relative;
}

.draggable-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 50px;
}

.draggable-container.is-empty {
  flex: 1;
  min-height: 100%;
}

/* Card wrapper with content-visibility for lazy rendering */
.card-wrapper {
  content-visibility: auto;
  contain-intrinsic-size: 0 120px;
  padding-top: 6px; /* Space for date badge that overflows */
}

/* Loading skeleton */
.card-skeleton {
  height: 100px;
  background: linear-gradient(
    90deg,
    var(--app-bg-tertiary) 25%,
    var(--app-bg-secondary) 50%,
    var(--app-bg-tertiary) 75%
  );
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 8px;
  margin-bottom: 0.75rem;
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.empty-column-msg {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  color: #484f58;
  font-size: 0.85rem;
  pointer-events: none;
}

/* Ensure hover styles work through wrappers */
.card-wrapper :deep(.kanban-card:hover) {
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
