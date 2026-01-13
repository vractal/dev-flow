interface UserSettings {
  chatEnabled?: boolean
  // Wiki preferences (per organization)
  wikiWelcomeDismissed?: boolean
  wikiHomeNotes?: Record<string, string> // orgId → noteId
  wikiDashboardNotes?: Record<string, string[]> // orgId → noteIds[]
  // User preferences (global)
  theme?: 'light' | 'dark'
  wikiSidebarStyle?: 'floating' | 'docked'
  darkAccentColor?: string
  lightAccentColor?: string
  darkHeaderBrightness?: string
  lightHeaderBrightness?: string
}

interface Organization {
  _id: string
  name: string
  description?: string
  avatarUrl?: string
  settings?: UserSettings
  members?: Array<{ _id: string; name?: string; email?: string }>
}

interface User {
  _id: string
  email: string
  name?: string
  username?: string
  avatarUrl?: string
  settings?: UserSettings
  organizations: Organization[]
}

interface AuthState {
  user: User | null
  token: string | null
}

export function useAuth() {
  const user = useState<User | null>('auth-user', () => null)
  const token = useCookie<string | null>('auth-token', {
    maxAge: 60 * 60 * 24 * 60, // 60 days
    sameSite: 'lax',
  })

  const isLoggedIn = computed(() => !!user.value && !!token.value)

  // Initialize/refresh user from token
  async function initAuth(forceRefresh = false) {
    if (token.value && (!user.value || forceRefresh)) {
      try {
        const userData = await $fetch<User>('/api/auth/me', {
          headers: { Authorization: `Token ${token.value}` },
        })
        user.value = userData
      } catch {
        // Token invalid, clear it
        token.value = null
        user.value = null
      }
    }
  }

  async function login(email: string, password: string) {
    try {
      const response = await $fetch<{ token: string } & User>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })

      token.value = response.token
      user.value = {
        _id: response._id,
        email: response.email,
        name: response.name,
        username: response.username,
        avatarUrl: response.avatarUrl,
        settings: response.settings,
        organizations: response.organizations,
      }

      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.data?.message || 'Login failed',
      }
    }
  }

  async function register(email: string, password: string, name?: string) {
    try {
      const response = await $fetch<{ token: string } & User>('/api/auth/register', {
        method: 'POST',
        body: { email, password, name },
      })

      token.value = response.token
      user.value = {
        _id: response._id,
        email: response.email,
        name: response.name,
        username: response.username,
        avatarUrl: response.avatarUrl,
        settings: response.settings,
        organizations: response.organizations || [],
      }

      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.data?.message || 'Registration failed',
      }
    }
  }

  function logout() {
    token.value = null
    user.value = null
    navigateTo('/login')
  }

  // Get authorization header for API calls
  function getAuthHeader() {
    return token.value ? { Authorization: `Token ${token.value}` } : {}
  }

  // Update user settings (partial update)
  async function updateSettings(settings: Partial<UserSettings>) {
    if (!token.value) return

    try {
      const updatedSettings = await $fetch<UserSettings>('/api/auth/settings', {
        method: 'PUT',
        headers: getAuthHeader(),
        body: settings,
      })

      // Update local user state
      if (user.value) {
        user.value = {
          ...user.value,
          settings: updatedSettings,
        }
      }

      return updatedSettings
    } catch (error) {
      console.error('Failed to update settings:', error)
      throw error
    }
  }

  return {
    user,
    token,
    isLoggedIn,
    initAuth,
    login,
    register,
    logout,
    getAuthHeader,
    updateSettings,
  }
}
