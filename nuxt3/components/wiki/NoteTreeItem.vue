<template>
  <div class="tree-item">
    <NuxtLink
      :to="`/wiki/${note.id}`"
      :class="['tree-row', { selected: isSelected, 'is-home': isHome, dragging: isDragging }]"
      draggable="true"
      @click="handleClick"
      @contextmenu.prevent="openContextMenu"
      @dragstart="onDragStart"
      @dragend="onDragEnd"
    >
      <span class="expand-spacer" />
      <i :class="['item-icon', noteIcon]" />
      <span class="item-name">{{ note.title || 'Sem titulo' }}</span>
      <div class="item-badges">
        <i v-if="isHome" class="pi pi-home home-badge" title="Pagina inicial" />
        <i v-if="isDashboard" class="pi pi-chart-bar dashboard-badge" title="Mostrado no dashboard" />
      </div>
      <div class="item-actions">
        <button class="action-btn" title="Mais opcoes" @click.stop.prevent="openContextMenu">
          <i class="pi pi-ellipsis-h" />
        </button>
      </div>
    </NuxtLink>

    <!-- Context Menu -->
    <Menu ref="contextMenu" :model="menuItems" :popup="true" />
  </div>
</template>

<script setup lang="ts">
import { useWikiStore, type INote } from '~/stores/wiki'

const props = defineProps<{
  note: INote
}>()

const wikiStore = useWikiStore()
const contextMenu = ref()

const isSelected = computed(
  () => wikiStore.selectedItem?.type === 'note' && wikiStore.selectedItem?.id === props.note.id
)

const isHome = computed(() => wikiStore.homeNoteId === props.note.id)
const isDashboard = computed(() => wikiStore.dashboardNoteIds.includes(props.note.id))

const noteIcon = computed(() => {
  if (props.note.icon) return props.note.icon
  return props.note.type === 'page' ? 'pi pi-th-large' : 'pi pi-file-edit'
})

const menuItems = computed(() => [
  {
    label: isHome.value ? 'Remover como inicial' : 'Definir como inicial',
    icon: 'pi pi-home',
    command: () => {
      if (isHome.value) {
        wikiStore.clearHomeNote()
      } else {
        wikiStore.setHomeNote(props.note.id)
      }
    },
  },
  {
    label: isDashboard.value ? 'Remover do dashboard' : 'Adicionar ao dashboard',
    icon: 'pi pi-chart-bar',
    command: () => {
      if (isDashboard.value) {
        wikiStore.removeDashboardNote(props.note.id)
      } else {
        wikiStore.addDashboardNote(props.note.id)
      }
    },
  },
  { separator: true },
  {
    label: 'Renomear',
    icon: 'pi pi-pencil',
    command: () => {
      // TODO: Implement rename
    },
  },
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    class: 'text-danger',
    command: async () => {
      if (confirm('Tem certeza que deseja excluir esta nota?')) {
        await wikiStore.deleteNote(props.note.id)
      }
    },
  },
])

const isDragging = ref(false)

function handleClick() {
  wikiStore.selectItem('note', props.note.id)
}

function openContextMenu(event: Event) {
  contextMenu.value?.toggle(event)
}

function onDragStart(event: DragEvent) {
  isDragging.value = true
  event.dataTransfer?.setData('text/plain', JSON.stringify({
    type: 'note',
    id: props.note.id,
  }))
  event.dataTransfer!.effectAllowed = 'move'
}

function onDragEnd() {
  isDragging.value = false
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
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
  text-decoration: none;
}

.tree-row:hover {
  background: rgba(255, 255, 255, 0.05);
}

.tree-row.selected,
.tree-row.router-link-active {
  background: rgba(2, 211, 95, 0.1);
}

.tree-row.is-home {
  border-left: 2px solid #02d35f;
  margin-left: -2px;
}

.tree-row.dragging {
  opacity: 0.5;
}

.expand-spacer {
  width: 24px;
}

.item-icon {
  font-size: 20px;
  color: #8b949e;
  width: 24px;
  text-align: center;
}

.item-name {
  flex: 1;
  font-size: 0.95rem;
  color: #c9d1d9;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-badges {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: 4px;
}

.home-badge {
  font-size: 12px;
  color: #02d35f;
}

.dashboard-badge {
  font-size: 12px;
  color: #58a6ff;
}

.item-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.tree-row:hover .item-actions {
  opacity: 1;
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
</style>
