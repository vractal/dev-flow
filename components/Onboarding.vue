<template>
  <div
    v-if="showOnboarding"
    class="onboarding-overlay"
  >
    <div class="onboarding-content">
      <div v-if="loading" class="spinner-container">
        <ProgressSpinner />
      </div>
      <div v-else-if="showFirstScreen">
        <h1>Bem vinda(o) ao DevFlow</h1>
        <p>Para começar, vamos configurar rapidamente sua conta.</p>
        <button
          class="btn btn-primary w-100"
          @click="showFirstScreen = false"
        >
          Continuar
        </button>
      </div>
      <div v-else>
        <h1>Essa é sua primeira vez no DevFlow</h1>
        <p>Para começar, você precisa estar em uma organização.</p>
        <div>
          <input
            v-model="newOrganization.name"
            type="text"
            class="form-control mt-3"
            placeholder="Nome da Organização"
          />
          <input
            v-model="newOrganization.description"
            type="text"
            class="form-control mt-3"
            placeholder="Descrição"
          />
          <button
            class="btn btn-primary w-100 mt-3"
            @click="createOrganization"
          >
            Criar Organização
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'

const { user, getAuthHeader, initAuth } = useAuth()
const mainStore = useMainStore()

const showFirstScreen = ref(true)
const loading = ref(false)
const newOrganization = ref({ name: '', description: '' })

// Check if user has an organization
const hasOrganization = computed(() => {
  return (
    mainStore.organization !== null ||
    (user.value?.organizations && user.value.organizations.length > 0)
  )
})

// Only show onboarding if user is logged in but has no organization
const showOnboarding = computed(() => {
  return user.value && !hasOrganization.value
})

async function createOrganization() {
  loading.value = true
  try {
    const organization = await $fetch('/api/organizations/new', {
      method: 'POST',
      headers: getAuthHeader(),
      body: {
        name: newOrganization.value.name,
        description: newOrganization.value.description,
      },
    })

    // Update store with new organization
    await mainStore.setActiveOrganization(organization)

    // Refresh user data to get updated organizations list
    await initAuth()
  } catch (error) {
    console.error('Error creating organization:', error)
  }
  loading.value = false
}
</script>

<style scoped>
.onboarding-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  background-color: rgba(0, 0, 0, 0.85);
  display: flex;
  justify-content: center;
  align-items: center;
}

.onboarding-content {
  border: 1px solid var(--app-primary);
  border-radius: 6px;
  max-width: 400px;
  width: 90%;
  padding: 2rem;
  background-color: var(--app-bg-secondary);
  color: var(--app-text-secondary);
}

.onboarding-content h1 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: var(--app-text-secondary);
}

.onboarding-content p {
  color: var(--app-text-muted);
  margin-bottom: 1.5rem;
}

.spinner-container {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.w-100 {
  width: 100%;
}
</style>
