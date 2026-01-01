export type WikiSidebarStyle = 'floating' | 'docked'
export type AppTheme = 'light' | 'dark'
export type AccentColor = 'green' | 'emerald' | 'blue' | 'purple' | 'amber' | 'rose'

export interface UserPreferences {
  wikiSidebarStyle: WikiSidebarStyle
  theme: AppTheme
  accentColor: AccentColor
}

const defaultPreferences: UserPreferences = {
  wikiSidebarStyle: 'floating',
  theme: 'dark', // Default to dark theme
  accentColor: 'green', // Default accent color
}

// Available accent colors with labels and hex values for display
export const accentColorOptions: { value: AccentColor; label: string; color: string }[] = [
  { value: 'green', label: 'Verde', color: '#02d35f' },
  { value: 'emerald', label: 'Esmeralda', color: '#10b981' },
  { value: 'blue', label: 'Azul', color: '#3b82f6' },
  { value: 'purple', label: 'Roxo', color: '#8b5cf6' },
  { value: 'amber', label: 'Âmbar', color: '#d97706' },
  { value: 'rose', label: 'Rosa', color: '#f43f5e' },
]

export function useUserPreferences() {
  const preferences = useState<UserPreferences>('userPreferences', () => {
    // Initialize with defaults, will be hydrated from localStorage on client
    return { ...defaultPreferences }
  })

  const initialized = useState('userPreferencesInit', () => false)

  // Load preferences from localStorage on client
  function loadPreferences() {
    if (import.meta.client) {
      try {
        const saved = localStorage.getItem('user_preferences')
        if (saved) {
          const parsed = JSON.parse(saved)
          preferences.value = { ...defaultPreferences, ...parsed }
        }
        initialized.value = true
        // Apply theme and accent color immediately after loading
        applyTheme(preferences.value.theme)
        applyAccentColor(preferences.value.accentColor)
      } catch (e) {
        console.error('Error loading preferences:', e)
      }
    }
  }

  // Save preferences to localStorage
  function savePreferences() {
    if (import.meta.client) {
      localStorage.setItem('user_preferences', JSON.stringify(preferences.value))
    }
  }

  // Update a single preference
  function setPreference<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) {
    preferences.value = { ...preferences.value, [key]: value }
    savePreferences()
  }

  // Apply theme to document
  // Dark is default (no class), Light mode adds .app-light
  function applyTheme(theme: AppTheme) {
    if (import.meta.client) {
      const html = document.documentElement
      if (theme === 'light') {
        html.classList.add('app-light')
      } else {
        html.classList.remove('app-light')
      }
    }
  }

  // Apply accent color to document
  // Green is default (no class), other colors add .accent-{color}
  function applyAccentColor(color: AccentColor) {
    if (import.meta.client) {
      const html = document.documentElement
      // Remove all accent classes
      html.classList.remove('accent-emerald', 'accent-blue', 'accent-purple', 'accent-amber', 'accent-rose')
      // Add new accent class if not green (default)
      if (color !== 'green') {
        html.classList.add(`accent-${color}`)
      }
    }
  }

  // Wiki sidebar style helpers
  const wikiSidebarStyle = computed(() => preferences.value.wikiSidebarStyle)
  const isWikiSidebarFloating = computed(() => preferences.value.wikiSidebarStyle === 'floating')
  const isWikiSidebarDocked = computed(() => preferences.value.wikiSidebarStyle === 'docked')

  function setWikiSidebarStyle(style: WikiSidebarStyle) {
    setPreference('wikiSidebarStyle', style)
  }

  // Theme helpers
  const theme = computed(() => preferences.value.theme)
  const isDarkTheme = computed(() => preferences.value.theme === 'dark')
  const isLightTheme = computed(() => preferences.value.theme === 'light')

  function setTheme(newTheme: AppTheme) {
    setPreference('theme', newTheme)
    applyTheme(newTheme)
  }

  function toggleTheme() {
    const newTheme = preferences.value.theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
  }

  // Accent color helpers
  const accentColor = computed(() => preferences.value.accentColor)

  function setAccentColor(color: AccentColor) {
    setPreference('accentColor', color)
    applyAccentColor(color)
  }

  // Load on first access if not initialized
  if (import.meta.client && !initialized.value) {
    loadPreferences()
  }

  return {
    preferences,
    loadPreferences,
    setPreference,
    // Wiki sidebar
    wikiSidebarStyle,
    isWikiSidebarFloating,
    isWikiSidebarDocked,
    setWikiSidebarStyle,
    // Theme
    theme,
    isDarkTheme,
    isLightTheme,
    setTheme,
    toggleTheme,
    applyTheme,
    // Accent color
    accentColor,
    setAccentColor,
    applyAccentColor,
  }
}
