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

        <div class="sidebar-card">
          <h3>API Tokens</h3>
          <p class="token-description">
            Tokens para acessar a API de aplicativos externos.
          </p>

          <div v-if="tokens.length === 0" class="no-tokens">
            Nenhum token criado.
          </div>

          <div v-else class="token-list">
            <div v-for="token in tokens" :key="token._id" class="token-item">
              <div class="token-info">
                <span class="token-name">{{ token.name }}</span>
                <code class="token-prefix">{{ token.tokenPrefix }}</code>
                <span class="token-date">
                  {{ token.lastUsedAt ? `Usado ${formatDate(token.lastUsedAt)}` : 'Nunca usado' }}
                </span>
              </div>
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                rounded
                size="small"
                @click="revokeToken(token._id)"
              />
            </div>
          </div>

          <Button
            label="Criar Token"
            icon="pi pi-plus"
            class="w-full mt-3"
            outlined
            @click="showCreateModal = true"
          />
        </div>
      </div>
    </div>

    <!-- Create Token Modal -->
    <Dialog
      v-model:visible="showCreateModal"
      header="Criar API Token"
      modal
      :style="{ width: '400px' }"
    >
      <div v-if="createdToken" class="created-token-section">
        <Message severity="success" :closable="false">
          <p><strong>Token criado!</strong></p>
          <p class="mt-1">Copie o token abaixo. Ele nao sera exibido novamente.</p>
        </Message>
        <div class="token-display">
          <code>{{ createdToken }}</code>
          <Button
            icon="pi pi-copy"
            severity="secondary"
            text
            @click="copyToken"
          />
        </div>
        <Button
          label="Fechar"
          class="w-full mt-3"
          @click="closeCreateModal"
        />
      </div>

      <div v-else>
        <div class="form-field">
          <label>Nome do Token</label>
          <InputText
            v-model="newTokenName"
            placeholder="Ex: timer-desktop"
            class="w-full"
          />
          <small>Identifica o aplicativo que usara este token.</small>
        </div>

        <div class="flex justify-end gap-2 mt-4">
          <Button
            label="Cancelar"
            severity="secondary"
            outlined
            @click="showCreateModal = false"
          />
          <Button
            label="Criar"
            :loading="creatingToken"
            :disabled="!newTokenName.trim()"
            @click="createToken"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { useToast } from 'primevue/usetoast'

const { user, getAuthHeader, initAuth } = useAuth()
const toast = useToast()

const isEditing = ref(false)
const loading = ref(false)
const uploadedImage = ref<any>(null)

const form = ref({
  name: '',
  email: '',
  avatarUrl: null as string | null,
})

// Token management
interface ApiToken {
  _id: string
  name: string
  tokenPrefix: string
  lastUsedAt: string | null
  createdAt: string
}

const tokens = ref<ApiToken[]>([])
const showCreateModal = ref(false)
const newTokenName = ref('')
const createdToken = ref<string | null>(null)
const creatingToken = ref(false)

async function fetchTokens() {
  try {
    tokens.value = await $fetch('/api/tokens', {
      headers: getAuthHeader(),
    })
  } catch (error) {
    console.error('Error fetching tokens:', error)
  }
}

async function createToken() {
  creatingToken.value = true
  try {
    const response = await $fetch<{ token: string }>('/api/tokens', {
      method: 'POST',
      headers: getAuthHeader(),
      body: { name: newTokenName.value },
    })
    createdToken.value = response.token
    await fetchTokens()
  } catch (error) {
    console.error('Error creating token:', error)
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: 'Erro ao criar token',
      life: 3000,
    })
  } finally {
    creatingToken.value = false
  }
}

async function revokeToken(id: string) {
  if (!confirm('Tem certeza que deseja revogar este token?')) return

  try {
    await $fetch(`/api/tokens/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    })
    await fetchTokens()
    toast.add({
      severity: 'success',
      summary: 'Sucesso',
      detail: 'Token revogado',
      life: 3000,
    })
  } catch (error) {
    console.error('Error revoking token:', error)
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: 'Erro ao revogar token',
      life: 3000,
    })
  }
}

function closeCreateModal() {
  showCreateModal.value = false
  newTokenName.value = ''
  createdToken.value = null
}

function copyToken() {
  if (createdToken.value) {
    navigator.clipboard.writeText(createdToken.value)
    toast.add({
      severity: 'success',
      summary: 'Copiado',
      detail: 'Token copiado para a area de transferencia',
      life: 2000,
    })
  }
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

onMounted(() => {
  fetchTokens()
})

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

.token-description {
  color: var(--app-text-muted);
  font-size: 0.8rem;
  margin: 0 0 1rem 0;
}

.no-tokens {
  color: var(--app-text-muted);
  font-size: 0.85rem;
  text-align: center;
  padding: 1rem 0;
}

.token-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.token-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  background: var(--app-bg-primary);
  border-radius: 6px;
}

.token-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;
}

.token-name {
  font-weight: 500;
  color: var(--app-text-primary);
  font-size: 0.9rem;
}

.token-prefix {
  font-size: 0.75rem;
  color: var(--app-text-muted);
  background: var(--app-bg-tertiary);
  padding: 0.125rem 0.375rem;
  border-radius: 4px;
  width: fit-content;
}

.token-date {
  font-size: 0.7rem;
  color: var(--app-text-muted);
}

.created-token-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.token-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--app-bg-primary);
  padding: 0.75rem;
  border-radius: 6px;
  overflow: hidden;
}

.token-display code {
  flex: 1;
  font-size: 0.8rem;
  word-break: break-all;
  color: var(--app-text-secondary);
}

.sidebar-card + .sidebar-card {
  margin-top: 1rem;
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
