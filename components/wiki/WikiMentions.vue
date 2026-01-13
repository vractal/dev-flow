<template>
  <Teleport to="body">
    <div
      v-if="visible && displayedPages.length > 0"
      ref="menuRef"
      class="mentions-dropdown"
      :style="positionStyle"
    >
      <button
        v-for="(page, i) in displayedPages"
        :key="page.id"
        :class="['mention-item', { selected: i === selectedIndex }]"
        @click="selectPage(page)"
        @mouseenter="selectedIndex = i"
      >
        <i :class="page.type === 'page' ? 'pi pi-th-large' : 'pi pi-file-edit'" />
        <span class="mention-title">{{ page.title || 'Sem titulo' }}</span>
      </button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useWikiStore, type INote } from '~/stores/wiki'

const props = defineProps<{
  visible: boolean
  position: { top: string; left: string }
  filter?: string
}>()

const emit = defineEmits<{
  close: []
  select: [page: INote, link: string]
}>()

const wikiStore = useWikiStore()
const selectedIndex = ref(0)
const menuRef = ref<HTMLElement>()

// Get view history from localStorage
function getViewHistory(): string[] {
  if (!import.meta.client) return []
  try {
    const history = localStorage.getItem('wiki_view_history')
    return history ? JSON.parse(history) : []
  } catch {
    return []
  }
}

// Sort by view history then by updated date, filter by search, limit to 6
const displayedPages = computed(() => {
  const viewHistory = getViewHistory()
  const filterText = (props.filter || '').toLowerCase().trim()

  let pages = [...(wikiStore.notes || [])]

  // Filter by search text
  if (filterText) {
    pages = pages.filter(note =>
      (note.title || '').toLowerCase().includes(filterText)
    )
  }

  return pages
    .map(note => ({
      ...note,
      viewIndex: viewHistory.indexOf(note.id),
    }))
    .sort((a, b) => {
      if (a.viewIndex !== -1 && b.viewIndex !== -1) {
        return a.viewIndex - b.viewIndex
      }
      if (a.viewIndex !== -1) return -1
      if (b.viewIndex !== -1) return 1
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
    .slice(0, 6)
})

// Adjust position to stay within viewport
const positionStyle = computed(() => {
  const top = parseInt(props.position.top) || 0
  const left = parseInt(props.position.left) || 0

  const menuHeight = 220
  const menuWidth = 240

  // Keep within viewport bounds
  const adjustedTop = top + menuHeight > window.innerHeight
    ? Math.max(10, top - menuHeight - 30)
    : top
  const adjustedLeft = Math.min(Math.max(10, left), window.innerWidth - menuWidth - 10)

  return {
    top: `${adjustedTop}px`,
    left: `${adjustedLeft}px`,
  }
})

function selectPage(page: INote) {
  const title = page.title || 'Sem titulo'
  const link = `[${title}](/wiki/${page.id})`
  emit('select', page, link)
  emit('close')
}

// Keyboard navigation
function handleKeydown(e: KeyboardEvent) {
  if (!props.visible) return

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    selectedIndex.value = Math.min(displayedPages.value.length - 1, selectedIndex.value + 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    selectedIndex.value = Math.max(0, selectedIndex.value - 1)
  } else if (e.key === 'Enter' && displayedPages.value[selectedIndex.value]) {
    e.preventDefault()
    e.stopPropagation()
    selectPage(displayedPages.value[selectedIndex.value])
  } else if (e.key === 'Escape') {
    e.preventDefault()
    emit('close')
  }
}

// Reset selection when visible or filter changes
watch([() => props.visible, () => props.filter], ([visible]) => {
  if (visible) {
    selectedIndex.value = 0
  }
})

// Click outside to close
onMounted(() => {
  document.addEventListener('keydown', handleKeydown, true)
  const handleClickOutside = (e: MouseEvent) => {
    if (props.visible && menuRef.value && !menuRef.value.contains(e.target as Node)) {
      emit('close')
    }
  }
  document.addEventListener('mousedown', handleClickOutside)

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown, true)
    document.removeEventListener('mousedown', handleClickOutside)
  })
})
</script>

<style scoped>
.mentions-dropdown {
  position: fixed;
  z-index: 9999;
  min-width: 180px;
  max-width: 240px;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  padding: 4px;
}

.mention-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 10px;
  background: none;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  text-align: left;
  transition: background 0.1s;
}

.mention-item:hover,
.mention-item.selected {
  background: rgba(255, 255, 255, 0.08);
}

.mention-item i {
  font-size: 12px;
  color: var(--app-text-muted);
  flex-shrink: 0;
}

.mention-title {
  font-size: 13px;
  color: var(--app-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
