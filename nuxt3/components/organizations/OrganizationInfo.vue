<template>
  <div class="org-info-card">
    <!-- Avatar Section -->
    <div class="avatar-section">
      <Upload
        v-if="isEditing"
        v-model="uploadedImage"
        avatar
        type="images"
        @update:model-value="handleAvatarUpload"
      />
      <template v-else>
        <img
          v-if="organization.avatarUrl && !imgError"
          :src="avatarSrc"
          :alt="organization.name"
          class="org-avatar"
          @error="onImageError"
        />
        <div v-else class="org-avatar-placeholder">
          {{ initials }}
        </div>
      </template>
    </div>

    <!-- Info Section -->
    <div v-if="isEditing" class="edit-section">
      <div class="edit-field">
        <label>Nome</label>
        <input v-model="form.name" type="text" class="input-field" placeholder="Nome da organizacao" />
      </div>
      <div class="edit-field">
        <label>Descricao</label>
        <input v-model="form.description" type="text" class="input-field" placeholder="Descricao (opcional)" />
      </div>
      <div class="edit-field">
        <label>Matrix Room</label>
        <input v-model="form.mainRoom" type="text" class="input-field" placeholder="#room:matrix.org" />
      </div>
      <div class="edit-actions">
        <button class="btn-cancel" @click="isEditing = false">
          Cancelar
        </button>
        <button class="btn-save" :disabled="isSaving" @click="saveOrganization">
          <i v-if="isSaving" class="pi pi-spin pi-spinner" />
          <i v-else class="pi pi-check" />
          Salvar
        </button>
      </div>
    </div>

    <div v-else class="info-section">
      <h2>{{ organization.name }}</h2>
      <p class="description">{{ organization.description }}</p>

      <!-- Dashboard Stats -->
      <div class="dashboard-stats">
        <div class="stat-item">
          <i class="pi pi-users" />
          <span class="stat-value">{{ organization.members?.length || 0 }}</span>
          <span class="stat-label">Membros</span>
        </div>
        <div class="stat-item">
          <i class="pi pi-folder" />
          <span class="stat-value">{{ projectCount }}</span>
          <span class="stat-label">Projetos</span>
        </div>
        <div class="stat-item">
          <i class="pi pi-list" />
          <span class="stat-value">{{ cardCount }}</span>
          <span class="stat-label">Cards</span>
        </div>
      </div>

      <div class="matrix-status">
        <strong>Matrix:</strong>
        {{ organization.mainRoom ? 'Ativo' : 'Inativo' }}
      </div>

      <!-- Settings Section -->
      <div class="settings-section">
        <h4>Configuracoes</h4>
        <div class="setting-item">
          <div class="setting-info">
            <span class="setting-label">Chat</span>
            <span class="setting-desc">Habilitar chat Matrix para a organizacao</span>
          </div>
          <ToggleSwitch
            :model-value="organization.settings?.chatEnabled ?? false"
            @update:model-value="updateSetting('chatEnabled', $event)"
          />
        </div>
      </div>
    </div>

    <!-- Invite Section -->
    <div v-if="inviting" class="invite-section">
      <div class="invite-input-wrapper">
        <input
          ref="inviteInput"
          :value="inviteLink"
          type="text"
          class="input-field"
          readonly
          @focus="$event.target.select()"
        />
        <button class="btn-copy" @click="copyToClipboard">
          <i class="pi pi-clipboard" /> Copiar
        </button>
      </div>
      <small>Copie e envie o link de convite</small>
    </div>

    <!-- Actions -->
    <div v-if="!isEditing" class="actions-section">
      <div class="action-buttons">
        <button class="btn-primary" @click="inviting = !inviting">
          <i :class="inviting ? 'pi pi-eye-slash' : 'pi pi-user-plus'" />
          {{ inviting ? 'Esconder' : 'Convidar' }}
        </button>
        <button class="btn-secondary" @click="startEditing">
          <i class="pi pi-pencil" />
          Editar
        </button>
      </div>
      <button class="btn-ghost-danger" @click="leaveOrganization">
        <i class="pi pi-sign-out" />
        Sair da organizacao
      </button>
      <small class="org-id">ID: {{ organization._id || organization.id }}</small>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMainStore } from '~/stores/main'

const props = defineProps({
  organization: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['updated'])

const config = useRuntimeConfig()
const { getAuthHeader, initAuth } = useAuth()
const mainStore = useMainStore()

const isEditing = ref(false)
const isSaving = ref(false)
const inviting = ref(false)
const inviteInput = ref(null)
const uploadedImage = ref(null)
const imgError = ref(false)

const form = ref({
  name: '',
  description: '',
  avatarUrl: '',
  mainRoom: '',
})

// Computed properties for avatar
const initials = computed(() => {
  if (!props.organization?.name) return '?'
  const parts = props.organization.name.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return props.organization.name.substring(0, 2).toUpperCase()
})

const avatarSrc = computed(() => {
  const src = props.organization?.avatarUrl
  if (!src || imgError.value) return null
  if (src.startsWith('http')) return src
  if (src.startsWith('/')) return src
  const bucketUrl = config.public?.storageBucketUrl || ''
  return bucketUrl ? `${bucketUrl}/${src}` : `/${src}`
})

// Dashboard stats
const projectCount = computed(() => mainStore.projects?.length || 0)
const cardCount = computed(() => mainStore.cards?.length || 0)

// Reset imgError when organization changes
watch(() => props.organization?.avatarUrl, () => {
  imgError.value = false
})

function onImageError() {
  imgError.value = true
}

// Use window.location.origin for invite link (client-side only)
const inviteLink = computed(() => {
  const orgId = props.organization?._id || props.organization?.id
  if (!orgId) return ''
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}/organizations/${orgId}/invite`
})

function startEditing() {
  form.value = {
    name: props.organization.name || '',
    description: props.organization.description || '',
    avatarUrl: props.organization.avatarUrl || '',
    mainRoom: props.organization.mainRoom || '',
  }
  uploadedImage.value = props.organization.avatarUrl
    ? { thumb: props.organization.avatarUrl }
    : null
  isEditing.value = true
}

function handleAvatarUpload(file) {
  if (file?.url) {
    form.value.avatarUrl = file.url
  }
}

async function saveOrganization() {
  isSaving.value = true
  try {
    const orgId = props.organization._id || props.organization.id
    const updated = await $fetch(`/api/organizations/${orgId}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: form.value,
    })
    await mainStore.setActiveOrganization(updated)
    emit('updated')
    isEditing.value = false
  } catch (error) {
    console.error('Error saving organization:', error)
  } finally {
    isSaving.value = false
  }
}

async function leaveOrganization() {
  if (!confirm('Tem certeza que deseja sair desta organizacao?')) return

  try {
    const orgId = props.organization._id || props.organization.id
    await $fetch(`/api/organizations/${orgId}/leave`, {
      method: 'POST',
      headers: getAuthHeader(),
    })
    await initAuth(true)
    emit('updated')
  } catch (error) {
    console.error('Error leaving organization:', error)
  }
}

async function updateSetting(key: string, value: boolean) {
  try {
    const orgId = props.organization._id || props.organization.id
    const newSettings = {
      ...props.organization.settings,
      [key]: value,
    }
    const updated = await $fetch(`/api/organizations/${orgId}/settings`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: newSettings,
    })
    await mainStore.setActiveOrganization(updated)
    emit('updated')
  } catch (error) {
    console.error('Error updating setting:', error)
  }
}

function copyToClipboard() {
  if (inviteInput.value) {
    inviteInput.value.select()
    document.execCommand('copy')
  }
}
</script>

<style scoped>
.org-info-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.avatar-section {
  margin-bottom: 1.5rem;
}

.org-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--app-border-color);
}

.org-avatar-placeholder {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--app-bg-tertiary) 0%, var(--app-border-color) 100%);
  border: 3px solid var(--app-border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--app-text-secondary);
  font-size: 2.5rem;
  font-weight: 600;
}

.dashboard-stats {
  display: flex;
  gap: 1.5rem;
  margin: 1.5rem 0;
  padding: 1rem;
  background: var(--app-bg-primary);
  border-radius: 8px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  min-width: 60px;
}

.stat-item i {
  font-size: 1.25rem;
  color: var(--app-info);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--app-text-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--app-text-muted);
  text-transform: uppercase;
}

.info-section h2 {
  color: var(--app-text-primary);
  margin: 0 0 0.5rem 0;
}

.info-section .description {
  color: var(--app-text-muted);
  margin: 0 0 1rem 0;
}

.matrix-status {
  color: var(--app-text-muted);
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.settings-section {
  width: 100%;
  max-width: 320px;
  margin-top: 1rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--app-border-color);
  text-align: left;
}

.settings-section h4 {
  margin: 0 0 1rem 0;
  color: var(--app-text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  background: var(--app-bg-primary);
  border-radius: 8px;
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.setting-label {
  color: var(--app-text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
}

.setting-desc {
  color: #6e7681;
  font-size: 0.75rem;
}

.edit-section {
  width: 100%;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.edit-field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.edit-field label {
  color: var(--app-text-muted);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.input-field {
  width: 100%;
  padding: 0.625rem 0.75rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.875rem;
  transition: border-color 0.15s ease;
}

.input-field:focus {
  outline: none;
  border-color: var(--app-primary);
}

.input-field::placeholder {
  color: #484f58;
}

.edit-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.btn-cancel {
  flex: 1;
  padding: 0.75rem;
  background: transparent;
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  color: var(--app-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-cancel:hover {
  border-color: #484f58;
  color: var(--app-text-secondary);
}

.btn-save {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: var(--app-primary);
  border: none;
  border-radius: 8px;
  color: var(--app-text-inverse);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-save:hover:not(:disabled) {
  background: var(--app-primary-hover);
  transform: translateY(-1px);
}

.btn-save:disabled {
  background: var(--app-bg-tertiary);
  color: #6e7681;
  cursor: not-allowed;
  transform: none;
}

.invite-section {
  width: 100%;
  max-width: 400px;
  margin: 1rem 0;
}

.invite-input-wrapper {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.invite-input-wrapper .input-field {
  flex: 1;
  margin-bottom: 0;
}

.btn-copy {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.625rem 1rem;
  background: var(--app-primary);
  border: none;
  border-radius: 6px;
  color: var(--app-text-inverse);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s ease;
}

.btn-copy:hover {
  background: var(--app-primary-hover);
}

.invite-section small {
  color: #6e7681;
}

.actions-section {
  width: 100%;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin-top: 0.5rem;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
  width: 100%;
}

.btn-primary,
.btn-secondary {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  border: none;
}

.btn-primary {
  background: var(--app-primary);
  color: var(--app-text-inverse);
}

.btn-primary:hover {
  background: var(--app-primary-hover);
  transform: translateY(-1px);
}

.btn-secondary {
  background: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  color: var(--app-text-secondary);
}

.btn-secondary:hover {
  background: var(--app-bg-tertiary);
  border-color: #484f58;
  transform: translateY(-1px);
}

.btn-ghost-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: #6e7681;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-ghost-danger:hover {
  color: var(--app-danger);
  background: rgba(248, 81, 73, 0.1);
}

.org-id {
  color: #484f58;
  font-size: 0.7rem;
  font-family: monospace;
}
</style>
