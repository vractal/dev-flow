<template>
  <div class="profile-page">
    <div class="profile-layout">
      <!-- Main Content -->
      <div class="profile-main">
        <div class="profile-card">
          <!-- Avatar Section -->
          <div class="avatar-section">
            <Upload
              v-if="isEditing"
              v-model="uploadedImage"
              avatar
              avatar-size="220px"
              type="images"
              @update:model-value="handleAvatarUpload"
            />
            <AppAvatar
              v-else
              :src="user?.avatarUrl"
              :name="user?.name"
              size="220px"
            />
          </div>

          <!-- Profile Info -->
          <div class="info-section">
            <h1 class="profile-title">Meu Perfil</h1>

            <!-- Edit Mode -->
            <div v-if="isEditing" class="edit-form">
              <div class="form-field">
                <label>Nome</label>
                <InputText
                  v-model="form.name"
                  placeholder="Seu nome"
                  class="w-full"
                />
              </div>
              <div class="form-field">
                <label>Email</label>
                <InputText
                  v-model="form.email"
                  placeholder="Seu email"
                  disabled
                  class="w-full"
                />
              </div>
            </div>

            <!-- View Mode -->
            <div v-else class="profile-details">
              <div class="detail-item">
                <i class="pi pi-user" />
                <div class="detail-content">
                  <span class="detail-label">Nome</span>
                  <span class="detail-value">{{ user?.name || 'Nao definido' }}</span>
                </div>
              </div>
              <div class="detail-item">
                <i class="pi pi-envelope" />
                <div class="detail-content">
                  <span class="detail-label">Email</span>
                  <span class="detail-value">{{ user?.email }}</span>
                </div>
              </div>
              <div v-if="user?.username" class="detail-item">
                <i class="pi pi-at" />
                <div class="detail-content">
                  <span class="detail-label">Username</span>
                  <span class="detail-value">@{{ user.username }}</span>
                </div>
              </div>
            </div>

            <!-- Matrix Section -->
            <div v-if="!isEditing" class="matrix-section">
              <h3>
                <i class="pi pi-comments" />
                Matrix Chat
              </h3>
              <div v-if="user?.matrixId" class="matrix-info">
                <div class="detail-item">
                  <i class="pi pi-id-card" />
                  <div class="detail-content">
                    <span class="detail-label">Conta Matrix</span>
                    <span class="detail-value">{{ user.matrixId }}</span>
                  </div>
                </div>
              </div>
              <p v-else class="matrix-not-connected">
                Nenhuma conta Matrix conectada
              </p>
            </div>

            <!-- Settings Section -->
            <div v-if="!isEditing" class="settings-section">
              <h3>
                <i class="pi pi-cog" />
                Preferencias
              </h3>
              <div class="setting-item">
                <div class="setting-info">
                  <span class="setting-label">Tema</span>
                  <span class="setting-desc">Aparencia do aplicativo</span>
                </div>
                <SelectButton
                  :model-value="theme"
                  :options="themeOptions"
                  option-label="label"
                  option-value="value"
                  :allow-empty="false"
                  @update:model-value="setTheme"
                />
              </div>
              <div class="setting-item setting-item-accent">
                <div class="setting-info">
                  <span class="setting-label">Cor de Destaque</span>
                  <span class="setting-desc">Cor principal do aplicativo</span>
                </div>
                <div class="accent-picker">
                  <button
                    v-for="option in accentColorOptions"
                    :key="option.value"
                    :class="['accent-option', { active: accentColor === option.value }]"
                    :style="{ '--accent-color': option.color }"
                    :title="option.label"
                    @click="setAccentColor(option.value)"
                  >
                    <span class="accent-dot" />
                    <i v-if="accentColor === option.value" class="pi pi-check" />
                  </button>
                </div>
              </div>
              <div class="setting-item">
                <div class="setting-info">
                  <span class="setting-label">Chat</span>
                  <span class="setting-desc">
                    Habilitar chat Matrix
                    <span v-if="chatSettingSource !== 'user'" class="setting-source">
                      ({{ chatSettingSource === 'organization' ? 'configuracao da org' : 'padrao' }})
                    </span>
                  </span>
                </div>
                <ToggleSwitch
                  :model-value="userChatEnabled"
                  @update:model-value="updateUserSetting('chatEnabled', $event)"
                />
              </div>
              <div class="setting-item">
                <div class="setting-info">
                  <span class="setting-label">Wiki</span>
                  <span class="setting-desc">Mostrar introducao do Wiki novamente</span>
                </div>
                <Button
                  label="Resetar"
                  severity="secondary"
                  size="small"
                  :disabled="!wikiWelcomeDismissed"
                  @click="resetWikiWelcome"
                />
              </div>
              <div class="setting-item">
                <div class="setting-info">
                  <span class="setting-label">Estilo do Wiki</span>
                  <span class="setting-desc">Layout da barra lateral do Wiki</span>
                </div>
                <SelectButton
                  :model-value="wikiSidebarStyle"
                  :options="wikiStyleOptions"
                  option-label="label"
                  option-value="value"
                  :allow-empty="false"
                  @update:model-value="setWikiSidebarStyle"
                />
              </div>
            </div>

            <!-- Actions -->
            <div class="profile-actions">
              <Button
                v-if="isEditing"
                label="Cancelar"
                severity="secondary"
                outlined
                @click="cancelEdit"
              />
              <Button
                :label="isEditing ? 'Salvar' : 'Editar Perfil'"
                :icon="isEditing ? 'pi pi-check' : 'pi pi-pencil'"
                :loading="loading"
                @click="toggleEdit"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="profile-sidebar">
        <div class="sidebar-card">
          <h3>Organizacoes</h3>
          <div v-if="user?.organizations?.length" class="org-list">
            <div
              v-for="org in user.organizations"
              :key="org._id"
              class="org-item"
            >
              <AppAvatar :src="org.avatarUrl" :name="org.name" size="32px" />
              <span>{{ org.name }}</span>
            </div>
          </div>
          <p v-else class="no-orgs">Nenhuma organizacao</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { accentColorOptions, type AccentColor } from '~/composables/useUserPreferences'

const { user, getAuthHeader, initAuth } = useAuth()
const { isChatEnabled, getFeatureSource } = useFeatures()
const { wikiSidebarStyle, setWikiSidebarStyle, theme, setTheme, accentColor, setAccentColor } = useUserPreferences()

const isEditing = ref(false)
const loading = ref(false)
const uploadedImage = ref<any>(null)
const wikiWelcomeDismissed = ref(false)

const wikiStyleOptions = [
  { label: 'Flutuante', value: 'floating' },
  { label: 'Fixo', value: 'docked' },
]

const themeOptions = [
  { label: 'Claro', value: 'light' },
  { label: 'Escuro', value: 'dark' },
]

const form = ref({
  name: '',
  email: '',
  avatarUrl: null as string | null,
})

// Check wiki welcome status on client
onMounted(() => {
  if (import.meta.client) {
    wikiWelcomeDismissed.value = localStorage.getItem('wiki_welcome_dismissed') === 'true'
  }
})

function resetWikiWelcome() {
  if (import.meta.client) {
    localStorage.removeItem('wiki_welcome_dismissed')
    wikiWelcomeDismissed.value = false
  }
}

// User's chat setting (undefined means "use org/default")
const userChatEnabled = computed(() => {
  return user.value?.settings?.chatEnabled ?? isChatEnabled.value
})

const chatSettingSource = computed(() => getFeatureSource('chatEnabled'))

async function updateUserSetting(key: string, value: boolean) {
  try {
    const newSettings = {
      ...user.value?.settings,
      [key]: value,
    }
    await $fetch('/api/auth/me', {
      method: 'PUT',
      headers: getAuthHeader(),
      body: { settings: newSettings },
    })
    await initAuth(true)
  } catch (error) {
    console.error('Error updating setting:', error)
  }
}

function toggleEdit() {
  if (isEditing.value) {
    updateUser()
  } else {
    form.value = {
      name: user.value?.name || '',
      email: user.value?.email || '',
      avatarUrl: user.value?.avatarUrl || null,
    }
    uploadedImage.value = user.value?.avatarUrl
      ? { thumb: user.value.avatarUrl }
      : null
    isEditing.value = true
  }
}

function cancelEdit() {
  isEditing.value = false
  uploadedImage.value = null
}

function handleAvatarUpload(file: any) {
  if (file?.url) {
    form.value.avatarUrl = file.url
  }
}

async function updateUser() {
  loading.value = true
  try {
    await $fetch('/api/auth/me', {
      method: 'PUT',
      headers: getAuthHeader(),
      body: form.value,
    })
    await initAuth(true)
    isEditing.value = false
  } catch (error) {
    console.error('Error updating profile:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.profile-page {
  height: 100%;
  padding: 1rem 1.5rem 0.5rem;
  display: flex;
  justify-content: center;
  overflow-y: auto;
}

.profile-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 1.5rem;
  width: 100%;
  max-width: 900px;
}

.profile-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-section {
  margin-bottom: 1.5rem;
}

.info-section {
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.profile-title {
  margin: 0 0 1.5rem 0;
  color: var(--app-text-primary);
  font-size: 1.5rem;
  font-weight: 600;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  text-align: left;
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
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.profile-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  text-align: left;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: var(--app-bg-primary);
  border-radius: 8px;
}

.detail-item i {
  font-size: 1.1rem;
  color: var(--app-info);
  width: 24px;
  text-align: center;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.detail-label {
  font-size: 0.75rem;
  color: var(--app-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-value {
  font-size: 0.95rem;
  color: var(--app-text-secondary);
}

.matrix-section {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--app-border-color);
  text-align: left;
}

.matrix-section h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1rem 0;
  color: var(--app-text-primary);
  font-size: 1rem;
  font-weight: 600;
}

.matrix-section h3 i {
  color: var(--app-info);
}

.matrix-info {
  margin-bottom: 1rem;
}

.matrix-not-connected {
  color: var(--app-text-muted);
  font-size: 0.9rem;
  margin: 0;
}

.settings-section {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--app-border-color);
  text-align: left;
}

.settings-section h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1rem 0;
  color: var(--app-text-primary);
  font-size: 1rem;
  font-weight: 600;
}

.settings-section h3 i {
  color: var(--app-info);
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: var(--app-bg-primary);
  border-radius: 8px;
  margin-bottom: 0.5rem;
}

.setting-item:last-child {
  margin-bottom: 0;
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.setting-label {
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
}

.setting-desc {
  color: var(--app-text-muted);
  font-size: 0.8rem;
}

.setting-source {
  color: var(--app-text-muted);
  font-style: italic;
}

.setting-item-accent {
  flex-wrap: wrap;
  gap: 0.75rem;
}

.accent-picker {
  display: flex;
  gap: 0.5rem;
}

.accent-option {
  position: relative;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid transparent;
  background: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.accent-option:hover {
  transform: scale(1.1);
}

.accent-option.active {
  border-color: var(--accent-color);
}

.accent-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--accent-color);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.accent-option i {
  position: absolute;
  font-size: 0.65rem;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.profile-actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 2rem;
}

.sidebar-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  padding: 1.25rem;
}

.sidebar-card h3 {
  margin: 0 0 1rem 0;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--app-border-color);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--app-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.org-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.org-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background 0.15s;
}

.org-item:hover {
  background: var(--app-bg-tertiary);
}

.org-item span {
  color: var(--app-text-secondary);
  font-size: 0.9rem;
}

.no-orgs {
  color: var(--app-text-muted);
  font-size: 0.85rem;
  text-align: center;
  margin: 0;
}

@media (max-width: 768px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }

  .profile-sidebar {
    order: -1;
  }
}
</style>
