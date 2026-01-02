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
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { user, getAuthHeader, initAuth } = useAuth()

const isEditing = ref(false)
const loading = ref(false)
const uploadedImage = ref<any>(null)

const form = ref({
  name: '',
  email: '',
  avatarUrl: null as string | null,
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

@media (max-width: 768px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }

  .profile-sidebar {
    order: -1;
  }
}
</style>
