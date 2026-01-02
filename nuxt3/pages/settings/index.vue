<template>
  <div class="settings-page">
    <div class="settings-container">
      <div class="settings-header">
        <h1>Preferencias</h1>
        <p class="settings-subtitle">Personalize sua experiencia no DevFlow</p>
      </div>

      <div class="settings-grid">
        <!-- Appearance Section -->
        <div class="settings-card">
          <h2>
            <i class="pi pi-palette" />
            Aparencia
          </h2>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Tema</span>
              <span class="setting-desc">Modo de cores do aplicativo</span>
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
                v-for="option in currentAccentColorOptions"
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
              <span class="setting-label">Brilho do Cabecalho</span>
              <span class="setting-desc">Intensidade da cor de fundo do cabecalho</span>
            </div>
            <SelectButton
              :model-value="headerBrightness"
              :options="headerBrightnessOptions"
              option-label="label"
              option-value="value"
              :allow-empty="false"
              @update:model-value="setHeaderBrightness"
            />
          </div>
        </div>

        <!-- Features Section -->
        <div class="settings-card">
          <h2>
            <i class="pi pi-sliders-h" />
            Funcionalidades
          </h2>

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
        </div>

        <!-- Wiki Section -->
        <div class="settings-card">
          <h2>
            <i class="pi pi-book" />
            Wiki
          </h2>

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Estilo da Barra Lateral</span>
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

          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Introducao do Wiki</span>
              <span class="setting-desc">Mostrar a mensagem de boas-vindas novamente</span>
            </div>
            <Button
              label="Resetar"
              severity="secondary"
              size="small"
              :disabled="!wikiWelcomeDismissed"
              @click="resetWikiWelcome"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { headerBrightnessOptions } from '~/composables/useUserPreferences'

const { user, getAuthHeader, initAuth } = useAuth()
const { isChatEnabled, getFeatureSource } = useFeatures()
const {
  wikiSidebarStyle,
  setWikiSidebarStyle,
  theme,
  setTheme,
  accentColor,
  setAccentColor,
  currentAccentColorOptions,
  headerBrightness,
  setHeaderBrightness,
} = useUserPreferences()

const wikiWelcomeDismissed = ref(false)

const wikiStyleOptions = [
  { label: 'Flutuante', value: 'floating' },
  { label: 'Fixo', value: 'docked' },
]

const themeOptions = [
  { label: 'Claro', value: 'light' },
  { label: 'Escuro', value: 'dark' },
]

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
</script>

<style scoped>
.settings-page {
  height: 100%;
  padding: 1.5rem;
  overflow-y: auto;
  display: flex;
  justify-content: center;
}

.settings-container {
  width: 100%;
  max-width: 800px;
}

.settings-header {
  margin-bottom: 2rem;
}

.settings-header h1 {
  margin: 0 0 0.5rem 0;
  color: var(--app-text-primary);
  font-size: 1.75rem;
  font-weight: 700;
}

.settings-subtitle {
  margin: 0;
  color: var(--app-text-muted);
  font-size: 0.95rem;
}

.settings-grid {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.settings-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  padding: 1.5rem;
}

.settings-card h2 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1.25rem 0;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--app-border-color);
  color: var(--app-text-primary);
  font-size: 1rem;
  font-weight: 600;
}

.settings-card h2 i {
  color: var(--app-primary);
  font-size: 1.1rem;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 1rem;
  background: var(--app-bg-primary);
  border-radius: 8px;
  margin-bottom: 0.75rem;
}

.setting-item:last-child {
  margin-bottom: 0;
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.setting-label {
  color: var(--app-text-secondary);
  font-size: 0.95rem;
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

@media (max-width: 640px) {
  .settings-page {
    padding: 1rem;
  }

  .settings-header h1 {
    font-size: 1.5rem;
  }

  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .setting-item-accent {
    gap: 1rem;
  }
}
</style>
