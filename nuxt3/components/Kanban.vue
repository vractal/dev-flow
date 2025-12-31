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
        </draggable>
        <div v-if="!column.cards?.length" class="empty-column">
          <span>Nenhum card</span>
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
})

const emit = defineEmits(['change'])
const { getAuthHeader } = useAuth()

// Create reactive columns with cards
const columnsWithCards = computed(() => {
  const cols = JSON.parse(JSON.stringify(columns))
  for (const cid of Object.keys(cols)) {
    cols[cid].id = cid
    cols[cid].cards = props.cards.filter(card =>
      cols[cid].status.find(status => status.id === card.status)
    )
  }
  return cols
})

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
  const cardId = evt.item?.id || evt.item?.dataset?.id
  const card = props.cards.find(c => c._id === cardId)

  if (!card) return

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
  overflow-x: auto;
}

.kanban {
  display: flex;
  gap: 1rem;
  min-height: 500px;
  padding: 0;
  width: 100%;
}

.kanban-column {
  flex: 1;
  min-width: 250px;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #21262d;
  flex-shrink: 0;
}

.column-name {
  color: #c9d1d9;
  font-size: 0.9rem;
  font-weight: 600;
}

.column-count {
  background: #30363d;
  color: #8b949e;
  font-size: 0.75rem;
  padding: 0.25rem 0.625rem;
  border-radius: 10px;
}

.cards-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 200px;
  flex: 1;
}

.empty-column {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  color: #484f58;
  font-size: 0.85rem;
}

/* Drag and drop styles */
.ghost-card {
  opacity: 0.5;
  background: #21262d;
  border: 2px dashed #02d35f;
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
