export type WikiSidebarStyle = 'floating' | 'docked'
export type AppTheme = 'light' | 'dark'
export type AccentColor = 'green' | 'emerald' | 'blue' | 'purple' | 'amber' | 'rose'
export type HeaderBrightness = 'darkest' | 'middle' | 'brightest'

export interface UserPreferences {
  wikiSidebarStyle: WikiSidebarStyle
  theme: AppTheme
  darkAccentColor: AccentColor
  lightAccentColor: AccentColor
  darkHeaderBrightness: HeaderBrightness
  lightHeaderBrightness: HeaderBrightness
}

const defaultPreferences: UserPreferences = {
  wikiSidebarStyle: 'floating',
  theme: 'dark',
  darkAccentColor: 'green', // Default for dark theme - the characteristic green
  lightAccentColor: 'green', // Default for light theme
  darkHeaderBrightness: 'middle', // Default for dark theme
  lightHeaderBrightness: 'middle', // Default for light theme
}

export const headerBrightnessOptions: { value: HeaderBrightness; label: string }[] = [
  { value: 'darkest', label: 'Escuro' },
  { value: 'middle', label: 'Medio' },
  { value: 'brightest', label: 'Claro' },
]

// Accent colors for dark theme (keeping the perfect dark theme colors)
export const darkAccentColorOptions: { value: AccentColor; label: string; color: string }[] = [
  { value: 'green', label: 'Verde', color: '#02d35f' },
  { value: 'emerald', label: 'Esmeralda', color: '#10b981' },
  { value: 'blue', label: 'Azul', color: '#4a8cb8' },
  { value: 'purple', label: 'Roxo', color: '#8b5cf6' },
  { value: 'amber', label: 'Âmbar', color: '#d97706' },
  { value: 'rose', label: 'Rosa', color: '#f43f5e' },
]

// Accent colors for light theme (warm, elegant tones matching the cream palette)
export const lightAccentColorOptions: { value: AccentColor; label: string; color: string }[] = [
  { value: 'green', label: 'Verde', color: '#16a085' },
  { value: 'emerald', label: 'Esmeralda', color: '#0d9488' },
  { value: 'blue', label: 'Azul', color: '#4a8cb8' },
  { value: 'purple', label: 'Roxo', color: '#7c3aed' },
  { value: 'amber', label: 'Âmbar', color: '#b45309' },
  { value: 'rose', label: 'Rosa', color: '#be123c' },
]

// For backwards compatibility
export const accentColorOptions = darkAccentColorOptions

// Debounced save timeout reference
let saveTimeout: ReturnType<typeof setTimeout> | null = null

export function useUserPreferences() {
  const preferences = useState<UserPreferences>('userPreferences', () => {
    return { ...defaultPreferences }
  })

  const initialized = useState('userPreferencesInit', () => false)

  // Load preferences from database (user settings) or localStorage fallback
  function loadPreferences() {
    if (import.meta.client) {
      try {
        // First try to load from user settings (database)
        const { user } = useAuth()
        if (user.value?.settings) {
          const dbSettings = user.value.settings
          const prefs: Partial<UserPreferences> = {}

          if (dbSettings.theme) prefs.theme = dbSettings.theme
          if (dbSettings.wikiSidebarStyle) prefs.wikiSidebarStyle = dbSettings.wikiSidebarStyle
          if (dbSettings.darkAccentColor) prefs.darkAccentColor = dbSettings.darkAccentColor as AccentColor
          if (dbSettings.lightAccentColor) prefs.lightAccentColor = dbSettings.lightAccentColor as AccentColor
          if (dbSettings.darkHeaderBrightness) prefs.darkHeaderBrightness = dbSettings.darkHeaderBrightness as HeaderBrightness
          if (dbSettings.lightHeaderBrightness) prefs.lightHeaderBrightness = dbSettings.lightHeaderBrightness as HeaderBrightness

          if (Object.keys(prefs).length > 0) {
            preferences.value = { ...defaultPreferences, ...prefs }
            // Also update localStorage as cache
            localStorage.setItem('user_preferences', JSON.stringify(preferences.value))
          }
        } else {
          // Fallback to localStorage
          const saved = localStorage.getItem('user_preferences')
          if (saved) {
            const parsed = JSON.parse(saved)
            // Migration: if old format with single accentColor, migrate to new format
            if (parsed.accentColor && !parsed.darkAccentColor) {
              parsed.darkAccentColor = parsed.accentColor
              parsed.lightAccentColor = parsed.accentColor
              delete parsed.accentColor
            }
            // Migration: if old format with single headerBrightness, migrate to new format
            if (parsed.headerBrightness && !parsed.darkHeaderBrightness) {
              parsed.darkHeaderBrightness = parsed.headerBrightness
              parsed.lightHeaderBrightness = parsed.headerBrightness
              delete parsed.headerBrightness
            }
            preferences.value = { ...defaultPreferences, ...parsed }
          }
        }

        initialized.value = true
        // Apply theme, accent color, and header brightness immediately after loading
        applyTheme(preferences.value.theme)
        applyAccentColor(getCurrentAccentColor())
        applyHeaderBrightness(getCurrentHeaderBrightness())
      } catch (e) {
        console.error('Error loading preferences:', e)
      }
    }
  }

  // Save preferences to localStorage and database (debounced)
  function savePreferences() {
    if (import.meta.client) {
      // Always save to localStorage immediately (cache)
      localStorage.setItem('user_preferences', JSON.stringify(preferences.value))

      // Debounce database save to avoid too many requests
      if (saveTimeout) clearTimeout(saveTimeout)
      saveTimeout = setTimeout(async () => {
        const { user, updateSettings } = useAuth()
        if (user.value) {
          try {
            await updateSettings({
              theme: preferences.value.theme,
              wikiSidebarStyle: preferences.value.wikiSidebarStyle,
              darkAccentColor: preferences.value.darkAccentColor,
              lightAccentColor: preferences.value.lightAccentColor,
              darkHeaderBrightness: preferences.value.darkHeaderBrightness,
              lightHeaderBrightness: preferences.value.lightHeaderBrightness,
            })
          } catch (e) {
            console.error('Error saving preferences to database:', e)
          }
        }
      }, 500)
    }
  }

  // Update a single preference
  function setPreference<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) {
    preferences.value = { ...preferences.value, [key]: value }
    savePreferences()
  }

  // Get the current accent color based on active theme
  function getCurrentAccentColor(): AccentColor {
    return preferences.value.theme === 'dark'
      ? preferences.value.darkAccentColor
      : preferences.value.lightAccentColor
  }

  // Get the current header brightness based on active theme
  function getCurrentHeaderBrightness(): HeaderBrightness {
    return preferences.value.theme === 'dark'
      ? preferences.value.darkHeaderBrightness
      : preferences.value.lightHeaderBrightness
  }

  // Apply theme to document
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

  // Apply header brightness to document
  function applyHeaderBrightness(brightness: HeaderBrightness) {
    if (import.meta.client) {
      const html = document.documentElement
      // Remove all header brightness classes
      html.classList.remove('header-darkest', 'header-middle', 'header-brightest')
      // Add new brightness class
      html.classList.add(`header-${brightness}`)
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
    // Apply the accent color and header brightness for the new theme
    applyAccentColor(newTheme === 'dark' ? preferences.value.darkAccentColor : preferences.value.lightAccentColor)
    applyHeaderBrightness(newTheme === 'dark' ? preferences.value.darkHeaderBrightness : preferences.value.lightHeaderBrightness)
  }

  function toggleTheme() {
    const newTheme = preferences.value.theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
  }

  // Accent color helpers - now theme-aware
  const accentColor = computed(() => getCurrentAccentColor())

  // Get the color options for the current theme
  const currentAccentColorOptions = computed(() => {
    return preferences.value.theme === 'dark' ? darkAccentColorOptions : lightAccentColorOptions
  })

  function setAccentColor(color: AccentColor) {
    // Set the accent color for the current theme
    if (preferences.value.theme === 'dark') {
      setPreference('darkAccentColor', color)
    } else {
      setPreference('lightAccentColor', color)
    }
    applyAccentColor(color)
  }

  // Header brightness helpers - theme-aware
  const headerBrightness = computed(() => getCurrentHeaderBrightness())

  function setHeaderBrightness(brightness: HeaderBrightness) {
    // Set the header brightness for the current theme
    if (preferences.value.theme === 'dark') {
      setPreference('darkHeaderBrightness', brightness)
    } else {
      setPreference('lightHeaderBrightness', brightness)
    }
    applyHeaderBrightness(brightness)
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
    currentAccentColorOptions,
    setAccentColor,
    applyAccentColor,
    // Header brightness
    headerBrightness,
    setHeaderBrightness,
    applyHeaderBrightness,
  }
}
