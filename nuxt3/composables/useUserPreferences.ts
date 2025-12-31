export type WikiSidebarStyle = 'floating' | 'docked'

export interface UserPreferences {
  wikiSidebarStyle: WikiSidebarStyle
}

const defaultPreferences: UserPreferences = {
  wikiSidebarStyle: 'floating',
}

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

  // Wiki sidebar style helpers
  const wikiSidebarStyle = computed(() => preferences.value.wikiSidebarStyle)
  const isWikiSidebarFloating = computed(() => preferences.value.wikiSidebarStyle === 'floating')
  const isWikiSidebarDocked = computed(() => preferences.value.wikiSidebarStyle === 'docked')

  function setWikiSidebarStyle(style: WikiSidebarStyle) {
    setPreference('wikiSidebarStyle', style)
  }

  // Load on first access if not initialized
  if (import.meta.client && !initialized.value) {
    loadPreferences()
  }

  return {
    preferences,
    loadPreferences,
    setPreference,
    wikiSidebarStyle,
    isWikiSidebarFloating,
    isWikiSidebarDocked,
    setWikiSidebarStyle,
  }
}
