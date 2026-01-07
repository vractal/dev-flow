<template>
  <header class="app-header">
    <div class="header-content">
      <!-- Left: Logo + Nav -->
      <div class="header-left">
        <NuxtLink to="/admin" class="brand-link">
          <Logo class="logo" />
        </NuxtLink>

        <!-- Navigation Tabs -->
        <nav class="header-nav">
          <NuxtLink to="/admin" class="nav-item">
            <i class="pi pi-chart-bar" />
            <span class="nav-label">Dashboard</span>
          </NuxtLink>

          <NuxtLink v-if="projects" to="/projects" class="nav-item" :class="{ 'projects-active': isProjectsActive }">
            <i class="pi pi-th-large" />
            <span class="nav-label">Projetos</span>
            <Badge v-if="projects.length" :value="projects.length" severity="secondary" class="nav-badge" />
          </NuxtLink>

          <NuxtLink to="/wiki" class="nav-item" :class="{ 'wiki-active': isWikiActive }">
            <i class="pi pi-book" />
            <span class="nav-label">Wiki</span>
          </NuxtLink>

          <NuxtLink v-if="members" to="/pessoas" class="nav-item">
            <i class="pi pi-users" />
            <span class="nav-label">Pessoas</span>
            <Badge v-if="members.length" :value="members.length" severity="secondary" class="nav-badge" />
          </NuxtLink>

          <NuxtLink v-if="isChatEnabled" to="/chat/index" class="nav-item">
            <i class="pi pi-comments" />
            <span class="nav-label">Chat</span>
          </NuxtLink>
        </nav>
      </div>

      <!-- Right: Tempo Tab with Timer + Org Avatar (with dropdown) -->
      <div class="header-right">
        <div class="tempo-wrapper" @mouseenter="showTracker = true" @mouseleave="showTracker = false">
          <Transition name="tracker-slide">
            <div v-if="showTracker || isTracking" class="tracker-container">
              <TimeTrackerHeader />
            </div>
          </Transition>
          <NuxtLink to="/time" :class="['nav-item', 'tempo-tab', { tracking: isTracking }]">
            <i class="pi pi-clock" />
            <span class="nav-label">Tempo</span>
            <span v-if="isTracking" class="tracking-indicator" />
          </NuxtLink>
        </div>

        <!-- Org Avatar with Dropdown -->
        <div v-if="organization" class="org-dropdown" @click="toggleMenu">
          <AppAvatar
            :src="organization.avatarUrl"
            :name="organization.name"
            size="42px"
          />
        </div>

        <!-- Custom Dropdown Menu -->
        <Teleport to="body">
          <Transition name="dropdown">
            <div v-if="showMenu" class="menu-overlay" @click="showMenu = false">
              <div class="menu-dropdown" @click.stop>
                <!-- Org Header -->
                <div class="menu-org-header">
                  <AppAvatar
                    :src="organization?.avatarUrl"
                    :name="organization?.name"
                    size="32px"
                  />
                  <span class="menu-org-name">{{ organization?.name }}</span>
                </div>

                <!-- Menu Items -->
                <button class="menu-item" @click="navigateAndClose('/organizations')">
                  <i class="pi pi-building" />
                  <span>Organizacoes</span>
                </button>

                <div class="menu-divider" />

                <!-- User Profile Link -->
                <NuxtLink to="/profile" class="menu-user-item" @click="showMenu = false">
                  <AppAvatar :name="user?.name" :src="user?.avatarUrl" size="32px" />
                  <div class="menu-user-info">
                    <span class="menu-user-name">{{ user?.name || user?.email }}</span>
                    <span class="menu-user-label">Meu Perfil</span>
                  </div>
                </NuxtLink>

                <div class="menu-divider" />

                <!-- Theme Toggle -->
                <button class="menu-item menu-item-theme" @click="toggleTheme">
                  <i :class="isDarkTheme ? 'pi pi-sun' : 'pi pi-moon'" />
                  <span>{{ isDarkTheme ? 'Modo Claro' : 'Modo Escuro' }}</span>
                </button>

                <!-- Accent Color Picker -->
                <div class="menu-accent-row">
                  <span class="menu-accent-label">Cor</span>
                  <div class="menu-accent-picker">
                    <button
                      v-for="option in currentAccentColorOptions"
                      :key="option.value"
                      :class="['menu-accent-option', { active: accentColor === option.value }]"
                      :style="{ '--accent-color': option.color }"
                      :title="option.label"
                      @click.stop="setAccentColor(option.value)"
                    >
                      <span class="menu-accent-dot" />
                    </button>
                  </div>
                </div>

                <div class="menu-divider" />

                <button class="menu-item" @click="navigateAndClose('/settings')">
                  <i class="pi pi-cog" />
                  <span>Preferencias</span>
                </button>

                <button class="menu-item menu-item-danger" @click="handleLogout">
                  <i class="pi pi-sign-out" />
                  <span>Sair</span>
                </button>
              </div>
            </div>
          </Transition>
        </Teleport>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useMainStore } from '~/stores/main'
import { useTimeStore } from '~/stores/time'

const { user, logout: authLogout } = useAuth()
const { isDarkTheme, toggleTheme, accentColor, setAccentColor, currentAccentColorOptions } = useUserPreferences()
const { isChatEnabled } = useFeatures()
const mainStore = useMainStore()
const timeStore = useTimeStore()
const route = useRoute()

const showMenu = ref(false)
const showTracker = ref(false)

const organization = computed(() => mainStore.organization)
const projects = computed(() => mainStore.projects)
const members = computed(() => mainStore.organization?.members || [])
const isTracking = computed(() => timeStore.isTracking)
const isWikiActive = computed(() => route.path.startsWith('/wiki'))
const isProjectsActive = computed(() => route.path.startsWith('/projects'))

// Load time entries on mount to ensure active entry is visible
onMounted(async () => {
  // Only fetch if we haven't loaded entries yet and have an organization
  if (timeStore.entries.length === 0 && organization.value?._id) {
    try {
      await timeStore.fetchEntries({ organizationId: organization.value._id })
    } catch (e) {
      console.error('Failed to load time entries:', e)
    }
  }
})

// Also refetch when organization changes (e.g., after login)
watch(organization, async (org) => {
  if (org?._id && timeStore.entries.length === 0) {
    try {
      await timeStore.fetchEntries({ organizationId: org._id })
    } catch (e) {
      console.error('Failed to load time entries:', e)
    }
  }
})

function toggleMenu() {
  showMenu.value = !showMenu.value
}

function navigateAndClose(path: string) {
  showMenu.value = false
  navigateTo(path)
}

async function handleLogout() {
  showMenu.value = false
  await authLogout()
  nextTick(() => {
    localStorage.clear()
    window.location.reload()
  })
}
</script>

<style scoped>
.app-header {
  background: var(--app-header-bg);
  border-bottom: 1px solid var(--app-border-color);
}


.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  height: 64px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.brand-link {
  display: flex;
  align-items: center;
  text-decoration: none;
}

.logo {
  height: 32px;
  width: auto;
}

/* Navigation */
.header-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: 1rem;
  padding-left: 1rem;
  border-left: 1px solid var(--app-border-color);
}

.nav-item {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  color: var(--app-text-muted);
  text-decoration: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.15s;
}

.nav-item i {
  font-size: 1.2rem;
}

.nav-item:hover {
  background: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.nav-item.router-link-active,
.nav-item.router-link-exact-active,
.nav-item.wiki-active,
.nav-item.projects-active {
  background: var(--app-primary-bg);
  color: var(--app-primary);
}

.nav-badge {
  margin-left: 0.25rem;
  font-size: 0.7rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* Tempo Wrapper with Tracker */
.tempo-wrapper {
  display: flex;
  align-items: center;
  position: relative;
}

.tracker-container {
  display: flex;
  align-items: center;
  padding-right: 0.75rem;
  margin-right: 0.5rem;
  border-right: 1px solid var(--app-border-color);
}

.tempo-tab {
  position: relative;
}

.tempo-tab.tracking {
  color: var(--app-primary);
}

.tempo-tab.tracking i {
  color: var(--app-primary);
}

.tracking-indicator {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 8px;
  height: 8px;
  background: var(--app-danger);
  border-radius: 50%;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(0.9);
  }
}

/* Tracker slide transition */
.tracker-slide-enter-active,
.tracker-slide-leave-active {
  transition: all 0.2s ease;
}

.tracker-slide-enter-from,
.tracker-slide-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.org-dropdown {
  cursor: pointer;
  border-radius: 50%;
  transition: opacity 0.15s;
}

.org-dropdown:hover {
  opacity: 0.8;
}

/* Dropdown Menu */
.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
}

.menu-dropdown {
  position: fixed;
  top: 72px;
  right: 1.5rem;
  width: 280px;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  box-shadow: var(--app-shadow-lg);
  overflow: hidden;
}

.menu-org-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--app-bg-primary);
  border-bottom: 1px solid var(--app-border-color);
}

.menu-org-name {
  color: var(--app-text-primary);
  font-size: 1rem;
  font-weight: 600;
}

.menu-user-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  text-decoration: none;
  transition: background 0.15s;
}

.menu-user-item:hover {
  background: var(--app-bg-tertiary);
}

.menu-user-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.menu-user-name {
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
}

.menu-user-label {
  color: var(--app-text-muted);
  font-size: 0.75rem;
}

.menu-divider {
  height: 1px;
  background: var(--app-bg-tertiary);
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 1rem;
  background: none;
  border: none;
  color: var(--app-text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: background 0.15s;
  text-align: left;
}

.menu-item:hover {
  background: var(--app-bg-tertiary);
}

.menu-item i {
  font-size: 1rem;
  color: var(--app-text-muted);
  width: 20px;
}

.menu-item-danger:hover {
  background: var(--app-danger-bg);
  color: var(--app-danger);
}

.menu-item-danger:hover i {
  color: var(--app-danger);
}

.menu-item-theme {
  justify-content: flex-start;
}

.menu-item-theme:hover {
  background: var(--app-primary-bg);
}

.menu-item-theme:hover i {
  color: var(--app-primary);
}

.menu-accent-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
}

.menu-accent-label {
  font-size: 0.85rem;
  color: var(--app-text-muted);
}

.menu-accent-picker {
  display: flex;
  gap: 6px;
}

.menu-accent-option {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid transparent;
  background: var(--app-bg-tertiary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  padding: 0;
}

.menu-accent-option:hover {
  border-color: var(--app-border-hover);
  transform: scale(1.1);
}

.menu-accent-option.active {
  border-color: var(--accent-color);
}

.menu-accent-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--accent-color);
}

/* Dropdown transitions */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease;
}

.dropdown-enter-active .menu-dropdown,
.dropdown-leave-active .menu-dropdown {
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
}

.dropdown-enter-from .menu-dropdown,
.dropdown-leave-to .menu-dropdown {
  transform: translateY(-8px);
  opacity: 0;
}

/* Responsive */
@media (max-width: 1024px) {
  .nav-label {
    display: none;
  }

  .nav-item {
    padding: 0.625rem;
  }

  .nav-item i {
    font-size: 1.2rem;
  }

  .tempo-tab .nav-label {
    display: none;
  }
}

@media (max-width: 768px) {
  .header-nav {
    display: none;
  }

  .menu-dropdown {
    right: 1rem;
    width: 260px;
  }
}

@media (max-width: 480px) {
  .tempo-wrapper {
    display: none;
  }

  .menu-dropdown {
    right: 0.5rem;
    left: 0.5rem;
    width: auto;
  }
}
</style>
