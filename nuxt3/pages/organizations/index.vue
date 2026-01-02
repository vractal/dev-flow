<template>
  <div class="org-page">
    <div class="org-layout">
      <!-- Main Content -->
      <div class="org-main">
        <OrganizationInfo
          v-if="activeOrganization"
          :organization="activeOrganization"
          @updated="onOrgUpdated"
        />
        <div v-else class="empty-state">
          <i class="pi pi-building" />
          <p>Selecione uma organizacao</p>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="org-sidebar">
        <OrganizationsList :organizations="organizations" />
        <button class="btn-create" @click="showCreateModal = true">
          <i class="pi pi-plus" />
          Criar Organizacao
        </button>
      </div>
    </div>

    <!-- Create Organization Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
          <div class="modal-content">
            <div class="modal-header">
              <h3>Nova Organizacao</h3>
              <button class="modal-close" @click="showCreateModal = false">
                <i class="pi pi-times" />
              </button>
            </div>
            <div class="modal-body">
              <div class="form-field">
                <label>Nome</label>
                <input
                  v-model="newOrganization.name"
                  type="text"
                  class="form-input"
                  placeholder="Nome da organizacao"
                />
              </div>
              <div class="form-field">
                <label>Descricao <span class="optional">(opcional)</span></label>
                <textarea
                  v-model="newOrganization.description"
                  class="form-textarea"
                  placeholder="Descreva brevemente..."
                  rows="3"
                />
              </div>
            </div>
            <div class="modal-actions">
              <button class="btn-cancel" @click="showCreateModal = false">
                Cancelar
              </button>
              <button
                class="btn-submit"
                :disabled="!newOrganization.name.trim() || isCreating"
                @click="createOrganization"
              >
                <i v-if="isCreating" class="pi pi-spin pi-spinner" />
                Criar
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'

const { user, getAuthHeader, initAuth } = useAuth()
const mainStore = useMainStore()

const showCreateModal = ref(false)
const newOrganization = ref({ name: '', description: '' })
const isCreating = ref(false)

const organizations = computed(() => user.value?.organizations || [])
const activeOrganization = computed(() => mainStore.organization)

// Persist active organization ID
const activeOrgId = useCookie('active-org-id', {
  maxAge: 60 * 60 * 24 * 365, // 1 year
  sameSite: 'lax',
})

// Load saved organization on mount
onMounted(async () => {
  if (activeOrgId.value && !mainStore.organization) {
    try {
      await mainStore.loadOrganization(activeOrgId.value)
    } catch (error) {
      // Organization not found or no access, clear cookie
      activeOrgId.value = null
    }
  }
})

// Save active org ID when it changes
watch(() => mainStore.organization?._id, (newId) => {
  if (newId) {
    activeOrgId.value = newId
  }
})

async function createOrganization() {
  if (!newOrganization.value.name.trim()) return

  isCreating.value = true
  try {
    const created = await $fetch('/api/organizations/new', {
      method: 'POST',
      headers: getAuthHeader(),
      body: newOrganization.value,
    })
    await initAuth(true)
    await mainStore.setActiveOrganization(created)
    newOrganization.value = { name: '', description: '' }
    showCreateModal.value = false
  } catch (error) {
    console.error('Error creating organization:', error)
  } finally {
    isCreating.value = false
  }
}

async function onOrgUpdated() {
  await initAuth(true)
}
</script>

<style scoped>
.org-page {
  height: 100%;
  padding: 1rem 1.5rem 0.5rem;
  display: flex;
  justify-content: center;
  overflow-y: auto;
}

.org-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 1.5rem;
  width: 100%;
  max-width: 900px;
  align-items: start;
}

.org-main {
  min-height: 200px;
}

.org-sidebar {
  display: flex;
  flex-direction: column;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
  color: #484f58;
  text-align: center;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state p {
  margin: 0;
  color: var(--app-text-muted);
}

/* Create button - original styling */
.btn-create {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.75rem;
  margin-top: 1rem;
  background: transparent;
  border: 1px dashed var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-muted);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-create:hover {
  border-color: var(--app-primary);
  color: var(--app-primary);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
}

.modal-content {
  position: relative;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 16px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--app-border-color);
}

.modal-header h3 {
  margin: 0;
  color: var(--app-text-primary);
  font-size: 1.1rem;
  font-weight: 600;
}

.modal-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--app-text-muted);
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.15s;
}

.modal-close:hover {
  background: rgba(248, 81, 73, 0.15);
  color: var(--app-danger);
}

.modal-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-field label {
  color: var(--app-text-muted);
  font-size: 0.8rem;
  font-weight: 500;
}

.form-field .optional {
  color: #6e7681;
  font-weight: 400;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.625rem 0.75rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.875rem;
  font-family: inherit;
  transition: border-color 0.15s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--app-primary);
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: #484f58;
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--app-border-color);
}

.btn-cancel {
  padding: 0.625rem 1rem;
  background: transparent;
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-muted);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-cancel:hover {
  border-color: #484f58;
  color: var(--app-text-secondary);
}

.btn-submit {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background: var(--app-primary);
  border: none;
  border-radius: 6px;
  color: var(--app-text-inverse);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-submit:hover:not(:disabled) {
  background: var(--app-primary-hover);
}

.btn-submit:disabled {
  background: var(--app-bg-tertiary);
  color: #6e7681;
  cursor: not-allowed;
}

/* Modal transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}

@media (max-width: 768px) {
  .org-layout {
    grid-template-columns: 1fr;
  }

  .org-sidebar {
    order: -1;
  }
}
</style>
