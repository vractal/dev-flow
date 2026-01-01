<template>
  <div :class="['wiki-page', { docked: isWikiSidebarDocked }]">
    <WikiSidebar />
    <div class="wiki-content">
      <div class="empty-state">
        <i class="pi pi-book empty-icon" />
        <h3>Selecione uma nota</h3>
        <p>Escolha uma nota na barra lateral ou crie uma nova</p>
        <div class="empty-actions">
          <Button
            label="Nova Nota"
            icon="pi pi-file-plus"
            @click="createNote('markdown')"
          />
          <Button
            label="Nova Pagina"
            icon="pi pi-th-large"
            severity="secondary"
            outlined
            @click="createNote('page')"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useWikiStore } from '~/stores/wiki'
import { useMainStore } from '~/stores/main'

const router = useRouter()
const wikiStore = useWikiStore()
const mainStore = useMainStore()
const { isWikiSidebarDocked } = useUserPreferences()

const activeOrgId = computed(() => mainStore.organization?._id)

// Check for home page redirect when org is available
watch(activeOrgId, (orgId) => {
  if (orgId) {
    const homeNoteId = wikiStore.getHomeNoteId(orgId)
    if (homeNoteId) {
      router.replace(`/wiki/${homeNoteId}`)
    }
  }
}, { immediate: true })

async function createNote(type: 'markdown' | 'page') {
  if (!activeOrgId.value) return

  try {
    const note = await wikiStore.createNote({
      organization: activeOrgId.value,
      folder: null,
      title: '',
      type,
      content: type === 'markdown' ? '' : undefined,
      blocks: type === 'page' ? [] : undefined,
    })
    router.push(`/wiki/${note.id}`)
  } catch (error) {
    console.error('Failed to create note:', error)
  }
}
</script>

<style scoped>
.wiki-page {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 1.5rem;
  height: calc(100vh - 64px);
  padding: 1rem 1.5rem 1.5rem;
  overflow: hidden;
  align-items: start;
}

.wiki-page.docked {
  grid-template-columns: 320px 1fr;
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
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state {
  text-align: center;
  color: var(--app-text-muted);
  padding: 40px;
}

.empty-icon {
  font-size: 48px;
  opacity: 0.4;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 500;
  color: var(--app-text-secondary);
}

.empty-state p {
  margin: 0 0 24px 0;
  font-size: 14px;
}

.empty-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
</style>
